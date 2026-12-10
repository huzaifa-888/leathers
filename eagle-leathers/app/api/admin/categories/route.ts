import { isAdmin } from "@/lib/auth";
import { IMAGE_RE } from "@/lib/products";
import { readJson, sameOrigin } from "@/lib/security";
import { addCategory, deleteUploads, removeCategory, setCategoryImage } from "@/lib/store";
import { str } from "@/lib/validate";

// body: { action: "add" | "image" | "delete", name, image? }
export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return Response.json({ error: "Forbidden." }, { status: 403 });
  const body = await readJson(req, 2_000);
  const name = str(body?.name, 40);
  const image = typeof body?.image === "string" && IMAGE_RE.test(body.image) ? body.image : undefined;
  if (!body || !name)
    return Response.json({ error: "Category name is required (max 40 characters)." }, { status: 400 });

  switch (body.action) {
    case "add":
      return (await addCategory(name, image))
        ? Response.json({ ok: true, name })
        : Response.json({ error: "A category with this name already exists." }, { status: 409 });
    case "image": {
      const prev = await setCategoryImage(name, image);
      if (prev === null) return Response.json({ error: "Category not found." }, { status: 404 });
      if (prev !== image) await deleteUploads([prev]);
      return Response.json({ ok: true });
    }
    case "delete": {
      const r = await removeCategory(name);
      if (r.status === "used")
        return Response.json(
          { error: "This category still has products. Move or delete them first." },
          { status: 409 },
        );
      if (r.status === "missing") return Response.json({ error: "Category not found." }, { status: 404 });
      await deleteUploads([r.image]);
      return Response.json({ ok: true });
    }
    default:
      return Response.json({ error: "Invalid request." }, { status: 400 });
  }
}
