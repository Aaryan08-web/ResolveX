import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { complaintSubmissionSchema } from "@/lib/validations/complaint";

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
        p_recommended_department_id: input.recommendedDepartmentId,
        p_secondary_department_id: input.secondaryDepartmentId,
        p_requires_review: input.requiresReview,
        p_semantic_status: input.semanticStatus,
        p_join_incident_id: input.joinIncidentId,
      }
    );

    if (rpcError || !rpcData || !Array.isArray(rpcData) || rpcData.length === 0) {
      return NextResponse.json(
        {
          error:
            rpcError?.message ||
            "Failed to persist complaint. Ensure migration 0002_citizen_portal.sql is applied.",
        },
        { status: 500 }
      );
    }

    const created = rpcData[0] as {
      complaint_id: string;
      tracking_id: string;
      incident_id: string;
    };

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
        return NextResponse.json(
          {
            complaintId: created.complaint_id,
            trackingId: created.tracking_id,
            incidentId: created.incident_id,
            attachmentWarning:
              "Complaint saved, but attachment metadata could not be linked.",
          },
          { status: 201 }
        );
      }
    }

    return NextResponse.json(
      {
        complaintId: created.complaint_id,
        trackingId: created.tracking_id,
        incidentId: created.incident_id,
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
