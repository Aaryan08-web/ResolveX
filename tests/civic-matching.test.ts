import { expect, it, vi } from "vitest";
import { POST } from "@/app/api/intelligence/analyze/route";
import { MUMBAI_MULTILINGUAL_REPORTS } from "@/data/demo/mumbai-multilingual-reports";
import { sameLocality, relatedDepartments } from "@/lib/intelligence/civic-matching";
import { embedCivicText } from "@/lib/ai/param2/embeddings";

vi.mock("@/lib/security/rate-limit", () => ({ checkRateLimit: () => ({allowed:true}) }));
vi.mock("@/lib/ai/param2/configuration", () => ({
  getParam2ServiceStatus: () => ({ configured: true, model: "param2-embedding" }),
  Param2ConfigurationError: class extends Error {}
}));
vi.mock("@/lib/ai/param2/embeddings", () => ({
  embedCivicText: vi.fn(async () => ({ vectors: [{embedding:[1,0]}] }))
}));
vi.mock("@/lib/intelligence/department-cache", () => ({
  getCachedDepartmentVectors: async () => [{department:"Water Supply", vector:[1,0]}]
}));
vi.mock("@/lib/supabase/server", () => ({
  createSupabaseServerClient: async () => ({
    auth: {getUser: async () => ({data: {user:{id:"test"}}})},
    from: () => ({select: async () => ({data: [
      {id:"w",name:"Water Supply"}, {id:"r",name:"Roads and Infrastructure"}
    ]})}),
    rpc: async (name:string) => ({data: name === "match_candidate_incidents" ?
      ["w","r","w","w","w"].map((dept,i) => ({
        incident_id: String(i), title: "Example", primary_department_id: dept,
        approx_lat:null, approx_lng:null, locality:i===2?"Dadar":"Powai",
        semantic_similarity:i===3?0.73:0.91, status:"open",
        created_at:new Date(Date.now()-(i===4?9:1)*86400000).toISOString()
      })) : []})
  })
}));

function analyze(languageCode:string, description:string, optionalCategory="") {
  return POST(new Request("https://example.test/api/intelligence/analyze", {
    method:"POST", body:JSON.stringify({languageCode, description, optionalCategory, locality:"पवई"})
  }));
}

it.each(MUMBAI_MULTILINGUAL_REPORTS)("passes original $code input to Param and separates connected reports with fixture scores", async ({code,text}) => {
  const response = await analyze(code,text);
  expect(response.status).toBe(200);
  expect(embedCivicText).toHaveBeenLastCalledWith(text.trim(),2048);
  const data = await response.json();
  expect(data.candidateIncidents.map((r:{id:string})=>r.id)).toEqual(["0"]);
  expect(data.relatedIssues.map((r:{id:string})=>r.id)).toEqual(["1"]);
});
it("preserves category disagreements for review", async () => {
  const response = await analyze("hi","सड़क पर पानी है","Roads and Infrastructure");
  const data = await response.json();
  expect(data.recommendation).toMatchObject({requiresHumanReview:true,secondaryDepartment:"Water Supply"});
  expect(data.candidateIncidents[0].id).toBe("1");
});
it("rejects unknown categories and languages", async () => {
  expect((await analyze("hi","पानी नहीं है","fake")).status).toBe(400);
  expect((await analyze("xx","No water")).status).toBe(400);
});
it("matches aliases without substring matches and follows reverse infrastructure links", () => {
  expect(sameLocality("IIT Bombay","आईआईटी बॉम्बे")).toBe(true);
  expect(sameLocality("Powai","Powai East")).toBe(false);
  expect(relatedDepartments("Roads and Infrastructure").some(d=>d.relatedDepartment==="Water Supply")).toBe(true);
});
