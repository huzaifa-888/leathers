// Local-file storage: used for `npm run dev` when Supabase is not configured, or on a single VPS with a persistent disk.
// All writes are queued and atomic. In production prefer Supabase (see store-supabase.ts).
import { promises as fs } from "fs";
import path from "path";
import type { Category, Product } from "./products";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "./seed";
import type { Order, OrderStatus, Subscriber } from "./store-types";

const DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR ?? "data");
const fp = (name: string) => path.join(/* turbopackIgnore: true */ DIR, name);
const UPLOAD_DIR = path.join(/* turbopackIgnore: true */ DIR, "uploads");

let queue: Promise<unknown> = Promise.resolve();
function locked<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

async function read<T>(name: string, seed: T[] = []): Promise<T[]> {
  try {
    return JSON.parse(await fs.readFile(fp(name), "utf8"));
  } catch (e) {
    if ((e as NodeJS.ErrnoException).code === "ENOENT") return structuredClone(seed);
    throw e;
  }
}

async function write(name: string, data: unknown) {
  await fs.mkdir(DIR, { recursive: true, mode: 0o700 });
  const file = fp(name);
  const tmp = `${file}.${process.pid}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 1), { mode: 0o600 });
  await fs.rename(tmp, file);
}

/* ---------- orders ---------- */
const listOrders = () => read<Order>("orders.json");
const findOrder = async (id: string) => (await listOrders()).find((o) => o.id === id);

const addOrder = (order: Order) =>
  locked(async () => {
    const all = await read<Order>("orders.json");
    all.push(order);
    await write("orders.json", all);
  });

const setStatus = (id: string, status: OrderStatus) =>
  locked(async () => {
    const all = await read<Order>("orders.json");
    const o = all.find((x) => x.id === id);
    if (!o) return false;
    o.status = status;
    await write("orders.json", all);
    return true;
  });

/* ---------- subscribers ---------- */
const listSubscribers = () => read<Subscriber>("subscribers.json");

const addSubscriber = (email: string) =>
  locked(async () => {
    const all = await read<Subscriber>("subscribers.json");
    if (all.some((s) => s.email === email)) return;
    all.push({ email, date: new Date().toISOString() });
    await write("subscribers.json", all);
  });

/* ---------- catalogue (starts from lib/seed.ts until the first admin change) ---------- */
const listProducts = () => read<Product>("products.json", SEED_PRODUCTS);
const listCategories = () => read<Category>("categories.json", SEED_CATEGORIES);

const saveProduct = (p: Product) =>
  locked(async () => {
    const all = await listProducts();
    const i = all.findIndex((x) => x.id === p.id);
    if (i < 0) all.push(p);
    else all[i] = p;
    await write("products.json", all);
  });

const removeProduct = (id: string) =>
  locked(async () => {
    const all = await listProducts();
    const gone = all.find((x) => x.id === id);
    if (gone)
      await write(
        "products.json",
        all.filter((x) => x.id !== id),
      );
    return gone;
  });

const addCategory = (name: string, image?: string) =>
  locked(async () => {
    const all = await listCategories();
    if (all.some((c) => c.name.toLowerCase() === name.toLowerCase())) return false;
    all.push({ name, ...(image && { image }) });
    await write("categories.json", all);
    return true;
  });

/** Returns the previous image path (so the caller can delete an old upload) or null if the category doesn't exist. */
const setCategoryImage = (name: string, image?: string) =>
  locked(async () => {
    const all = await listCategories();
    const c = all.find((x) => x.name === name);
    if (!c) return null;
    const prev = c.image ?? "";
    if (image) c.image = image;
    else delete c.image;
    await write("categories.json", all);
    return prev;
  });

const removeCategory = (name: string) =>
  locked(async () => {
    const all = await listCategories();
    const c = all.find((x) => x.name === name);
    if (!c) return { status: "missing" as const };
    if ((await listProducts()).some((p) => p.category === name)) return { status: "used" as const };
    // make sure the seeded list is persisted after the first edit
    await write(
      "categories.json",
      all.filter((x) => x.name !== name),
    );
    return { status: "ok" as const, image: c.image };
  });

/** Deletes admin-uploaded files (ignores built-in assets and anything that isn't an upload path). */
async function deleteUploads(urls: (string | undefined)[]) {
  for (const u of urls) {
    const m = u?.match(/^\/uploads\/([0-9a-f]{16}\.(?:webp|jpg|png))$/);
    if (m) await fs.unlink(path.join(UPLOAD_DIR, m[1])).catch(() => undefined);
  }
}

/* ---------- images ---------- */
async function saveImage(name: string, buf: Buffer) {
  await fs.mkdir(UPLOAD_DIR, { recursive: true, mode: 0o700 });
  await fs.writeFile(path.join(UPLOAD_DIR, name), buf, { mode: 0o600 });
}

async function serveImage(name: string): Promise<Response> {
  try {
    const buf = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(buf), {
      headers: { "content-type": `image/${name.endsWith(".jpg") ? "jpeg" : name.split(".").pop()}`, "cache-control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

export const fileStore = {
  backend: "file" as "file" | "supabase",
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
