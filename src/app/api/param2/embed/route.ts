import { NextResponse } from "next/server";
import { z } from "zod";
import { embedCivicText } from "@/lib/ai/param2/embeddings";
import { Param2ConfigurationError } from "@/lib/ai/param2/configuration";
import { Param2RequestError } from "@/lib/ai/param2/client";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";

const embedBodySchema = z.object({
  text: z.string().trim().min(3, "Text must be at least 3 characters.").max(8000),
  dimension: z
    .union([z.literal(2048), z.literal(1024), z.literal(512), z.literal(256)])
    .optional(),
});

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Authentication service is not configured." },
        { status: 503 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required for Param 2 inference." },
        { status: 401 }
      );
    }

    const limit = checkRateLimit(`embed:${user.id}`, 20, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait before retrying." },
        { status: 429 }
      );
    }

    const json: unknown = await request.json();
    const parsed = embedBodySchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid request payload.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const result = await embedCivicText(
      parsed.data.text,
      parsed.data.dimension ?? 2048
    );

    return NextResponse.json({
      model: result.model,
      dimension: result.dimension,
      latencyMs: result.latencyMs,
      vectorLength: result.vectors[0]?.embedding.length ?? 0,
      mode: result.mode,
    });
  } catch (error) {
    if (error instanceof Param2ConfigurationError) {
      return NextResponse.json(
        {
          error: error.message,
          missingKeys: error.missingKeys,
          configured: false,
        },
        { status: 503 }
      );
    }
    if (error instanceof Param2RequestError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.statusCode }
      );
    }
    return NextResponse.json(
      { error: "Unexpected error generating Param 2 embedding." },
      { status: 500 }
    );
  }
}
