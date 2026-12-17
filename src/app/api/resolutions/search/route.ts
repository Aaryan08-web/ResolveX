import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { getParam2ServiceStatus } from "@/lib/ai/param2/configuration";
import { embedCivicText } from "@/lib/ai/param2/embeddings";
import { checkRateLimit } from "@/lib/security/rate-limit";

const searchSchema = z.object({
  query: z.string().trim().min(2).max(1000),
});

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json({ error: "Supabase not configured." }, { status: 503 });
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Authentication required." }, { status: 401 });
    }

    const limit = checkRateLimit(`res-search:${user.id}`, 30, 60_000);
    if (!limit.allowed) {
      return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
    }

    const json: unknown = await request.json();
    const parsed = searchSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid search query." }, { status: 400 });
    }

    const p2Status = getParam2ServiceStatus();
    if (p2Status.configured) {
      try {
        const embedRes = await embedCivicText(parsed.data.query, 2048);
        const vec = embedRes.vectors[0]?.embedding;
        if (vec) {
          const { data: semanticRows, error: rpcErr } = await supabase.rpc(
            "match_similar_resolutions",
            {
              p_query_embedding: `[${vec.join(",")}]`,
              p_min_similarity: 0.52,
              p_max_results: 8,
            }
          );

          if (!rpcErr && Array.isArray(semanticRows) && semanticRows.length > 0) {
            return NextResponse.json({
              mode: "param2_semantic",
              model: embedRes.model,
              latencyMs: embedRes.latencyMs,
              results: semanticRows.map((r) => ({
                id: r.resolution_id,
                locality: r.locality,
                action_taken: r.action_taken,
                resolved_in_hours: r.resolved_in_hours,
                verified_by_citizens: r.verified_by_citizens,
                created_at: r.created_at,
                similarity: Number(Number(r.semantic_similarity).toFixed(4)),
              })),
            });
          }
        }
      } catch {
        // Fall through to clearly labelled keyword fallback
      }
    }

    const q = parsed.data.query;
    const { data: kwRows } = await supabase
      .from("resolutions")
      .select(
        "id, locality, action_taken, resolved_in_hours, verified_by_citizens, created_at"
      )
      .or(`action_taken.ilike.%${q}%,locality.ilike.%${q}%`)
      .order("created_at", { ascending: false })
      .limit(12);

    return NextResponse.json({
      mode: "keyword_fallback",
      results: kwRows ?? [],
    });
  } catch {
    return NextResponse.json(
      { error: "Unexpected error searching resolutions." },
      { status: 500 }
    );
  }
}
