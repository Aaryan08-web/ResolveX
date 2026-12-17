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
  ["powai", "पवई", "पवई मुंबई", "powai mumbai"],
  ["iit bombay", "iitb", "आईआईटी बॉम्बे", "आयआयटी मुंबई", "iit bombay powai"],
  ["andheri", "अंधेरी"], ["dadar", "दादर"], ["bandra", "बांद्रा", "वांद्रे"]
];
function canonical(value: string) {
  const key = value.normalize("NFC").toLowerCase().replace(/[,\s]+/gu, " ").trim();
  return localityGroups.find(group => group.includes(key))?.[0] ?? key;
}

export function sameLocality(a: string, b: string) {
  return Boolean(canonical(a)) && canonical(a) === canonical(b);
}
