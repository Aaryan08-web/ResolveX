import { NextResponse } from "next/server";
import {
  getParam2ServiceStatus,
  PARAM2_SUPPORTED_DIMENSIONS,
} from "@/lib/ai/param2/configuration";

export async function GET() {
  const status = getParam2ServiceStatus();

  if (!status.configured) {
    return NextResponse.json({
      configured: false,
      mode: "demonstration",
      reason: status.reason,
      missingKeys: status.missingKeys,
      supportedDimensions: PARAM2_SUPPORTED_DIMENSIONS,
    });
  }

  return NextResponse.json({
    configured: true,
    mode: "live",
    model: status.model,
    defaultDimension: status.defaultDimension,
    supportedDimensions: PARAM2_SUPPORTED_DIMENSIONS,
  });
}
