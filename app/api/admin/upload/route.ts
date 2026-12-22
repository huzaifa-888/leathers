import { randomBytes } from "crypto";
import sharp from "sharp";
import { isAdmin } from "@/lib/auth";
import { sameOrigin } from "@/lib/security";
import { saveImage } from "@/lib/store";

const MAX_BYTES = 12 * 1024 * 1024;

// Admin-only. Accepts JPG/PNG/WebP, auto-rotates, shrinks to max 1400x1750 and saves as compressed WebP.
// Transparent PNG/WebP (cut-out photos) keep their transparency.
export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return Response.json({ error: "Forbidden." }, { status: 403 });

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file received." }, { status: 400 });
  if (file.size > MAX_BYTES)
    return Response.json({ error: "Image is too large (max 12 MB)." }, { status: 413 });

  let out: Buffer;
  try {
    const input = Buffer.from(await file.arrayBuffer());
    const meta = await sharp(input, { limitInputPixels: 80_000_000 }).metadata();
    if (!["jpeg", "png", "webp"].includes(meta.format ?? "")) throw new Error("format");

    out = await sharp(input, { limitInputPixels: 80_000_000 })
      .rotate()
      .resize({ width: 1400, height: 1750, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80, alphaQuality: 90 })
      .toBuffer();
  } catch {
    return Response.json({ error: "Please upload a valid JPG, PNG or WebP image." }, { status: 400 });
  }

  const name = randomBytes(8).toString("hex");
  try {
    await saveImage(`${name}.webp`, out);
  } catch (e) {
    console.error("Image storage failed", e);
    return Response.json(
      { error: "Could not save the image. Check the storage settings and try again." },
      { status: 500 },
    );
  }
  return Response.json({ url: `/uploads/${name}.webp`, kb: Math.round(out.length / 1024) });
}
