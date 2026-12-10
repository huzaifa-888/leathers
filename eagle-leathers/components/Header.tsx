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
      <p className="bg-ink py-2 text-center text-sm text-gold">
        Cash on Delivery on every order
        {SITE.shipping.freeOver > 0 && ` · Free delivery over ${money(SITE.shipping.freeOver)}`}
      </p>
      <header className="wrap sticky top-0 z-20 flex flex-wrap items-center gap-3 border-b border-hide/15 bg-cream/95 py-3 backdrop-blur">
        <button
          type="button"
          className="grid h-11 w-11 place-items-center lg:hidden"
          aria-label="Menu"
          aria-expanded={open}
          aria-controls="main-nav"
          onClick={() => setOpen(!open)}
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
        <Link href="/" className="flex items-center gap-2 font-display text-base sm:text-xl">
          <Image src="/logo.png" alt="" width={940} height={485} priority className="h-7 w-auto sm:h-10" />
          {SITE.name}
        </Link>
        <nav
          id="main-nav"
          aria-label="Main"
          className={`${open ? "flex" : "hidden"} order-last w-full flex-col gap-4 py-3 lg:order-none lg:ml-8 lg:flex lg:w-auto lg:flex-row lg:py-0`}
        >
          {links.map(([t, l]) => (
            <Link key={t} href={l} onClick={() => setOpen(false)} className="hover:text-tan">
              {t}
            </Link>
          ))}
        </nav>
        <Link
          href="/shop#search"
          aria-label="Search products"
          className="ml-auto grid h-11 w-11 place-items-center"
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
      </header>
    </>
  );
}
