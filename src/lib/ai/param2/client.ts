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
  Param2EmbeddingVector,
} from "./types";

const param2ApiResponseSchema = z.object({
  data: z
    .array(
      z.object({
        index: z.number().int().nonnegative(),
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
 * Validates raw Param 2 API embedding vectors for count, dimension, finite values,
 * unique indices, and input ordering.
 */
export function validateParam2ResponseVectors(
  rawJson: unknown,
  expectedCount: number,
  expectedDimension: Param2Dimension
): { model?: string; vectors: Param2EmbeddingVector[] } {
  const parsed = param2ApiResponseSchema.safeParse(rawJson);
  if (!parsed.success) {
    throw new Param2RequestError(
      "Param 2 API response did not match the expected embedding schema.",
      502
    );
  }

  if (parsed.data.data.length !== expectedCount) {
    throw new Param2RequestError(
      `Param 2 API returned ${parsed.data.data.length} embeddings, expected ${expectedCount}.`,
      502
    );
  }

  const seenIndices = new Set<number>();
  for (const item of parsed.data.data) {
    if (seenIndices.has(item.index) || item.index >= expectedCount) {
      throw new Param2RequestError(
        `Param 2 API returned invalid or duplicate embedding index: ${item.index}.`,
        502
      );
    }
    seenIndices.add(item.index);

    if (item.embedding.length !== expectedDimension) {
      throw new Param2RequestError(
        `Param 2 embedding dimension mismatch: got ${item.embedding.length}, expected ${expectedDimension}.`,
        502
      );
    }

    if (!item.embedding.every((v) => Number.isFinite(v))) {
      throw new Param2RequestError(
        "Param 2 embedding contains non-finite numerical values.",
        502
      );
    }
  }

  const sorted = [...parsed.data.data]
    .sort((a, b) => a.index - b.index)
    .map((item) => ({
      index: item.index,
      embedding: item.embedding,
    }));

  return {
    model: parsed.data.model,
    vectors: sorted,
  };
}

const DEFAULT_TIMEOUT_MS = 15000;

/**
 * Server-only Param 2 Embedding 1B REST client.
 * - Requires PARAM2_API_KEY, PARAM2_API_URL, and PARAM2_MODEL in server env.
 * - Enforces request timeout, strict response validation, and zero fake fallbacks.
 */
export async function requestParam2Embeddings(
  request: Param2EmbeddingRequest,
  timeoutMs = DEFAULT_TIMEOUT_MS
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

  const controller = new AbortController();
  const timeoutHandle = setTimeout(() => controller.abort(), timeoutMs);
  const startedAt = performance.now();

  try {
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
      signal: controller.signal,
    });

    const latencyMs = Math.round(performance.now() - startedAt);

    if (response.status === 429) {
      throw new Param2RequestError(
        "Param 2 API rate limit exceeded. Please try again shortly.",
        429
      );
    }

    if (!response.ok) {
      throw new Param2RequestError(
        `Param 2 API returned HTTP ${response.status}.`,
        response.status >= 500 ? 503 : response.status
      );
    }

    const rawJson: unknown = await response.json();
    const validated = validateParam2ResponseVectors(
      rawJson,
      inputs.length,
      dimension
    );

    return {
      model: validated.model ?? config.model,
      dimension,
      vectors: validated.vectors,
      latencyMs,
      mode: "live",
    };
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") {
      throw new Param2RequestError(
        `Param 2 API request timed out after ${timeoutMs}ms.`,
        504
      );
    }
    throw error;
  } finally {
    clearTimeout(timeoutHandle);
  }
}
