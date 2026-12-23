// Supabase storage: Postgres tables for orders / products / categories / subscribers, and a Storage bucket for photos.
// Table definitions live in supabase/schema.sql.
import type { Category, Product } from "./products";
import { BUCKET, supabase } from "./supabase";
import type { Order, OrderStatus, Subscriber } from "./store-types";

const db = () => {
  if (!supabase) throw new Error("Supabase is not configured");
  return supabase;
};
const PAGE = 1000; // PostgREST returns at most 1000 rows per request

/** Reads a whole table in pages so nothing is silently cut off at 1000 rows. */
async function all<T>(table: string, orderBy: string): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db()
      .from(table)
      .select("*")
      .order(orderBy)
      .range(from, from + PAGE - 1);
    if (error) throw error;
    out.push(...(data as T[]));
    if (data.length < PAGE) return out;
  }
}

/* ---------- row <-> app mapping ---------- */
type ProductRow = {
  id: string;
  name: string;
  category: string;
  price: number;
  sale: number | null;
  sizes: string[] | null;
  colors: string[];
  is_new: boolean;
  best: boolean;
  sold_out: boolean;
  sold_out_sizes: string[] | null;
  images: string[] | null;
  description: string;
  details: string[] | null;
};
type OrderRow = {
  id: string;
  created_at: string;
  status: OrderStatus;
  payment: "COD";
  customer: Order["customer"];
  items: Order["items"];
  subtotal: number;
  shipping: number;
  total: number;
};

const toProduct = (r: ProductRow): Product => ({
  id: r.id,
  name: r.name,
  category: r.category,
  price: r.price,
  ...(r.sale && { sale: r.sale }),
  ...(r.sizes?.length && { sizes: r.sizes }),
  colors: r.colors,
  ...(r.is_new && { isNew: true }),
  ...(r.best && { best: true }),
  ...(r.sold_out && { soldOut: true }),
  ...(r.sold_out_sizes?.length && { soldOutSizes: r.sold_out_sizes }),
  images: r.images ?? [],
  description: r.description,
  details: r.details ?? [],
});

const fromProduct = (p: Product) => ({
  id: p.id,
  name: p.name,
  category: p.category,
  price: p.price,
  sale: p.sale ?? null,
  sizes: p.sizes ?? null,
  colors: p.colors,
  is_new: !!p.isNew,
  best: !!p.best,
  sold_out: !!p.soldOut,
  sold_out_sizes: p.soldOutSizes ?? [],
  images: p.images,
  description: p.description,
  details: p.details,
});

const toOrder = (r: OrderRow): Order => ({
  id: r.id,
  date: r.created_at,
  status: r.status,
  payment: r.payment,
  customer: r.customer,
  items: r.items,
  subtotal: r.subtotal,
  shipping: r.shipping,
  total: r.total,
});

/* ---------- orders ---------- */
const listOrders = async () => (await all<OrderRow>("orders", "created_at")).map(toOrder);

async function findOrder(id: string) {
  const { data, error } = await db().from("orders").select("*").eq("id", id).limit(1);
  if (error) throw error;
  return data[0] ? toOrder(data[0] as OrderRow) : undefined;
}

async function addOrder(o: Order) {
  const { error } = await db().from("orders").insert({
    id: o.id,
    created_at: o.date,
    status: o.status,
    payment: o.payment,
    customer: o.customer,
    items: o.items,
    subtotal: o.subtotal,
    shipping: o.shipping,
    total: o.total,
  });
  if (error) throw error;
}

async function setStatus(id: string, status: OrderStatus) {
  const { data, error } = await db().from("orders").update({ status }).eq("id", id).select("id");
  if (error) throw error;
  return data.length > 0;
}

/* ---------- subscribers ---------- */
const listSubscribers = async (): Promise<Subscriber[]> =>
  (await all<{ email: string; created_at: string }>("subscribers", "created_at")).map((r) => ({
    email: r.email,
    date: r.created_at,
  }));

