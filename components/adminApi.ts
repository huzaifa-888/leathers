/** JSON request helper for the admin panel. Throws Error(message) on failure. */
export async function api(url: string, body?: unknown, method = "POST") {
  const r = await fetch(url, {
    method,
    headers: body ? { "content-type": "application/json" } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Something went wrong.");
  return j;
}

/** Uploads one image; the server compresses it to WebP and returns its URL. */
export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const r = await fetch("/api/admin/upload", { method: "POST", body: form });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Upload failed.");
  return j.url as string;
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");
