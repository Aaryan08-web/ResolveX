import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const text = fs.readFileSync(envPath, "utf8");
  for (const line of text.split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
    }
  }
}

loadEnvLocal();

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const param2Key = process.env.PARAM2_API_KEY;
const param2Url =
  process.env.PARAM2_API_URL || "https://api-3cf4b59f.bharatgen.com/v1/embeddings";
const param2Model = process.env.PARAM2_MODEL || "param2-embedding";

if (!supabaseUrl || !serviceKey) {
  console.error(
    "Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in environment / .env.local."
  );
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

async function embedText(input) {
  if (!param2Key) return null;
  const res = await fetch(param2Url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${param2Key}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model: param2Model, input }),
  });
  if (!res.ok) {
    throw new Error(`Param 2 API returned HTTP ${res.status}`);
  }
  const json = await res.json();
  return json.data?.[0]?.embedding ?? null;
}

async function main() {
  // Clean existing demo rows first for idempotent re-seeding
  await supabase.from("incident_department_links").delete().eq("is_demo", true);
  await supabase.from("resolutions").delete().eq("is_demo", true);
  await supabase.from("complaints").delete().eq("is_demo", true);
  await supabase.from("incidents").delete().eq("is_demo", true);

  const { data: profiles } = await supabase
    .from("profiles")
    .select("id, role")
    .eq("role", "citizen")
    .limit(1);

  const citizenId = profiles?.[0]?.id;
  if (!citizenId) {
    console.error(
      "No citizen profile found in public.profiles. Sign up at least one citizen account before seeding demo records."
    );
    process.exit(1);
  }

  const { data: depts } = await supabase.from("departments").select("id, name");
  const deptByName = new Map((depts ?? []).map((d) => [d.name, d.id]));

  const now = Date.now();
  const hoursAgo = (h) => new Date(now - h * 3600_000).toISOString();

  // Strictly excludes IIT Bombay Hostel 12 so judges can test live consolidation manually
  const scenarios = [
    {
      trackingId: "DEMO-RX-2026-000901",
      department: "Water Supply",
      title: "[Demo] Water Supply Interruption — Andheri West, Mumbai",
      description:
        "Low water pressure and morning supply interruption near Lokhandwala Complex, Andheri West for the past 36 hours.",
      languageCode: "en",
      locality: "Andheri West, Mumbai",
      lat: 19.136,
      lng: 72.829,
      status: "in_progress",
      priorityLevel: "high",
      priorityScore: 78,
      createdAt: hoursAgo(36),
    },
    {
      trackingId: "DEMO-RX-2026-000902",
      department: "Roads and Infrastructure",
      title: "[Demo] Road Potholes — Andheri West, Mumbai",
      description:
        "Water pipeline seepage has eroded the asphalt layer causing deep potholes near Lokhandwala main junction, Andheri West.",
      languageCode: "en",
      locality: "Andheri West, Mumbai",
      lat: 19.137,
      lng: 72.83,
      status: "under_review",
      priorityLevel: "high",
      priorityScore: 72,
      createdAt: hoursAgo(20),
    },
    {
      trackingId: "DEMO-RX-2026-000903",
      department: "Electricity and Streetlights",
      title: "[Demo] Streetlight Failure — Dadar East, Mumbai",
      description:
        "दादर पूर्व रेल्वे स्थानकाबाहेरील मुख्य रस्त्यावरील चार स्ट्रीटलाईट्स तीन दिवसांपासून बंद आहेत.",
      languageCode: "mr",
      locality: "Dadar East, Mumbai",
      lat: 19.018,
      lng: 72.845,
      status: "open",
      priorityLevel: "standard",
      priorityScore: 45,
      createdAt: hoursAgo(18),
    },
    {
      trackingId: "DEMO-RX-2026-000904",
      department: "Sanitation and Waste Management",
      title: "[Demo] Garbage Accumulation — Bandra West, Mumbai",
      description:
        "बांद्रा पश्चिम में पाली हिल के पास कचरा पेटी पिछले चार दिनों से खाली नहीं की गई है।",
      languageCode: "hi",
      locality: "Bandra West, Mumbai",
      lat: 19.06,
      lng: 72.829,
      status: "under_review",
      priorityLevel: "standard",
      priorityScore: 54,
      createdAt: hoursAgo(28),
    },
    {
      trackingId: "DEMO-RX-2026-000905",
      department: "Drainage and Sewage",
      title: "[Demo] Drainage Blockage — Sion, Mumbai",
      description:
        "Stormwater drain near Sion Circle is blocked with silt, causing waterlogging along the pedestrian footpath.",
      languageCode: "en",
      locality: "Sion, Mumbai",
      lat: 19.04,
      lng: 72.862,
      status: "resolved",
      priorityLevel: "high",
      priorityScore: 68,
      createdAt: hoursAgo(96),
      resolutionAction:
        "Desilted stormwater chamber and cleared 40m drainage line near Sion Circle.",
      resolvedHours: 14,
    },
    {
      trackingId: "DEMO-RX-2026-000906",
      department: "Public Transport",
      title: "[Demo] Public Transport Bus Shelter Damage — Borivali East, Mumbai",
      description:
        "Broken bus shelter roof and missing route timetable board at Borivali East Station bus bay.",
      languageCode: "en",
      locality: "Borivali East, Mumbai",
      lat: 19.229,
      lng: 72.857,
      status: "open",
      priorityLevel: "standard",
      priorityScore: 38,
      createdAt: hoursAgo(12),
    },
  ];

  const createdIncidents = new Map();

  for (const s of scenarios) {
    const deptId = deptByName.get(s.department) ?? null;
    const { data: inc, error: incErr } = await supabase
      .from("incidents")
      .insert({
        title: s.title,
        locality: s.locality,
        approx_lat: Number(s.lat.toFixed(2)),
        approx_lng: Number(s.lng.toFixed(2)),
        primary_department_id: deptId,
        status: s.status,
        priority_level: s.priorityLevel,
        priority_score: s.priorityScore,
        report_count: 1,
        unique_citizens: 1,
        community_confirmations: 1,
        is_demo: true,
        created_at: s.createdAt,
        updated_at: s.createdAt,
      })
      .select("id")
      .single();

    if (incErr || !inc) {
      throw new Error(`Failed inserting demo incident ${s.trackingId}: ${incErr?.message}`);
    }
    createdIncidents.set(s.trackingId, inc.id);

    const { data: comp, error: compErr } = await supabase
      .from("complaints")
      .insert({
        citizen_id: citizenId,
        tracking_id: s.trackingId,
        title: s.title,
        description: s.description,
        language_code: s.languageCode,
        locality: s.locality,
        city: "Mumbai",
        state: "Maharashtra",
        recommended_department_id: deptId,
        requires_review: false,
        semantic_status: param2Key ? "completed" : "pending",
        matched_incident_id: inc.id,
        status: s.status === "open" ? "submitted" : s.status,
        is_demo: true,
        created_at: s.createdAt,
      })
      .select("id")
      .single();

    if (compErr || !comp) {
      throw new Error(`Failed inserting demo complaint ${s.trackingId}: ${compErr?.message}`);
    }

    await supabase.from("incident_members").insert({
      incident_id: inc.id,
      complaint_id: comp.id,
      confirmed_by_citizen: true,
    });

    await supabase.from("status_history").insert({
      incident_id: inc.id,
      actor_id: citizenId,
      previous_status: null,
      new_status: s.status === "open" ? "submitted" : s.status,
      public_note: `[Demo] Registered (${s.trackingId})`,
      is_internal: false,
      created_at: s.createdAt,
    });

    const vec = await embedText(s.description);
    if (vec) {
      await supabase.from("complaint_embeddings").insert({
        complaint_id: comp.id,
        model_name: param2Model,
        dimension: vec.length,
        embedding: `[${vec.join(",")}]`,
      });
    }

    if (s.resolutionAction) {
      const { data: resRow } = await supabase
        .from("resolutions")
        .insert({
          incident_id: inc.id,
          department_id: deptId,
          locality: s.locality,
          action_taken: `[Demo] ${s.resolutionAction}`,
          resolved_in_hours: s.resolvedHours,
          verified_by_citizens: true,
          is_demo: true,
        })
        .select("id")
        .single();

      if (resRow) {
        const resVec = await embedText(`${s.locality} ${s.resolutionAction}`);
        if (resVec) {
          await supabase.from("resolution_embeddings").insert({
            resolution_id: resRow.id,
            model_name: param2Model,
            dimension: resVec.length,
            embedding: `[${resVec.join(",")}]`,
          });
        }
      }
    }
  }

  // Cross-department link between Andheri Water Supply & Roads
  const waterIncId = createdIncidents.get("DEMO-RX-2026-000901");
  const roadIncId = createdIncidents.get("DEMO-RX-2026-000902");
  const roadsDeptId = deptByName.get("Roads and Infrastructure");
  if (waterIncId && roadIncId && roadsDeptId) {
    await supabase.from("incident_department_links").insert({
      incident_id: waterIncId,
      department_id: roadsDeptId,
      relationship_type: "cross_connection",
      connected_incident_id: roadIncId,
      investigation_hint:
        "[Demo] Inspect water main seepage before permanent pothole resurfacing.",
      coordination_status: "requested",
      requested_by: citizenId,
      is_demo: true,
    });
  }

  console.log(
    `Seeded ${scenarios.length} demo Mumbai scenarios (IIT Bombay Hostel 12 left empty for live judge demo).`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
