import { randomBytes } from "crypto";
import { isAdmin } from "@/lib/auth";
import { sameOrigin } from "@/lib/security";
import { saveImage } from "@/lib/store";

const MAX_BYTES = 4 * 1024 * 1024;

/** Detects the real file type from its first bytes; the browser-supplied type is not trusted. */
function imageType(b: Buffer) {
  if (b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP") return "webp";
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b.subarray(0, 8).toString("hex") === "89504e470d0a1a0a") return "png";
  return null;
}

// Admin-only. The browser resizes and compresses the photo first (see components/adminApi.ts).
export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return Response.json({ error: "Forbidden." }, { status: 403 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file received." }, { status: 400 });
  if (file.size > MAX_BYTES)
    return Response.json({ error: "Image is too large (max 4 MB after compression)." }, { status: 413 });

  const out = Buffer.from(await file.arrayBuffer());
  const ext = imageType(out);
  if (!ext) return Response.json({ error: "Please upload a valid JPG, PNG or WebP image." }, { status: 400 });

  const name = randomBytes(8).toString("hex");
  try {
    await saveImage(`${name}.${ext}`, out);
  } catch (e) {
    console.error("Image storage failed", e);
    return Response.json(
      { error: "Could not save the image. Check the storage settings and try again." },
      { status: 500 },
    );
  }
  return Response.json({ url: `/uploads/${name}.${ext}`, kb: Math.round(out.length / 1024) });
}
