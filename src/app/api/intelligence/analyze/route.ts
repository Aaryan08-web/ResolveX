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
import { shouldSuggestDuplicate } from "@/lib/intelligence/duplicate-detection";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { checkRateLimit } from "@/lib/security/rate-limit";

const analyzeSchema = z.object({
  description: z
    .string()
    .trim()
    .min(5, "Complaint description must be at least 5 characters.")
    .max(4000),
  locality: z.string().trim().min(2).max(200).optional(),
  lat: z.number().min(-90).max(90).nullable().optional(),
  lng: z.number().min(-180).max(180).nullable().optional(),
  dimension: z
    .union([z.literal(2048), z.literal(1024), z.literal(512), z.literal(256)])
    .optional(),
});

function haversineMeters(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371e3;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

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

    // Real semantic duplicate detection via pgvector RPC (when 2048d)
    const candidateIncidents: Array<{
      id: string;
      title: string;
      locality: string;
      status: string;
      community_confirmations: number;
      created_at: string;
      matchReasons: string[];
    }> = [];

    if (dimension === 2048) {
      const vectorLiteral = `[${complaintVector.join(",")}]`;
      const { data: matchedRows } = await supabase.rpc(
        "match_candidate_incidents",
        {
          p_query_embedding: vectorLiteral,
          p_min_similarity: 0.72,
          p_max_results: 6,
        }
      );

      if (Array.isArray(matchedRows)) {
        const { data: deptRow } = await supabase
          .from("departments")
          .select("id")
          .eq("name", recommendation.primaryDepartment)
          .maybeSingle();

        for (const row of matchedRows as Array<{
          incident_id: string;
          title: string;
          locality: string;
          approx_lat: number | null;
          approx_lng: number | null;
          primary_department_id: string | null;
          status: string;
          community_confirmations: number;
          created_at: string;
          semantic_similarity: number;
        }>) {
          const sameLocality = parsed.data.locality
            ? row.locality
                .toLowerCase()
                .includes(parsed.data.locality.toLowerCase()) ||
              parsed.data.locality
                .toLowerCase()
                .includes(row.locality.toLowerCase())
            : false;

          const distanceMeters =
            parsed.data.lat != null &&
            parsed.data.lng != null &&
            row.approx_lat != null &&
            row.approx_lng != null
              ? haversineMeters(
                  parsed.data.lat,
                  parsed.data.lng,
                  row.approx_lat,
                  row.approx_lng
                )
              : sameLocality
                ? 400
                : 5000;

          const hoursDiff = Math.max(
            0,
            (Date.now() - new Date(row.created_at).getTime()) / 3_600_000
          );

          const assessment = shouldSuggestDuplicate({
            semanticSimilarity: row.semantic_similarity,
            distanceMeters,
            timeDifferenceHours: hoursDiff,
            sameCategory:
              Boolean(deptRow?.id) &&
              row.primary_department_id === deptRow?.id,
            incidentStatus:
              row.status === "under_review" ? "under_review" : "open",
          });

          if (assessment.suggest) {
            candidateIncidents.push({
              id: row.incident_id,
              title: row.title,
              locality: row.locality,
              status: row.status,
              community_confirmations: row.community_confirmations,
              created_at: row.created_at,
              matchReasons: assessment.reasons,
            });
          }
        }
      }
    }

    return NextResponse.json({
      mode: "live",
      model: complaintEmbedding.model,
      dimension: complaintEmbedding.dimension,
      latencyMs: complaintEmbedding.latencyMs,
      locality: parsed.data.locality ?? null,
      recommendation,
      candidateIncidents,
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
