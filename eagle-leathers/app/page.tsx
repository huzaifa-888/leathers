import { Banknote, RotateCcw, ShieldCheck, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import Hero from "@/components/Hero";
import { Reveal } from "@/components/Motion";
import ProductCard from "@/components/ProductCard";
import { getCategories, getProducts } from "@/lib/catalog";
import { type Product, money } from "@/lib/products";
import { SITE } from "@/lib/site";

const Grid = ({ title, list }: { title: string; list: Product[] }) =>
  list.length ? (
    <section className="wrap py-14">
      <Reveal>
        <div className="mb-6 flex items-end justify-between gap-4">
          <h2 className="font-display text-3xl">{title}</h2>
          <Link href="/shop" className="underline">
            View all
          </Link>
        </div>
      </Reveal>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
        {list.map((p, i) => (
          <Reveal key={p.id} delay={i * 0.06}>
            <ProductCard p={p} />
          </Reveal>
        ))}
      </div>
    </section>
  ) : null;

const trust = [
  [Banknote, "Cash on Delivery", "Pay when your order arrives"],
  [
    Truck,
    "Delivery across Pakistan",
    `${SITE.shipping.days}${SITE.shipping.freeOver ? `, free over ${money(SITE.shipping.freeOver)}` : ""}`,
  ],
  [RotateCcw, `${SITE.returns.days}-day returns`, "Easy exchange if it doesn't fit"],
  [ShieldCheck, "Made to last", "Quality leather and strong stitching"],
] as const;

export default async function Home() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);
  const first = categories.find((c) => c.name.toLowerCase().includes("jacket"))?.name ?? categories[0]?.name;
  return (
    <>
      <Hero />
      <section
        aria-label="Why shop with us"
        className="wrap grid grid-cols-2 gap-6 border-b border-hide/15 py-8 lg:grid-cols-4"
      >
        {trust.map(([Icon, t, d]) => (
          <div key={t} className="flex items-start gap-3">
            <Icon className="mt-1 shrink-0 text-tan" size={24} aria-hidden />
            <div>
              <p className="font-medium">{t}</p>
              <p className="text-sm opacity-80">{d}</p>
            </div>
          </div>
        ))}
      </section>
      <section
        id="categories"
        className="wrap grid scroll-mt-20 grid-cols-2 gap-3 py-14 sm:gap-4 md:grid-cols-3"
      >
        {categories.map((c) => (
          <Link
            key={c.name}
            href={"/shop?category=" + encodeURIComponent(c.name)}
            className="group stitch relative flex aspect-[4/3] items-end overflow-hidden bg-hide p-4 font-display text-lg text-cream sm:p-6 sm:text-2xl"
          >
            {c.image && (
              <>
                <Image
                  src={c.image}
                  alt=""
                  fill
                  unoptimized={c.image.startsWith("/uploads/")}
                  sizes="(min-width:768px) 33vw, 50vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-105"
                />
                <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/20 to-transparent" />
              </>
            )}
            <span className="relative">{c.name}</span>
          </Link>
        ))}
      </section>
      <Grid title="Best sellers" list={products.filter((p) => p.best)} />
      <section className="grid md:grid-cols-2">
        <div className="relative min-h-72 bg-hide">
          <Image
            src="/categories/belts.webp"
            alt="Hands fitting a leather belt buckle"
            fill
            sizes="(min-width:768px) 50vw, 100vw"
            className="object-cover"
          />
        </div>
        <div className="p-8 md:p-16">
          <h2 className="mb-4 font-display text-3xl">Our story</h2>
          <p className="leading-relaxed">
            {SITE.name} makes leather pieces for daily wear, with care for material, stitching and durability.
          </p>
          <Link href="/about" className="btn mt-6">
            Read more
          </Link>
        </div>
      </section>
      <Grid title="New arrivals" list={products.filter((p) => p.isNew && !p.best)} />
      <section className="relative isolate overflow-hidden px-4 py-24 text-center text-cream">
        <Image src="/banner-jackets.webp" alt="" fill sizes="100vw" className="-z-10 object-cover" />
        <span className="absolute inset-0 -z-10 bg-ink/65" />
        <h2 className="mb-6 font-display text-4xl">The jacket collection</h2>
        <Link href={first ? "/shop?category=" + encodeURIComponent(first) : "/shop"} className="btn btn-gold">
          Shop collection
        </Link>
      </section>
    </>
  );
}
