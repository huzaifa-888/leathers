import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Order placed", robots: { index: false } };

export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const id = (await searchParams).id ?? "";
  const valid = /^EL-[0-9A-F]{8}$/.test(id);
  return (
    <div className="wrap max-w-3xl py-16">
      <h1 className="font-display text-4xl">Thank you, your order is placed</h1>
      {valid && (
        <p className="mt-4 text-lg">
          Order number: <strong>{id}</strong>
        </p>
      )}
      <p className="mt-3 text-sm opacity-80">
        Please note it down. You need it, with your phone number, to track your order.
      </p>
      <h2 className="mb-2 mt-8 font-display text-2xl">What happens next</h2>
      <ol className="list-decimal space-y-1 pl-6">
        <li>We contact you by phone or WhatsApp to confirm your order.</li>
        <li>Your order is packed and dispatched.</li>
        <li>It arrives in {SITE.shipping.days}. Pay the rider in cash.</li>
      </ol>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link href={valid ? `/track?id=${id}` : "/track"} className="btn">
          Track order
        </Link>
        <Link href="/shop" className="btn btn-outline">
          Continue shopping
        </Link>
      </div>
    </div>
  );
}
