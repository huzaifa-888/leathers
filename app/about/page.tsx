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
      <h2>Questions?</h2>
      <p>
        We're happy to help with sizing, colours or your order. See our{" "}
        <Link href="/contact">contact page</Link> or the <Link href="/faq">FAQ</Link>.
      </p>
    </Prose>
  );
}
