export type Param2Dimension = 2048 | 1024 | 512 | 256;

export interface Param2Config {
  apiKey: string;
  apiUrl: string;
  model: string;
  defaultDimension: Param2Dimension;
  maxInputTokens: number;
}

export interface Param2EmbeddingRequest {
  input: string | string[];
  dimension?: Param2Dimension;
}

export interface Param2EmbeddingVector {
  index: number;
  embedding: number[];
}

export interface Param2EmbeddingResponse {
  model: string;
  dimension: Param2Dimension;
  vectors: Param2EmbeddingVector[];
  latencyMs: number;
  mode: "live";
}

export type Param2ServiceStatus =
  | { configured: true; model: string; defaultDimension: Param2Dimension }
  | { configured: false; reason: string; missingKeys: string[] };
