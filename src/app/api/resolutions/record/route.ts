import { NextResponse } from "next/server";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isAuthorityRole, resolveUserRole } from "@/lib/permissions/roles";
import { getParam2ServiceStatus } from "@/lib/ai/param2/configuration";
import { embedCivicText } from "@/lib/ai/param2/embeddings";

const recordResolutionSchema = z.object({
  incidentId: z.string().uuid(),
  departmentId: z.string().uuid().nullable().optional().default(null),
  actionTaken: z.string().trim().min(5).max(2000),
  resolvedInHours: z.number().int().positive().nullable().optional().default(null),
  locality: z.string().trim().optional().default(""),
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

    if (!user || !isAuthorityRole(resolveUserRole(user))) {
      return NextResponse.json(
        { error: "Authority privileges required." },
        { status: 403 }
      );
    }

    const json: unknown = await request.json();
    const parsed = recordResolutionSchema.safeParse(json);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid resolution payload.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const { data: resolutionId, error: rpcError } = await supabase.rpc(
      "authority_record_resolution",
      {
        p_incident_id: parsed.data.incidentId,
        p_department_id: parsed.data.departmentId,
        p_action_taken: parsed.data.actionTaken,
        p_resolved_in_hours: parsed.data.resolvedInHours,
      }
    );

    if (rpcError || !resolutionId) {
      const msg = rpcError?.message || "Failed to record resolution.";
      const isForbidden =
        /not authorized|privileges required|assigned department/i.test(msg);
      return NextResponse.json(
        { error: msg },
        { status: isForbidden ? 403 : 500 }
      );
    }

    let embeddingStored = false;
    let embeddingWarning: string | null = null;

    const p2Status = getParam2ServiceStatus();
    if (p2Status.configured) {
      try {
        const textToEmbed = `${parsed.data.locality} ${parsed.data.actionTaken}`.trim();
        const embedRes = await embedCivicText(textToEmbed, 2048);
        const vec = embedRes.vectors[0]?.embedding;
        if (vec) {
          const { error: saveErr } = await supabase.rpc(
            "save_resolution_embedding",
            {
              p_resolution_id: resolutionId,
              p_model_name: embedRes.model,
              p_dimension: 2048,
              p_embedding: `[${vec.join(",")}]`,
            }
          );
          if (saveErr) {
            embeddingWarning = saveErr.message;
          } else {
            embeddingStored = true;
          }
        }
      } catch (err) {
        embeddingWarning =
          err instanceof Error ? err.message : "Resolution embedding failed.";
      }
    }

    return NextResponse.json(
      { resolutionId, embeddingStored, embeddingWarning },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unexpected error recording resolution." },
      { status: 500 }
    );
  }
}
