import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { GET as healthGet } from "@/app/api/health/route";

describe("Phase 7 Readiness & Hardening", () => {
  it("health endpoint returns 200 OK with service status", async () => {
    const res = await healthGet();
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.status).toBe("ok");
    expect(body.service).toBe("resolvex-app");
  });

  it("includes migration 0005_final_hardening.sql and EC2 readiness artifacts", () => {
    const m0005 = fs.readFileSync(
      path.resolve(__dirname, "../supabase/migrations/0005_final_hardening.sql"),
      "utf-8"
    );
    expect(m0005).toContain("get_authority_dispute_summary");

    const pm2 = fs.readFileSync(
      path.resolve(__dirname, "../ecosystem.config.cjs"),
      "utf-8"
    );
    expect(pm2).toContain("resolvex-app");
    expect(pm2).toContain("max_memory_restart");

    const nginx = fs.readFileSync(
      path.resolve(__dirname, "../docs/NGINX_EC2_EXAMPLE.conf"),
      "utf-8"
    );
    expect(nginx).toContain("/api/health");
  });
});
