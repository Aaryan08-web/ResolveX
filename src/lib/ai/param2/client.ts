import { z } from "zod";
import {
  loadParam2Config,
  PARAM2_SUPPORTED_DIMENSIONS,
  Param2ConfigurationError,
} from "./configuration";
import type {
  Param2Dimension,
  Param2EmbeddingRequest,
  Param2EmbeddingResponse,
} from "./types";

const param2ApiResponseSchema = z.object({
  data: z
    .array(
      z.object({
        index: z.number().int().nonnegative().optional(),
        embedding: z.array(z.number()).min(1),
      })
    )
    .min(1),
  model: z.string().optional(),
});

export class Param2RequestError extends Error {
  public readonly statusCode: number;

  constructor(message: string, statusCode = 502) {
    super(message);
    this.name = "Param2RequestError";
    this.statusCode = statusCode;
  }
}

/**
 * Server-only Param 2 Embedding 1B REST client.
 * - Requires PARAM2_API_KEY, PARAM2_API_URL, and PARAM2_MODEL in server env.
 * - Never generates fake embeddings or substitutes another AI model.
 */
export async function requestParam2Embeddings(
  request: Param2EmbeddingRequest
): Promise<Param2EmbeddingResponse> {
  if (typeof window !== "undefined") {
    throw new Param2ConfigurationError(
      "Param 2 client can only be invoked on the server."
    );
  }

  const config = loadParam2Config();
  const dimension: Param2Dimension = request.dimension ?? config.defaultDimension;

  if (!PARAM2_SUPPORTED_DIMENSIONS.includes(dimension)) {
    throw new Error(`Unsupported Param 2 dimension: ${dimension}`);
  }

  const inputs = Array.isArray(request.input) ? request.input : [request.input];
  if (inputs.length === 0 || inputs.some((item) => !item.trim())) {
    throw new Error("Param 2 embedding input must contain non-empty text.");
  }

  const startedAt = performance.now();
  const response = await fetch(config.apiUrl, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: config.model,
      input: inputs,
      dimensions: dimension,
    }),
    cache: "no-store",
  });

  const latencyMs = Math.round(performance.now() - startedAt);

  if (!response.ok) {
    throw new Param2RequestError(
      `Param 2 API returned HTTP ${response.status}.`,
      response.status
    );
  }

  const rawJson: unknown = await response.json();
  const parsed = param2ApiResponseSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new Param2RequestError(
      "Param 2 API response did not match the expected embedding schema.",
      502
    );
  }

  const vectors = parsed.data.data.map((item, idx) => ({
    index: item.index ?? idx,
    embedding: item.embedding,
  }));

  return {
    model: parsed.data.model ?? config.model,
    dimension,
    vectors,
    latencyMs,
    mode: "live",
  };
}
