import { NextResponse } from "next/server";
import { z } from "zod";
import { embedCivicBatch } from "@/lib/ai/param2/embeddings";
import { Param2ConfigurationError } from "@/lib/ai/param2/configuration";
import { Param2RequestError } from "@/lib/ai/param2/client";
import {
  DEPARTMENT_PROFILES,
  rankDepartmentsByEmbedding,
} from "@/lib/intelligence/department-routing";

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
    const json: unknown = await request.json();
    const parsed = analyzeSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid analysis request.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const dimension = parsed.data.dimension ?? 2048;
    const batchInputs = [
      parsed.data.description,
      ...DEPARTMENT_PROFILES.map((d) => `${d.name}: ${d.description}`),
    ];

    const embeddingResult = await embedCivicBatch(batchInputs, dimension);
    const complaintVector = embeddingResult.vectors[0]?.embedding;

    if (!complaintVector) {
      return NextResponse.json(
        { error: "Failed to obtain complaint embedding vector." },
        { status: 502 }
      );
    }

    const departmentVectors = DEPARTMENT_PROFILES.map((profile, idx) => ({
      department: profile.name,
      vector: embeddingResult.vectors[idx + 1]?.embedding ?? [],
    })).filter((d) => d.vector.length === complaintVector.length);

    const recommendation = rankDepartmentsByEmbedding(
      complaintVector,
      departmentVectors
    );

    return NextResponse.json({
      mode: "live",
      model: embeddingResult.model,
      dimension: embeddingResult.dimension,
      latencyMs: embeddingResult.latencyMs,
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
