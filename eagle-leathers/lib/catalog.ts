import { cache } from "react";
import { findIn } from "./products";
import { listCategories, listProducts } from "./store";

// Per-request cached readers for server components.
export const getProducts = cache(listProducts);
export const getCategories = cache(listCategories);
export const getProduct = async (id: string) => findIn(await getProducts(), id);
