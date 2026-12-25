import type { Metadata } from "next";
import Link from "next/link";
import Prose from "@/components/Prose";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "About us",
  description: `About ${SITE.name}: leather goods made to last.`,
};

export default function Page() {
  return (
    <Prose
      title="About us"
      intro={`${SITE.name} makes leather pieces for daily wear, with care for material, stitching and durability.`}
    >
      <h2>What we make</h2>
      <p>
        Leather jackets for men and women, wallets, handbags, belts and small accessories. Every piece is
        designed to be used every day and to look better as it ages.
      </p>
      <h2>What we care about</h2>
      <ul>
        <li>
          <strong>Material:</strong> quality leather chosen for strength and feel.
        </li>
        <li>
          <strong>Stitching:</strong> strong, even seams where the wear happens.
        </li>
        <li>
          <strong>Honest buying:</strong> clear prices, Cash on Delivery and easy exchanges.
        </li>
      </ul>
      <h2>How ordering works</h2>
      <ol className="mt-3 list-decimal space-y-1 pl-6">
        <li>Choose your product, size and colour, then add it to the cart.</li>
        <li>Enter your name, phone number and delivery address.</li>
        <li>
          Your order is delivered in {SITE.shipping.days}. You pay cash when it arrives.
        </li>
      </ol>
      <p>
        If something doesn't fit, you have {SITE.returns.days} days to ask for an exchange or return. See{" "}
        <Link href="/shipping-returns">shipping &amp; returns</Link>.
      </p>
      <h2>Talk to us</h2>
      <p>
        Call or WhatsApp us on{" "}
        <a href={`https://wa.me/${SITE.contact.whatsapp}`} target="_blank" rel="noopener noreferrer">
          {SITE.contact.phone}
        </a>
        .
      </p>
      <h2>Questions?</h2>
      <p>
        We're happy to help with sizing, colours or your order. See our{" "}
        <Link href="/contact">contact page</Link> or the <Link href="/faq">FAQ</Link>.
      </p>
    </Prose>
  );
}
