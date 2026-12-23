import { CIVIC_DEPARTMENTS } from "@/lib/intelligence/department-routing";
import { MUMBAI_MULTILINGUAL_REPORTS } from "@/data/demo/mumbai-multilingual-reports";
import { z } from "zod";

export const ALLOWED_EVIDENCE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

export const MAX_EVIDENCE_FILE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_EVIDENCE_FILES = 3;

export const categorySchema = z.union([z.literal(""), z.enum(CIVIC_DEPARTMENTS)]).default("");
export const languageSchema = z.string().refine(code =>
  MUMBAI_MULTILINGUAL_REPORTS.some(language => language.code === code)
).default("en");

export const complaintSubmissionSchema = z.object({
  title: z.string().trim().max(120).optional().default(""),
  description: z
    .string()
    .trim()
    .min(10, "Please describe the issue in at least 10 characters.")
    .max(4000, "Description must not exceed 4,000 characters."),
  languageCode: languageSchema,
  locality: z
    .string()
    .trim()
    .min(2, "Please provide a locality or neighbourhood.")
    .max(150),
  city: z.string().trim().max(100).optional().default(""),
  state: z.string().trim().max(100).optional().default(""),
  ward: z.string().trim().max(80).optional().default(""),
  landmark: z.string().trim().max(150).optional().default(""),
  optionalCategory: categorySchema,
  isEmergency: z.boolean().default(false),
  privateLat: z.number().min(-90).max(90).nullable().optional().default(null),
  privateLng: z.number().min(-180).max(180).nullable().optional().default(null),
  recommendedDepartmentId: z.string().uuid().nullable().optional().default(null),
  secondaryDepartmentId: z.string().uuid().nullable().optional().default(null),
  requiresReview: z.boolean().default(true),
  semanticStatus: z
    .enum(["pending", "completed", "unavailable", "failed"])
    .default("pending"),
  joinIncidentId: z.string().uuid().nullable().optional().default(null),
  attachments: z
    .array(
      z.object({
        storagePath: z.string().min(3),
        fileName: z.string().min(1).max(200),
        mimeType: z.enum(ALLOWED_EVIDENCE_MIME_TYPES),
        sizeBytes: z.number().int().positive().max(MAX_EVIDENCE_FILE_BYTES),
      })
    )
    .max(MAX_EVIDENCE_FILES)
    .optional()
    .default([]),

}) .refine(
    (data) =>
      (data.privateLat === null && data.privateLng === null) ||
      (data.privateLat !== null && data.privateLng !== null),
    {
      message: "Latitude and longitude must both be provided or both be null.",
      path: ["privateLat"],
    }
  );

export type ComplaintSubmissionInput = z.infer<typeof complaintSubmissionSchema>;

/**
 * Verifies actual image file signature (magic bytes) and size limits.
 */
export function validateEvidenceBuffer(
  bytes: Uint8Array,
  declaredMimeType: string
): { valid: boolean; reason?: string } {
  if (bytes.byteLength === 0) {
    return { valid: false, reason: "File is empty." };
  }
  if (bytes.byteLength > MAX_EVIDENCE_FILE_BYTES) {
    return { valid: false, reason: "File exceeds the 5 MB size limit." };
  }
  if (
    !ALLOWED_EVIDENCE_MIME_TYPES.includes(
      declaredMimeType as (typeof ALLOWED_EVIDENCE_MIME_TYPES)[number]
    )
  ) {
    return {
      valid: false,
      reason: "Unsupported file format. Only JPG, PNG, and WebP are allowed.",
    };
  }

  // JPEG: FF D8 FF
  if (declaredMimeType === "image/jpeg") {
    if (bytes.length < 3 || bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
      return { valid: false, reason: "Invalid JPEG image content." };
    }
    return { valid: true };
  }

  // PNG: 89 50 4E 47
  if (declaredMimeType === "image/png") {
    if (
      bytes.length < 4 ||
      bytes[0] !== 0x89 ||
      bytes[1] !== 0x50 ||
      bytes[2] !== 0x4e ||
      bytes[3] !== 0x47
    ) {
      return { valid: false, reason: "Invalid PNG image content." };
    }
    return { valid: true };
  }

  // WebP: RIFF....WEBP
  if (declaredMimeType === "image/webp") {
    if (
      bytes.length < 12 ||
      bytes[0] !== 0x52 ||
      bytes[1] !== 0x49 ||
      bytes[2] !== 0x46 ||
      bytes[3] !== 0x46 ||
      bytes[8] !== 0x57 ||
      bytes[9] !== 0x45 ||
      bytes[10] !== 0x42 ||
      bytes[11] !== 0x50
    ) {
      return { valid: false, reason: "Invalid WebP image content." };
    }
    return { valid: true };
  }

  return { valid: false, reason: "Unsupported file type." };
}
