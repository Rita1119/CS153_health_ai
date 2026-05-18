import { NextResponse } from "next/server";
import { proxyToFastAPI } from "@/lib/fastapi-proxy";

export async function POST(request: Request) {
  let body: { ingredients?: string };

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const ingredients = body.ingredients?.trim();
  if (!ingredients) {
    return NextResponse.json(
      { error: "Please enter at least one ingredient." },
      { status: 400 }
    );
  }

  const response = await proxyToFastAPI("/nutrition/analyze", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ingredients }),
  });

  const data = await response.json();

  if (!response.ok) {
    return NextResponse.json(
      { error: data.detail ?? data.error ?? "Nutrition analysis failed." },
      { status: response.status }
    );
  }

  return NextResponse.json(data);
}
