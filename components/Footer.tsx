import Image from "next/image";
import Link from "next/link";
import { getCategories } from "@/lib/catalog";
import { SITE } from "@/lib/site";
import Newsletter from "./Newsletter";

const col = "flex flex-col gap-2";
const h = "font-display text-lg text-gold";

export default async function Footer() {
  const c = SITE.contact;
  const categories = await getCategories();
  return (
    <footer className="border-t-4 border-gold bg-ink text-cream">
      <div className="wrap grid gap-5 bg-hide py-10 md:grid-cols-2 md:items-center">
        <h2 className="font-display text-2xl sm:text-3xl">Subscribe to our newsletter</h2>
        <Newsletter />
      </div>
      <div className="wrap grid grid-cols-2 gap-8 py-12 lg:grid-cols-5">
        <div className="col-span-2">
          <Image src="/logo-light.png" alt="" width={940} height={485} className="w-40" />
          <p className="mt-3 font-display text-xl">{SITE.name}</p>
          <p className="mt-1 opacity-80">{SITE.tagline}</p>
        </div>
        <nav aria-label="Categories" className={col}>
          <h3 className={h}>Shop</h3>
          {categories.map((x) => (
            <Link key={x.name} href={"/shop?category=" + encodeURIComponent(x.name)}>
              {x.name}
            </Link>
          ))}
        </nav>
        <nav aria-label="Help" className={col}>
          <h3 className={h}>Help</h3>
          <Link href="/track">Track your order</Link>
          <Link href="/shipping-returns">Shipping &amp; returns</Link>
          <Link href="/size-guide">Size guide</Link>
          <Link href="/faq">FAQ</Link>
          <Link href="/contact">Contact us</Link>
        </nav>
        <div className={col}>
          <h3 className={h}>Company</h3>
          <Link href="/about">About us</Link>
          <Link href="/privacy">Privacy policy</Link>
          <Link href="/terms">Terms of service</Link>
          {c.phone && <a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a>}
          {c.email && <a href={`mailto:${c.email}`}>{c.email}</a>}
          {(
            [
              ["Instagram", c.instagram],
              ["Facebook", c.facebook],
              ["TikTok", c.tiktok],
              ["YouTube", c.youtube],
              ["WhatsApp", c.whatsapp && `https://wa.me/${c.whatsapp}`],
            ] as const
          ).map(
            ([label, href]) =>
              href && (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer">
                  {label}
                </a>
              ),
          )}
        </div>
      </div>
      <p className="wrap border-t border-cream/15 py-4 text-center text-sm opacity-80">
        © {new Date().getFullYear()} {SITE.name}. All rights reserved.
      </p>
    </footer>
  );
}
