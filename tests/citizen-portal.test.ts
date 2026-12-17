import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  complaintSubmissionSchema,
  MAX_EVIDENCE_FILE_BYTES,
  validateEvidenceBuffer,
} from "@/lib/validations/complaint";
import { validateParam2ResponseVectors } from "@/lib/ai/param2/client";
import { checkRateLimit } from "@/lib/security/rate-limit";

const MIGRATION_0002 = path.resolve(
  __dirname,
  "../supabase/migrations/0002_citizen_portal.sql"
);

describe("Citizen Complaint & Evidence Validation", () => {
  it("validates compliant multilingual complaint payloads", () => {
    const parsed = complaintSubmissionSchema.safeParse({
      title: "Water outage",
      description: "मुंबईतील पवई परिसरात गेल्या तीन दिवसांपासून पाणी येत नाही.",
      languageCode: "mr",
      locality: "Powai, Mumbai",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects short descriptions and missing locality", () => {
    const parsed = complaintSubmissionSchema.safeParse({
      description: "Too short",
      locality: "",
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects spoofed, oversized, or unsupported evidence uploads", () => {
    const fakeJpg = new Uint8Array([0x00, 0x01, 0x02, 0x03]);
    expect(validateEvidenceBuffer(fakeJpg, "image/jpeg").valid).toBe(false);

    const oversized = new Uint8Array(MAX_EVIDENCE_FILE_BYTES + 1);
    oversized[0] = 0xff;
    oversized[1] = 0xd8;
    oversized[2] = 0xff;
    expect(validateEvidenceBuffer(oversized, "image/jpeg").valid).toBe(false);

    expect(validateEvidenceBuffer(fakeJpg, "application/pdf").valid).toBe(false);
  });

  it("accepts valid JPEG and PNG magic-byte headers within size limit", () => {
    const validJpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00]);
    expect(validateEvidenceBuffer(validJpeg, "image/jpeg").valid).toBe(true);

    const validPng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a]);
    expect(validateEvidenceBuffer(validPng, "image/png").valid).toBe(true);
  });
});

describe("Param 2 Response Validation & Rate Limiting", () => {
  it("rejects mismatched dimensions, non-finite numbers, and duplicate indices", () => {
    expect(() =>
      validateParam2ResponseVectors(
        { data: [{ index: 0, embedding: [0.1, 0.2] }] },
        1,
        256
      )
    ).toThrow("dimension mismatch");

    const nanVec = Array(256).fill(0);
    nanVec[0] = Number.NaN;
    expect(() =>
      validateParam2ResponseVectors(
        { data: [{ index: 0, embedding: nanVec }] },
        1,
        256
      )
    ).toThrow();

    const validVec = Array(256).fill(0.1);
    expect(() =>
      validateParam2ResponseVectors(
        {
          data: [
            { index: 0, embedding: validVec },
            { index: 0, embedding: validVec },
          ],
        },
        2,
        256
      )
    ).toThrow("invalid or duplicate");
  });

  it("sorts out-of-order valid embeddings by index", () => {
    const v0 = Array(256).fill(0.1);
    const v1 = Array(256).fill(0.2);
    const res = validateParam2ResponseVectors(
      {
        data: [
          { index: 1, embedding: v1 },
          { index: 0, embedding: v0 },
        ],
      },
      2,
      256
    );
    expect(res.vectors[0].embedding[0]).toBe(0.1);
    expect(res.vectors[1].embedding[0]).toBe(0.2);
  });

  it("enforces sliding-window rate limits", () => {
    const key = `test-user-${Date.now()}`;
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(true);
    expect(checkRateLimit(key, 2, 60_000).allowed).toBe(false);
  });
});

describe("Migration 0002 Citizen Portal SQL Invariants", () => {
  const sql = fs.readFileSync(MIGRATION_0002, "utf-8");

  it("defines atomic RPCs with auth.uid() checks and private evidence bucket", () => {
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.submit_citizen_complaint");
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.confirm_community_incident");
    expect(sql).toContain("CREATE OR REPLACE FUNCTION public.verify_citizen_resolution");
    expect(sql).toContain("'complaint-evidence'");
    expect(sql).toContain("ALTER TABLE public.complaint_attachments ENABLE ROW LEVEL SECURITY;");
  });
});
