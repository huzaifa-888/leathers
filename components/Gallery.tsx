"use client";
import Image from "next/image";
import { useState } from "react";
import type { Product } from "@/lib/products";
import { Visual } from "./ProductCard";

export default function Gallery({ p }: { p: Product }) {
  const [n, setN] = useState(0);
  const imgs = p.images;
  return (
    <div className="group">
      <Visual p={p} priority src={imgs[n]} />
      {imgs.length > 1 && (
        <div className="mt-3 grid grid-cols-5 gap-2">
          {imgs.map((src, i) => (
            <button
              key={src}
              type="button"
              aria-label={`Show photo ${i + 1}`}
              aria-pressed={i === n}
              onClick={() => setN(i)}
              className={`relative aspect-square overflow-hidden border ${i === n ? "border-hide" : "border-transparent opacity-70"}`}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="80px"
                unoptimized={src.startsWith("/uploads/")}
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
