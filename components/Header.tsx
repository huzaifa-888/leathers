"use client";
import { motion } from "framer-motion";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { money } from "@/lib/products";
import { SITE } from "@/lib/site";
import { useCart } from "./Cart";

const q = (c: string) => "/shop?category=" + encodeURIComponent(c);
const links = [
  ["Home", "/"],
  ["Shop", "/shop"],
  ["Men", q("Men's Jackets")],
  ["Women", q("Women's Jackets")],
  ["Accessories", q("Accessories")],
  ["Track order", "/track"],
];

export default function Header() {
  const [open, setOpen] = useState(false);
  const { count } = useCart();
  return (
    <>
      <p className="bg-ink px-2 py-2 text-center text-xs text-gold sm:text-sm">
        Cash on Delivery on every order
        {SITE.shipping.freeOver > 0 && ` · Free delivery over ${money(SITE.shipping.freeOver)}`}
      </p>
      <header className="sticky top-0 z-20 border-b border-hide/15 bg-cream/95 backdrop-blur">
        {/* Main row: never wraps, so the cart icon always stays on the same line */}
        <div className="flex w-full flex-nowrap items-center px-2 py-2 sm:px-4 lg:px-[max(1rem,calc((100%-80rem)/2))]">
          <button
            type="button"
            className="grid h-11 w-11 shrink-0 place-items-center lg:hidden"
            aria-label="Menu"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>

          {/* min-w-0 lets this block shrink; the name gets cut with "…" instead of pushing the icons down */}
          <Link
            href="/"
            className="flex min-w-0 flex-1 items-center gap-2 font-display text-sm sm:text-xl lg:flex-none"
          >
            <Image
              src="/logo.png"
              alt=""
              width={940}
              height={485}
              priority
              className="h-6 w-auto shrink-0 sm:h-10"
            />
            <span className="truncate">{SITE.name}</span>
          </Link>

          {/* Desktop navigation */}
          <nav aria-label="Main" className="ml-8 hidden flex-1 gap-6 lg:flex">
            {links.map(([t, l]) => (
              <Link key={t} href={l} className="hover:text-tan">
                {t}
              </Link>
            ))}
          </nav>

          <div className="flex shrink-0 items-center">
            <Link
              href="/shop#search"
              aria-label="Search products"
              className="grid h-11 w-11 place-items-center"
            >
              <Search size={20} />
            </Link>
            <Link
              href="/cart"
              aria-label={`Cart, ${count} items`}
              className="relative grid h-11 w-11 place-items-center"
            >
              <ShoppingBag size={20} />
              {count > 0 && (
                <motion.span
                  key={count}
                  initial={{ scale: 1.5 }}
                  animate={{ scale: 1 }}
                  className="absolute right-0 top-0 grid h-5 min-w-5 place-items-center rounded-full bg-hide px-1 text-xs text-cream"
                >
                  {count}
                </motion.span>
              )}
            </Link>
          </div>
        </div>

        {/* Mobile menu: opens below the row */}
        {open && (
          <nav
            id="mobile-nav"
            aria-label="Mobile"
            className="flex flex-col gap-1 border-t border-hide/15 px-4 pb-3 pt-2 lg:hidden"
          >
            {links.map(([t, l]) => (
              <Link
                key={t}
                href={l}
                onClick={() => setOpen(false)}
                className="flex min-h-11 items-center hover:text-tan"
              >
                {t}
              </Link>
            ))}
          </nav>
        )}
      </header>
    </>
  );
}
