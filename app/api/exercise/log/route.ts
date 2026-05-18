import { NextResponse } from "next/server";
import { proxyToFastAPI } from "@/lib/fastapi-proxy";

export async function POST(request: Request) {
  const body = await request.text();
  const response = await proxyToFastAPI("/exercise/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
  const data = await response.json();
  return NextResponse.json(data, { status: response.status });
}
