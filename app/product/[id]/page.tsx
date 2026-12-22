import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Gallery from "@/components/Gallery";
import ProductActions from "@/components/ProductActions";
import ProductCard from "@/components/ProductCard";
import { getProduct, getProducts } from "@/lib/catalog";
import { allSoldOut, money, priceOf } from "@/lib/products";
import { SITE } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProduct((await params).id);
  if (!p) return { title: "Product not found" };
  return {
    title: p.name,
    description: p.description,
    alternates: { canonical: `/product/${p.id}` },
    openGraph: { title: p.name, description: p.description, ...(p.images[0] && { images: [p.images[0]] }) },
  };
}

export default async function Page({ params }: Props) {
  const p = await getProduct((await params).id);
  if (!p) notFound();
  const products = await getProducts();

  const ld = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description,
    category: p.category,
    ...(p.images.length && { image: p.images.map((i) => SITE.url + i) }),
    brand: { "@type": "Brand", name: SITE.name },
    offers: {
      "@type": "Offer",
      priceCurrency: "PKR",
      price: priceOf(p),
      availability: allSoldOut(p) ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
      url: `${SITE.url}/product/${p.id}`,
    },
  };
  const related = products
    .filter((x) => x.id !== p.id)
    .sort((a, b) => Number(b.category === p.category) - Number(a.category === p.category))
    .slice(0, 4);

  return (
    <div className="wrap py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="Breadcrumb" className="mb-6 text-sm opacity-80">
        <Link href="/shop" className="underline">
          Shop
        </Link>{" "}
        /{" "}
        <Link href={"/shop?category=" + encodeURIComponent(p.category)} className="underline">
          {p.category}
        </Link>
      </nav>
      <div className="grid gap-10 md:grid-cols-2">
        <Gallery p={p} />
        <div>
          <h1 className="font-display text-4xl">{p.name}</h1>
          <p className="my-3 text-xl">
            {money(priceOf(p))}
            {p.sale && <s className="ml-3 text-base opacity-70">{money(p.price)}</s>}
          </p>
          <p className="leading-relaxed">{p.description}</p>
          <ProductActions p={p} />
          <h2 className="mb-2 mt-8 font-display text-xl">Details</h2>
          <ul className="list-disc space-y-1 pl-6">
            {p.details.map((d) => (
              <li key={d}>{d}</li>
            ))}
          </ul>
        </div>
      </div>
      <h2 className="mb-5 mt-14 font-display text-2xl">You may also like</h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {related.map((x) => (
          <ProductCard key={x.id} p={x} />
        ))}
      </div>
    </div>
  );
}
