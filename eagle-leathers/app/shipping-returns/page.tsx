import type { Metadata } from "next";
import Link from "next/link";
import Prose from "@/components/Prose";
import { money } from "@/lib/products";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Shipping & returns" };

export default function Page() {
  const { fee, freeOver, days } = SITE.shipping;
  return (
    <Prose title="Shipping & returns">
      <h2>Delivery</h2>
      <ul>
        <li>We deliver across Pakistan.</li>
        <li>Delivery time: {days} after your order is confirmed.</li>
        <li>
          {fee
            ? `Delivery charge: ${money(fee)} per order. Free delivery on orders above ${money(freeOver)}.`
            : "Delivery is free."}
        </li>
      </ul>
      <h2>Payment</h2>
      <p>
        Cash on Delivery only. Please keep the exact amount ready for the rider. We confirm every order by
        phone or WhatsApp before dispatch.
      </p>
      <h2>Returns &amp; exchanges</h2>
      <ul>
        <li>You can request a return or exchange within {SITE.returns.days} days of delivery.</li>
        <li>Items must be unused, in original condition and packaging.</li>
        <li>If we sent the wrong item or it arrived damaged, we will replace it at no cost to you.</li>
        <li>Items marked on sale may be exchanged but are not refundable unless faulty.</li>
      </ul>
      <h2>How to request a return</h2>
      <p>
        Contact us through the <Link href="/contact">contact page</Link> with your order number. We will tell
        you the next steps.
      </p>
    </Prose>
  );
}
