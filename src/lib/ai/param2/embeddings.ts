import { requestParam2Embeddings } from "./client";
import { getParam2ServiceStatus } from "./configuration";
import type { Param2Dimension, Param2EmbeddingResponse } from "./types";

export { getParam2ServiceStatus };

export async function embedCivicText(
  text: string,
  dimension: Param2Dimension = 2048
): Promise<Param2EmbeddingResponse> {
  return requestParam2Embeddings({ input: text, dimension });
}

export async function embedCivicBatch(
  texts: string[],
  dimension: Param2Dimension = 2048
): Promise<Param2EmbeddingResponse> {
  return requestParam2Embeddings({ input: texts, dimension });
}
