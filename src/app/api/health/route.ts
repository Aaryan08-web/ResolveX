
import { NextResponse } from "next/server";

const startedAt = Date.now();

export async function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "resolvex-app",
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.floor((Date.now() - startedAt) / 1000),
    },
    {
      status: 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}
  