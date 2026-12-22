import type { MetadataRoute } from "next";
import { getProducts } from "@/lib/catalog";
import { SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await getProducts();
  const pages = [
    "",
    "/shop",
    "/about",
    "/contact",
    "/faq",
    "/shipping-returns",
    "/size-guide",
    "/privacy",
    "/terms",
  ];
  return [
    ...pages.map((p) => ({ url: SITE.url + p, lastModified: new Date() })),
    ...products.map((p) => ({ url: `${SITE.url}/product/${p.id}`, lastModified: new Date() })),
  ];
}
