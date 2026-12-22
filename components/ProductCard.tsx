import Image from "next/image";
import Link from "next/link";
import { type Product, allSoldOut, money, priceOf } from "@/lib/products";

export function Visual({ p, priority = false, src }: { p: Product; priority?: boolean; src?: string }) {
  const image = src ?? p.images[0];
  const sold = allSoldOut(p);
  return (
    <div className="relative aspect-[4/5] overflow-hidden bg-gradient-to-b from-[#EFE6D6] to-[#DCCBAE]">
      {image ? (
        <Image
          src={image}
          alt={p.name}
          fill
          priority={priority}
          unoptimized={image.startsWith("/uploads/")}
          sizes="(min-width:1024px) 25vw, (min-width:768px) 33vw, 50vw"
          className={`object-cover transition-transform duration-700 group-hover:scale-105 ${sold ? "opacity-60" : ""}`}
        />
      ) : (
        <div className="stitch flex h-full w-full items-center justify-center bg-gradient-to-br from-tan via-hide to-ink p-6 text-center font-display text-lg text-cream sm:text-2xl">
          {p.name}
        </div>
      )}
      {sold ? (
        <span className="absolute left-2 top-2 bg-ink px-2 py-1 text-xs font-medium text-cream">
          SOLD OUT
        </span>
      ) : (
        p.sale && (
          <span className="absolute left-2 top-2 bg-gold px-2 py-1 text-xs font-medium text-ink">SALE</span>
        )
      )}
    </div>
  );
}

export default function ProductCard({ p }: { p: Product }) {
  const sold = allSoldOut(p);
  return (
    <Link href={`/product/${p.id}`} className="group block">
      <Visual p={p} />
      <h3 className="mt-3 font-display">{p.name}</h3>
      <p>
        {sold ? (
          <span className="opacity-70">Sold out</span>
        ) : (
          <>
            {money(priceOf(p))}
            {p.sale && <s className="ml-2 opacity-70">{money(p.price)}</s>}
          </>
        )}
      </p>
      <span className="text-sm underline">{sold ? "View details" : "Choose options"}</span>
    </Link>
  );
}
