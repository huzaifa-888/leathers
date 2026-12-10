import type { Metadata } from "next";
import Link from "next/link";
import Prose from "@/components/Prose";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Terms of service" };

export default function Page() {
  return (
    <Prose
      title="Terms of service"
      intro={`By placing an order on this website you agree to the following terms with ${SITE.name}.`}
    >
      <h2>Orders</h2>
      <p>
        An order is accepted only after we confirm it by phone or WhatsApp. We may cancel orders we cannot
        confirm, orders with incorrect details, or orders affected by a pricing or stock error.
      </p>
      <h2>Prices and payment</h2>
      <p>
        All prices are in Pakistani Rupees (PKR). Payment is Cash on Delivery. The total shown at checkout is
        the amount you pay on delivery.
      </p>
      <h2>Delivery</h2>
      <p>
        Delivery times are estimates and may be affected by courier delays. See{" "}
        <Link href="/shipping-returns">Shipping &amp; returns</Link>.
      </p>
      <h2>Returns</h2>
      <p>
        Returns and exchanges follow our <Link href="/shipping-returns">returns policy</Link>.
      </p>
      <h2>Product colours</h2>
      <p>
        Natural leather varies slightly in grain and shade, and screens show colours differently. Small
        differences are normal.
      </p>
      <h2>Use of the website</h2>
      <p>
        Do not misuse the website, place false orders or attempt to disrupt it. Content on this site belongs
        to {SITE.name}.
      </p>
      <h2>Governing law</h2>
      <p>These terms are governed by the laws of Pakistan.</p>
    </Prose>
  );
}
