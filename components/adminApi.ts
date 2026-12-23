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
// Resizes and compresses in the browser, because Cloudflare Workers cannot run image libraries like sharp.
async function compress(file: File): Promise<Blob> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type))
    throw new Error("Please upload a JPG, PNG or WebP image.");
  const img = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, 1400 / img.width, 1750 / img.height);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(img.width * scale);
  canvas.height = Math.round(img.height * scale);
  canvas.getContext("2d")!.drawImage(img, 0, 0, canvas.width, canvas.height);
  img.close();
  const encode = (type: string) => new Promise<Blob | null>((r) => canvas.toBlob(r, type, 0.8));
  let out = await encode("image/webp");
  // Some browsers cannot write WebP and silently return PNG.
  if (out?.type !== "image/webp") out = await encode(file.type === "image/jpeg" ? "image/jpeg" : "image/png");
  if (!out) throw new Error("Could not process this image.");
  return out;
}

export async function uploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", await compress(file), "photo");
  const r = await fetch("/api/admin/upload", { method: "POST", body: form });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || "Upload failed.");
  return j.url as string;
}

export const errMsg = (e: unknown) => (e instanceof Error ? e.message : "Something went wrong.");
