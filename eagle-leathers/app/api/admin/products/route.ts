import { isAdmin } from "@/lib/auth";
import { readJson, sameOrigin } from "@/lib/security";
import { deleteUploads, listCategories, listProducts, removeProduct, saveProduct } from "@/lib/store";
import { newProductId, validateProduct } from "@/lib/validate";

const forbidden = () => Response.json({ error: "Forbidden." }, { status: 403 });

// Create (no id) or update (existing id).
export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return forbidden();
  const body = await readJson(req, 60_000);
  if (!body) return Response.json({ error: "Invalid request." }, { status: 400 });

  const categories = (await listCategories()).map((c) => c.name);
  const v = validateProduct(body, categories);
  if (!v.ok) return Response.json({ error: v.error }, { status: 400 });

  const all = await listProducts();
  const existing = typeof body.id === "string" ? all.find((p) => p.id === body.id) : undefined;
  const product = {
    ...v.product,
    id: existing?.id ?? newProductId(v.product.name, new Set(all.map((p) => p.id))),
  };

  await saveProduct(product);
  if (existing) await deleteUploads(existing.images.filter((i) => !product.images.includes(i)));
  return Response.json({ product });
}

export async function DELETE(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return forbidden();
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const gone = await removeProduct(id);
  if (!gone) return Response.json({ error: "Product not found." }, { status: 404 });
  await deleteUploads(gone.images);
  return Response.json({ ok: true });
}
