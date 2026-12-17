import { NextResponse } from "next/server";
import { z } from "zod";
import { embedCivicText } from "@/lib/ai/param2/embeddings";
import {
  getParam2ServiceStatus,
  Param2ConfigurationError,
} from "@/lib/ai/param2/configuration";
import { Param2RequestError } from "@/lib/ai/param2/client";
import { rankDepartmentsByEmbedding } from "@/lib/intelligence/department-routing";
import { getCachedDepartmentVectors } from "@/lib/intelligence/department-cache";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";

const analyzeSchema = z.object({
  description: z
    .string()
    .trim()
    .min(5, "Complaint description must be at least 5 characters.")
    .max(4000),
  locality: z.string().trim().min(2).max(200).optional(),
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
        { error: "Authentication required for semantic analysis." },
        { status: 401 }
      );
    }

    const limit = checkRateLimit(`analyze:${user.id}`, 20, 60_000);
    if (!limit.allowed) {
      return NextResponse.json(
        { error: "Rate limit exceeded. Please wait before retrying." },
        { status: 429 }
      );
    }

    const json: unknown = await request.json();
    const parsed = analyzeSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid analysis request.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const status = getParam2ServiceStatus();
    if (!status.configured) {
      return NextResponse.json(
        {
          error: status.reason,
          missingKeys: status.missingKeys,
          configured: false,
        },
        { status: 503 }
      );
    }

    const dimension = parsed.data.dimension ?? 2048;

    const [complaintEmbedding, departmentVectors] = await Promise.all([
      embedCivicText(parsed.data.description, dimension),
      getCachedDepartmentVectors(status.model, dimension),
    ]);

    const complaintVector = complaintEmbedding.vectors[0]?.embedding;
    if (!complaintVector) {
      return NextResponse.json(
        { error: "Failed to obtain complaint embedding vector." },
        { status: 502 }
      );
    }

    const recommendation = rankDepartmentsByEmbedding(
      complaintVector,
      departmentVectors
    );

    return NextResponse.json({
      mode: "live",
      model: complaintEmbedding.model,
      dimension: complaintEmbedding.dimension,
      latencyMs: complaintEmbedding.latencyMs,
      locality: parsed.data.locality ?? null,
      recommendation,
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
      { error: "Unexpected error analyzing complaint." },
      { status: 500 }
    );
  }
}
