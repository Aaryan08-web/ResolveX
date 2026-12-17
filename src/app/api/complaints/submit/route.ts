import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { complaintSubmissionSchema } from "@/lib/validations/complaint";
import { getParam2ServiceStatus } from "@/lib/ai/param2/configuration";
import { embedCivicText } from "@/lib/ai/param2/embeddings";
import { getCachedDepartmentVectors } from "@/lib/intelligence/department-cache";
import {
  applyCategory,
  validateJoinIncidentEligibility,
  type JoinIncidentCandidate,
} from "@/lib/intelligence/civic-matching";
import { rankDepartmentsByEmbedding } from "@/lib/intelligence/department-routing";

export async function POST(request: Request) {
  try {
    const supabase = await createSupabaseServerClient();
    if (!supabase) {
      return NextResponse.json(
        { error: "Supabase service is not configured." },
        { status: 503 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      );
    }

    const json: unknown = await request.json();
    const parsed = complaintSubmissionSchema.safeParse(json);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed.", issues: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const input = parsed.data;

    // Ensure any attachment storagePath belongs to the authenticated user
    for (const att of input.attachments) {
      if (!att.storagePath.startsWith(`${user.id}/`)) {
        return NextResponse.json(
          { error: "Invalid attachment ownership." },
          { status: 403 }
        );
      }
    }

    // Server-side validation of semantic status & Param 2 embedding persistence
    let serverSemanticStatus: "pending" | "completed" | "unavailable" | "failed" =
      "unavailable";
    let serverRequiresReview = input.isEmergency || input.requiresReview;
    let serverRecommendedDeptId = input.recommendedDepartmentId;
    let serverSecondaryDeptId = input.secondaryDepartmentId;
    let computedVector: number[] | null = null;
    let computedModel: string | null = null;

    const param2Status = getParam2ServiceStatus();
    if (param2Status.configured) {
      try {
        const [embedRes, deptVectors] = await Promise.all([
          embedCivicText(input.description, 2048),
          getCachedDepartmentVectors(param2Status.model, 2048),
        ]);
        computedVector = embedRes.vectors[0]?.embedding ?? null;
        computedModel = embedRes.model;

        if (computedVector) {
          serverSemanticStatus = "completed";
          const rec = applyCategory(rankDepartmentsByEmbedding(computedVector, deptVectors), input.optionalCategory);
          serverRequiresReview ||= rec.requiresHumanReview;

          // If citizen did not explicitly override department, use server-verified recommendation
          if (!serverRecommendedDeptId) {
            const { data: deptRows } = await supabase
              .from("departments")
              .select("id, name");
            const deptMap = new Map(
              (deptRows ?? []).map((d: { id: string; name: string }) => [
                d.name,
                d.id,
              ])
            );
            serverRecommendedDeptId =
              deptMap.get(rec.primaryDepartment) ?? null;
            if (rec.secondaryDepartment) {
              serverSecondaryDeptId =
                deptMap.get(rec.secondaryDepartment) ?? null;
            }
          }
        }
      } catch {
        serverSemanticStatus = "failed";
        serverRequiresReview = true;
      }
    }

    // Revalidate duplicate eligibility on the server before joining an existing incident
    if (input.joinIncidentId) {
      const { data: targetInc, error: targetErr } = await supabase
        .from("incidents")
        .select("id, status, locality, created_at, approx_lat, approx_lng")
        .eq("id", input.joinIncidentId)
        .maybeSingle();

      if (targetErr) {
        return NextResponse.json(
          { error: "Could not verify target incident eligibility." },
          { status: 500 }
        );
      }

      const check = validateJoinIncidentEligibility(
        (targetInc as JoinIncidentCandidate | null) ?? null,
        {
          locality: input.locality,
          privateLat: input.privateLat,
          privateLng: input.privateLng,
        }
      );

      if (!check.eligible) {
        return NextResponse.json({ error: check.reason }, { status: 409 });
      }
    }

    const { data: rpcData, error: rpcError } = await supabase.rpc(
      "submit_citizen_complaint",
      {
        p_title: input.title,
        p_description: input.description,
        p_language_code: input.languageCode,
        p_locality: input.locality,
        p_city: input.city,
        p_state: input.state,
        p_ward: input.ward,
        p_landmark: input.landmark,
        p_optional_category: input.optionalCategory,
        p_is_emergency: input.isEmergency,
        p_private_lat: input.privateLat,
        p_private_lng: input.privateLng,
        p_recommended_department_id: serverRecommendedDeptId,
        p_secondary_department_id: serverSecondaryDeptId,
        p_requires_review: serverRequiresReview,
        p_semantic_status: serverSemanticStatus,
        p_join_incident_id: input.joinIncidentId,
      }
    );

    if (rpcError || !rpcData || !Array.isArray(rpcData) || rpcData.length === 0) {
      return NextResponse.json(
        {
          error:
            rpcError?.message ||
            "Failed to persist complaint. Ensure migration 0003_semantic_and_authority.sql is applied.",
        },
        { status: 500 }
      );
    }

    const created = rpcData[0] as {
      complaint_id: string;
      tracking_id: string;
      incident_id: string;
    };

    // Persist complaint embedding vector securely in Supabase pgvector
    let embeddingWarning: string | null = null;
    if (computedVector && computedModel) {
      const { error: embedSaveError } = await supabase.rpc(
        "save_complaint_embedding",
        {
          p_complaint_id: created.complaint_id,
          p_model_name: computedModel,
          p_dimension: 2048,
          p_embedding: `[${computedVector.join(",")}]`,
        }
      );

      if (embedSaveError) {
        embeddingWarning = `Complaint saved, but embedding persistence failed: ${embedSaveError.message}`;
      }
    }

    let attachmentWarning: string | null = null;
    if (input.attachments.length > 0) {
      const attachmentRows = input.attachments.map((att) => ({
        complaint_id: created.complaint_id,
        citizen_id: user.id,
        storage_path: att.storagePath,
        file_name: att.fileName,
        mime_type: att.mimeType,
        size_bytes: att.sizeBytes,
      }));

      const { error: attError } = await supabase
        .from("complaint_attachments")
        .insert(attachmentRows);
      if (attError) {
        attachmentWarning =
          "Complaint saved, but attachment metadata could not be linked.";
      }
    }

    return NextResponse.json(
      {
        complaintId: created.complaint_id,
        trackingId: created.tracking_id,
        incidentId: created.incident_id,
        semanticStatus: serverSemanticStatus,
        embeddingWarning,
        attachmentWarning,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unexpected error submitting complaint." },
      { status: 500 }
    );
  }
}
