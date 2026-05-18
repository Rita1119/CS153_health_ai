const FASTAPI_URL = process.env.FASTAPI_URL ?? "http://127.0.0.1:8000";

export async function proxyToFastAPI(
  path: string,
  init?: RequestInit
): Promise<Response> {
  try {
    return await fetch(`${FASTAPI_URL}${path}`, init);
  } catch {
    return new Response(
      JSON.stringify({
        detail:
          "Cannot reach FastAPI backend. Run: cd backend && uvicorn main:app --reload --port 8000",
      }),
      { status: 503, headers: { "Content-Type": "application/json" } }
    );
  }
}
