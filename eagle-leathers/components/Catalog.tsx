"use client";
import { createContext, useContext } from "react";
import type { Product } from "@/lib/products";

const Ctx = createContext<Product[]>([]);

/** Gives client components (cart, checkout) the live product list loaded on the server. */
export const CatalogProvider = ({
  products,
  children,
}: {
  products: Product[];
  children: React.ReactNode;
}) => <Ctx.Provider value={products}>{children}</Ctx.Provider>;
export const useCatalog = () => useContext(Ctx);
