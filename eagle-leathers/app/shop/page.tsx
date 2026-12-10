import type { Metadata } from "next";
import Shop from "@/components/Shop";
import { getCategories, getProducts } from "@/lib/catalog";

export const metadata: Metadata = {
  title: "Shop",
  description: "Browse leather jackets, wallets, handbags, belts and accessories.",
};

export default async function Page({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const [products, categories, sp] = await Promise.all([getProducts(), getCategories(), searchParams]);
  return <Shop initial={sp.category ?? ""} products={products} categories={categories} />;
}
