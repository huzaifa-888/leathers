"use client";
import { MotionConfig } from "framer-motion";
import type { Product } from "@/lib/products";
import { CartProvider } from "./Cart";
import { CatalogProvider } from "./Catalog";

export default function Providers({
  products,
  children,
}: {
  products: Product[];
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <CatalogProvider products={products}>
        <CartProvider>{children}</CartProvider>
      </CatalogProvider>
    </MotionConfig>
  );
}
