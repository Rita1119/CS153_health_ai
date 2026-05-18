import { NextResponse } from "next/server";
import { proxyToFastAPI } from "@/lib/fastapi-proxy";

export async function GET() {
  const response = await proxyToFastAPI("/exercise/history?limit=20");
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
