import type { Metadata } from "next";
import Link from "next/link";
import Prose from "@/components/Prose";
import { money } from "@/lib/products";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "FAQ" };

const qa: [string, React.ReactNode][] = [
  [
    "How do I pay?",
    "Cash on Delivery. You pay the rider in cash when your order arrives. No advance payment is needed.",
  ],
  [
    "Do you confirm orders?",
    "Yes. We call or WhatsApp the number you give at checkout to confirm your order before dispatch, so please enter a number that is reachable.",
  ],
  ["How long does delivery take?", `Usually ${SITE.shipping.days} after confirmation.`],
  [
    "What are the delivery charges?",
    SITE.shipping.fee
      ? `${money(SITE.shipping.fee)} per order. Orders above ${money(SITE.shipping.freeOver)} ship free.`
      : "Delivery is free.",
  ],
  [
    "Can I return or exchange?",
    <>
      Yes, within {SITE.returns.days} days of delivery if the item is unused. See{" "}
      <Link href="/shipping-returns">Shipping &amp; returns</Link>.
    </>,
  ],
  [
    "How do I choose my size?",
    <>
      Use our <Link href="/size-guide">size guide</Link>. If you are between sizes, we suggest the larger one.
    </>,
  ],
  [
    "How do I track my order?",
    <>
      Use <Link href="/track">Track order</Link> with your order number and phone number.
    </>,
  ],
  [
    "How do I care for leather?",
    "Keep it dry, away from direct heat, and wipe with a soft cloth. Condition it with a leather conditioner a few times a year.",
  ],
];

export default function Page() {
  return (
    <Prose title="Frequently asked questions">
      <div className="divide-y divide-hide/20 border-y border-hide/20">
        {qa.map(([q, a]) => (
          <details key={q} className="group py-4">
            <summary className="cursor-pointer font-medium">{q}</summary>
            <p>{a}</p>
          </details>
        ))}
      </div>
    </Prose>
  );
}
