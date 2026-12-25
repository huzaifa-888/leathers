import { cache } from "react";
import { findIn } from "./products";
import { listCategories, listProducts } from "./store";

// Keeps the catalogue in memory for a short time so most page views don't wait for the database.
// An edit made in /admin can take up to TTL to show in the shop. Orders and admin always read fresh data.
const TTL = 30_000;

function remember<T>(load: () => Promise<T>) {
  let hit: { at: number; data: T } | undefined;
  return async () => {
    if (!hit || Date.now() - hit.at > TTL) hit = { at: Date.now(), data: await load() };
    return hit.data;
  };
}

// cache() also de-duplicates the calls made while rendering one page.
export const getProducts = cache(remember(listProducts));
export const getCategories = cache(remember(listCategories));
export const getProduct = async (id: string) => findIn(await getProducts(), id);
