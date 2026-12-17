import { CIVIC_DEPARTMENTS, type CivicDepartment, type DepartmentRecommendation } from "./department-routing";
import { getConnectedInfrastructureLinks } from "./connected-problems";

export function applyCategory(rec: DepartmentRecommendation, category?: string): DepartmentRecommendation {
  const choice = CIVIC_DEPARTMENTS.find(name => name === category);
  if (!choice || choice === rec.primaryDepartment) return rec;
  return {
    ...rec,
    primaryDepartment: choice,
    secondaryDepartment: rec.primaryDepartment,
    requiresHumanReview: true,
    rationale: "Your category differs from the semantic suggestion. Both departments are shown for review."
  };
}

export function relatedDepartments(name: CivicDepartment) {
  const links = [...getConnectedInfrastructureLinks(name)];
  for (const other of CIVIC_DEPARTMENTS) {
    if (other === name || links.some(link => link.relatedDepartment === other)) continue;
    const reverse = getConnectedInfrastructureLinks(other).find(link => link.relatedDepartment === name);
    if (reverse) links.push({relatedDepartment: other, investigationHint: reverse.investigationHint});
  }
  return links;
}

const localityGroups = [
  ["powai", "पवई", "पवई मुंबई", "powai mumbai", "પવઈ", "பவாய்"],
  ["iit bombay", "iitb", "आईआईटी बॉम्बे", "आयआयटी मुंबई", "iit bombay powai", "આઈઆઈટી બોમ્બે", "ஐஐடி பாம்பே"],
  [
    "hostel 12 iit bombay mumbai",
    "hostel 12 iit bombay",
    "हॉस्टल 12 आईआईटी बॉम्बे मुंबई",
    "होस्टेल 12 आयआयटी मुंबई",
    "હોસ્ટેલ 12 આઈઆઈટી બોમ્બે મુંબઈ",
    "ஹாஸ்டல் 12 ஐஐடி பாம்பே மும்பை",
  ],
  ["andheri", "अंधेरी"], ["dadar", "दादर"], ["bandra", "बांद्रा", "वांद्रे"]
];
function canonical(value: string) {
  const key = value.normalize("NFC").toLowerCase().replace(/[,\s]+/gu, " ").trim();
  return localityGroups.find(group => group.includes(key))?.[0] ?? key;
}

export function sameLocality(a: string, b: string) {
  return Boolean(canonical(a)) && canonical(a) === canonical(b);
}

export function haversineMeters(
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

export interface JoinIncidentCandidate {
  id: string;
  status: string;
  locality: string;
  created_at: string;
  approx_lat: number | null;
  approx_lng: number | null;
}

export function validateJoinIncidentEligibility(
  incident: JoinIncidentCandidate | null,
  complaint: {
    locality: string;
    privateLat: number | null;
    privateLng: number | null;
  },
  nowMs: number = Date.now()
): { eligible: true } | { eligible: false; reason: string } {
  if (!incident) {
    return { eligible: false, reason: "Target incident not found." };
  }
  if (incident.status === "resolved" || incident.status === "disputed") {
    return {
      eligible: false,
      reason: "Cannot join a resolved or disputed incident.",
    };
  }
  const createdMs = Date.parse(incident.created_at);
  if (Number.isFinite(createdMs) && nowMs - createdMs > 7 * 24 * 60 * 60 * 1000) {
    return {
      eligible: false,
      reason: "Target incident is outside the 7-day duplicate joining window.",
    };
  }
  if (
    complaint.privateLat !== null &&
    complaint.privateLng !== null &&
    incident.approx_lat !== null &&
    incident.approx_lng !== null
  ) {
    const dist = haversineMeters(
      complaint.privateLat,
      complaint.privateLng,
      incident.approx_lat,
      incident.approx_lng
    );
    if (dist > 2500) {
      return {
        eligible: false,
        reason: "Target incident is outside geographic proximity for joining.",
      };
    }
  } else if (!sameLocality(complaint.locality, incident.locality)) {
    return {
      eligible: false,
      reason: "Target incident locality does not match your complaint locality.",
    };
  }
  return { eligible: true };
}
