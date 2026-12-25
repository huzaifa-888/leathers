"use client";
import { motion } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";

export default function Hero() {
  const lines = SITE.tagline.split(". ").map((l, i, a) => (i < a.length - 1 ? l + "." : l));
  return (
    <section className="bg-ink p-4 text-cream">
      <div className="stitch grid min-h-[60vh] items-center gap-8 overflow-hidden bg-gradient-to-br from-hide to-ink px-6 py-12 md:grid-cols-5 md:px-16">
        <div className="md:col-span-3">
          <h1 className="font-display text-2xl sm:text-4xl xl:text-5xl">
            {lines.map((l, i) => (
              <span key={l} className="block overflow-hidden pb-2">
                <motion.span
                  className="block"
                  initial={{ y: "100%" }}
                  animate={{ y: 0 }}
                  transition={{ delay: 0.1 + i * 0.15, duration: 0.6 }}
                >
                  {l}
                </motion.span>
              </span>
            ))}
          </h1>
          <p className="my-5 max-w-md text-sm opacity-90 sm:text-base">
            Jackets, bags and everyday leather goods, made with care for material, stitching and durability.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/shop" className="btn btn-gold">
              Shop now
            </Link>
            <Link href="#categories" className="btn btn-outline border-gold">
              Explore collection
            </Link>
          </div>
        </div>
        <div className="md:col-span-2">
          <Image
            src="/logo-light.png"
            alt={SITE.name}
            width={940}
            height={485}
            priority
            className="mx-auto w-full max-w-md drop-shadow-[0_0_35px_rgba(200,164,93,.35)]"
          />
        </div>
      </div>
    </section>
  );
}
