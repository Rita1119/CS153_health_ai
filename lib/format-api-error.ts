/** FastAPI returns `detail` as a string or validation error array. */
export function formatApiError(data: {
  detail?: string | Array<{ msg?: string; loc?: unknown[] }>;
  error?: string;
}): string {
  if (typeof data.error === "string") return data.error;
  if (typeof data.detail === "string") return data.detail;
  if (Array.isArray(data.detail)) {
    return data.detail.map((d) => d.msg ?? JSON.stringify(d)).join("; ");
  }
  return "Something went wrong.";
}
