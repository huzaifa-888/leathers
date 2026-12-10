// Simple file storage for a single-server shop (VPS / Railway / Render with a persistent disk).
// All writes are queued and atomic. To move to Postgres later, only this file needs to change.
import { promises as fs } from "fs";
import path from "path";
import type { Category, Product } from "./products";
import { SEED_CATEGORIES, SEED_PRODUCTS } from "./seed";
import type { Order, OrderStatus, Subscriber } from "./store-types";

const DIR = path.resolve(/* turbopackIgnore: true */ process.env.DATA_DIR ?? "data");
const fp = (name: string) => path.join(/* turbopackIgnore: true */ DIR, name);
export const UPLOAD_DIR = path.join(/* turbopackIgnore: true */ DIR, "uploads");

export { STATUSES } from "./store-types";
export type { Order, OrderStatus, Subscriber } from "./store-types";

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
export const listOrders = () => read<Order>("orders.json");
export const findOrder = async (id: string) => (await listOrders()).find((o) => o.id === id);

export const addOrder = (order: Order) =>
  locked(async () => {
    const all = await read<Order>("orders.json");
    all.push(order);
    await write("orders.json", all);
  });

export const setStatus = (id: string, status: OrderStatus) =>
  locked(async () => {
    const all = await read<Order>("orders.json");
    const o = all.find((x) => x.id === id);
    if (!o) return false;
    o.status = status;
    await write("orders.json", all);
    return true;
  });

/* ---------- subscribers ---------- */
export const listSubscribers = () => read<Subscriber>("subscribers.json");

export const addSubscriber = (email: string) =>
  locked(async () => {
    const all = await read<Subscriber>("subscribers.json");
    if (all.some((s) => s.email === email)) return;
    all.push({ email, date: new Date().toISOString() });
    await write("subscribers.json", all);
  });

/* ---------- catalogue (starts from lib/seed.ts until the first admin change) ---------- */
export const listProducts = () => read<Product>("products.json", SEED_PRODUCTS);
export const listCategories = () => read<Category>("categories.json", SEED_CATEGORIES);

export const saveProduct = (p: Product) =>
  locked(async () => {
    const all = await listProducts();
    const i = all.findIndex((x) => x.id === p.id);
    if (i < 0) all.push(p);
    else all[i] = p;
    await write("products.json", all);
  });

export const removeProduct = (id: string) =>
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

export const addCategory = (name: string, image?: string) =>
  locked(async () => {
    const all = await listCategories();
    if (all.some((c) => c.name.toLowerCase() === name.toLowerCase())) return false;
    all.push({ name, ...(image && { image }) });
    await write("categories.json", all);
    return true;
  });

/** Returns the previous image path (so the caller can delete an old upload) or null if the category doesn't exist. */
export const setCategoryImage = (name: string, image?: string) =>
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

export const removeCategory = (name: string) =>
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
export async function deleteUploads(urls: (string | undefined)[]) {
  for (const u of urls) {
    const m = u?.match(/^\/uploads\/([0-9a-f]{16}\.webp)$/);
    if (m) await fs.unlink(path.join(UPLOAD_DIR, m[1])).catch(() => undefined);
  }
}
