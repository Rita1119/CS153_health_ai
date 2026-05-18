"use client";

import { useEffect, useState } from "react";

type HealthResponse = {
  status?: string;
  version?: string;
  features?: string[];
  detail?: string;
};

export function BackendStatusBanner() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function check() {
      try {
        const res = await fetch("/api/health");
        const data = (await res.json()) as HealthResponse;

        if (!res.ok) {
          setMessage(
            data.detail ??
              "FastAPI is offline. Open a terminal: cd backend, then run uvicorn main:app --reload --port 8000"
          );
          return;
        }

        const required = ["nutrition", "exercise", "goals"];
        const features = data.features ?? [];
        const missing = required.filter((f) => !features.includes(f));

        if (missing.length > 0) {
          const hint =
            features.length === 0
              ? "An old server is still on port 8000."
              : `Server is missing: ${missing.join(", ")}.`;
          setMessage(
            `${hint} In PowerShell run: netstat -ano | findstr ":8000" then taskkill /PID <pid> /F. ` +
              "Then: cd backend && uvicorn main:app --reload --port 8000. Refresh this page."
          );
          return;
        }

        setMessage(null);
      } catch {
        setMessage(
          "Cannot check backend. Start FastAPI: cd backend && uvicorn main:app --reload --port 8000"
        );
      }
    }

    check();
  }, []);

  if (!message) return null;

  return (
    <p className="mb-6 rounded-sm border border-amber-400 bg-amber-50/90 px-4 py-3 text-sm text-amber-950">
      {message}
    </p>
  );
}
