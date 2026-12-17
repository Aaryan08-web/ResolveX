import {
  loadParam2Config,
  Param2ConfigurationError,
} from "./configuration";
import type {
  Param2EmbeddingRequest,
  Param2EmbeddingResponse,
} from "./types";

/**
 * Server-only Param 2 client boundary.
 * In Phase 1, this enforces configuration validation and prevents
 * fake embeddings or unauthorized substitute models.
 * Live API endpoint schema integration is scheduled for Phase 3
 * after verifying the official BharatGen Param 2 API specification.
 */
export async function requestParam2Embeddings(
  request: Param2EmbeddingRequest
): Promise<Param2EmbeddingResponse> {
  const config = loadParam2Config();

  const inputs = Array.isArray(request.input) ? request.input : [request.input];
  if (inputs.length === 0 || inputs.some((item) => !item.trim())) {
    throw new Error("Param 2 embedding input must contain non-empty text.");
  }

  throw new Param2ConfigurationError(
    `Param 2 live API transport is scheduled for Phase 3 integration (model configured: ${config.model}). No fake embeddings are generated.`
  );
}
