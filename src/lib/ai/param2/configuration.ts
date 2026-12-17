import type { Param2Config, Param2Dimension, Param2ServiceStatus } from "./types";

export const PARAM2_SUPPORTED_DIMENSIONS: readonly Param2Dimension[] = [
  2048,
  1024,
  512,
  256,
] as const;

export const PARAM2_MAX_INPUT_TOKENS = 2048;

export class Param2ConfigurationError extends Error {
  public readonly missingKeys: string[];

  constructor(message: string, missingKeys: string[] = []) {
    super(message);
    this.name = "Param2ConfigurationError";
    this.missingKeys = missingKeys;
  }
}

/**
 * Reads Param 2 configuration strictly from server-side environment variables.
 * Never exposes credentials to the browser.
 */
export function getParam2ServiceStatus(): Param2ServiceStatus {
  if (typeof window !== "undefined") {
    return {
      configured: false,
      reason: "Param 2 service is strictly server-side.",
      missingKeys: [],
    };
  }

  const missingKeys: string[] = [];
  if (!process.env.PARAM2_API_KEY?.trim()) missingKeys.push("PARAM2_API_KEY");
  if (!process.env.PARAM2_API_URL?.trim()) missingKeys.push("PARAM2_API_URL");
  if (!process.env.PARAM2_MODEL?.trim()) missingKeys.push("PARAM2_MODEL");

  if (missingKeys.length > 0) {
    return {
      configured: false,
      reason: `Param 2 Embedding API is not configured. Missing: ${missingKeys.join(", ")}.`,
      missingKeys,
    };
  }

  return {
    configured: true,
    model: process.env.PARAM2_MODEL!.trim(),
    defaultDimension: 2048,
  };
}

export function loadParam2Config(): Param2Config {
  if (typeof window !== "undefined") {
    throw new Param2ConfigurationError(
      "Param 2 configuration cannot be accessed on the client."
    );
  }

  const status = getParam2ServiceStatus();
  if (!status.configured) {
    throw new Param2ConfigurationError(status.reason, status.missingKeys);
  }

  return {
    apiKey: process.env.PARAM2_API_KEY!.trim(),
    apiUrl: process.env.PARAM2_API_URL!.trim(),
    model: process.env.PARAM2_MODEL!.trim(),
    defaultDimension: 2048,
    maxInputTokens: PARAM2_MAX_INPUT_TOKENS,
  };
}