async function addSubscriber(email: string) {
  const { error } = await db()
    .from("subscribers")
    .upsert({ email }, { onConflict: "email", ignoreDuplicates: true });
  if (error) throw error;
}

/* ---------- catalogue ---------- */
const listProducts = async () => (await all<ProductRow>("products", "sort")).map(toProduct);
const listCategories = async (): Promise<Category[]> =>
  (await all<{ name: string; image: string | null }>("categories", "sort")).map((r) => ({
    name: r.name,
    ...(r.image && { image: r.image }),
  }));

async function saveProduct(p: Product) {
  const { error } = await db().from("products").upsert(fromProduct(p), { onConflict: "id" });
  if (error) throw error;
}

async function removeProduct(id: string) {
  const { data, error } = await db().from("products").delete().eq("id", id).select("*");
  if (error) throw error;
  return data[0] ? toProduct(data[0] as ProductRow) : undefined;
}

async function addCategory(name: string, image?: string) {
  const { data, error } = await db().from("categories").select("name");
  if (error) throw error;
  if (data.some((c) => (c.name as string).toLowerCase() === name.toLowerCase())) return false;
  const ins = await db()
    .from("categories")
    .insert({ name, image: image ?? null });
  if (ins.error) throw ins.error;
  return true;
}

/** Returns the previous image path (so the caller can delete an old upload) or null if the category doesn't exist. */
async function setCategoryImage(name: string, image?: string) {
  const cur = await db().from("categories").select("image").eq("name", name).limit(1);
  if (cur.error) throw cur.error;
  if (!cur.data[0]) return null;
  const { error } = await db()
    .from("categories")
    .update({ image: image ?? null })
    .eq("name", name);
  if (error) throw error;
  return (cur.data[0].image as string | null) ?? "";
}

async function removeCategory(name: string) {
  const cur = await db().from("categories").select("image").eq("name", name).limit(1);
  if (cur.error) throw cur.error;
  if (!cur.data[0]) return { status: "missing" as const };
  const used = await db().from("products").select("id").eq("category", name).limit(1);
  if (used.error) throw used.error;
  if (used.data.length) return { status: "used" as const };
  const { error } = await db().from("categories").delete().eq("name", name);
  if (error) throw error;
  return { status: "ok" as const, image: (cur.data[0].image as string | null) ?? undefined };
}

/* ---------- images (Supabase Storage, public bucket) ---------- */
async function saveImage(name: string, buf: Buffer) {
  const { error } = await db().storage.from(BUCKET).upload(name, buf, {
    contentType: `image/${name.endsWith(".jpg") ? "jpeg" : name.split(".").pop()}`,
    cacheControl: "31536000",
    upsert: false,
  });
  if (error) throw error;
}

async function deleteUploads(urls: (string | undefined)[]) {
  const names = urls
    .map((u) => u?.match(/^\/uploads\/([0-9a-f]{16}\.(?:webp|jpg|png))$/)?.[1])
    .filter((n): n is string => !!n);
  if (names.length) await db().storage.from(BUCKET).remove(names); // best effort
}

/** Photos keep stable `/uploads/<id>.webp` paths in the database; this sends the browser to the Storage CDN. */
async function serveImage(name: string): Promise<Response> {
  const { data } = db().storage.from(BUCKET).getPublicUrl(name);
  return new Response(null, {
    status: 302,
    headers: { location: data.publicUrl, "cache-control": "public, max-age=31536000, immutable" },
  });
}

export const supabaseStore = {
  backend: "supabase" as "file" | "supabase",
  listOrders,
  findOrder,
  addOrder,
  setStatus,
  listSubscribers,
  addSubscriber,
  listProducts,
  listCategories,
  saveProduct,
  removeProduct,
  addCategory,
  setCategoryImage,
  removeCategory,
  saveImage,
  deleteUploads,
  serveImage,
};
