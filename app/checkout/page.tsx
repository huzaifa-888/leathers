"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/components/Cart";
import { useCatalog } from "@/components/Catalog";
import { findIn, money, priceOf, unavailable } from "@/lib/products";

const fields = [
  ["name", "Full name", "name", "text", true],
  ["phone", "Mobile number (we call to confirm your order)", "tel", "tel", true],
  ["email", "Email (optional)", "email", "email", false],
  ["address", "Complete shipping address", "street-address", "text", true],
  ["city", "City", "address-level2", "text", true],
  ["postal", "Postal code (optional)", "postal-code", "text", false],
] as const;

export default function Checkout() {
  const { items, ready, clear, subtotal, shipping, total } = useCart();
  const products = useCatalog();
  const blocked = items.some((i) => {
    const p = findIn(products, i.id);
    return !!p && unavailable(p, i.size);
  });
  const router = useRouter();
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setBusy(true);
    setErr("");
    try {
      const customer = Object.fromEntries(
        [...fields.map(([k]) => k), "notes"].map((k) => [k, String(data.get(k) ?? "")]),
      );
      const r = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ customer, items, website: data.get("website") }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error);
      setSent(true);
      clear();
      router.push(`/order-confirmed?id=${encodeURIComponent(d.id)}`);
    } catch (x) {
      setErr(
        x instanceof Error && x.message
          ? x.message
          : "Order not placed. Please check your details and try again.",
      );
      setBusy(false);
    }
  }

  if (sent)
    return (
      <p className="wrap py-16" role="status">
        Placing your order…
      </p>
    );
  if (!ready) return <p className="wrap py-16">Loading…</p>;
  if (!items.length)
    return (
      <div className="wrap py-16">
        <h1 className="font-display text-4xl">Your cart is empty</h1>
        <Link href="/shop" className="btn mt-6">
          Continue shopping
        </Link>
      </div>
    );

  return (
    <div className="wrap grid gap-10 py-10 md:grid-cols-2">
      <section>
        <h1 className="mb-4 font-display text-3xl">Order summary</h1>
        {items.map((i) => {
          const p = findIn(products, i.id);
          if (!p) return null;
          return (
            <div key={`${i.id}-${i.size}-${i.color}`} className="flex gap-3 border-b border-hide/20 py-3">
              <span className="mr-auto">
                {p.name} × {i.qty}
                <span className="block text-sm opacity-80">
                  {[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(" · ")}
                </span>
              </span>
              <span>{money(priceOf(p) * i.qty)}</span>
            </div>
          );
        })}
        <dl className="mt-4 space-y-1">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{money(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{shipping ? money(shipping) : "Free"}</dd>
          </div>
          <div className="flex justify-between text-xl font-medium">
            <dt>Total to pay</dt>
            <dd>{money(total)}</dd>
          </div>
        </dl>
        <p className="mt-3 text-sm">
          <Link href="/cart" className="underline">
            Edit cart
          </Link>
        </p>
      </section>
      <form onSubmit={submit} className="space-y-3">
        <h2 className="font-display text-3xl">Delivery details</h2>
        {fields.map(([k, label, auto, type, req]) => (
          <label key={k} className="block">
            {label}
            <input
              name={k}
              type={type}
              required={req}
              autoComplete={auto}
              inputMode={k === "postal" ? "numeric" : k === "phone" ? "tel" : undefined}
              maxLength={k === "address" ? 250 : 80}
              className="field"
            />
          </label>
        ))}
        <label className="block">
          Order notes (optional)
          <textarea name="notes" rows={2} maxLength={300} className="field" />
        </label>
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        <p className="border border-gold/60 bg-white/50 p-3 text-sm">
          <strong>Cash on Delivery.</strong> Pay the rider when your order arrives. We may call or WhatsApp
          you to confirm before dispatch.
        </p>
        <label className="flex items-start gap-2 text-sm">
          <input type="checkbox" required className="mt-1 h-4 w-4" />
          <span>
            I agree to the{" "}
            <Link href="/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        <button className="btn w-full" disabled={busy || blocked}>
          {busy ? "Placing order…" : `Place order · ${money(total)}`}
        </button>
        <p role="alert" className="text-red-800">
          {blocked ? "An item in your cart is sold out. Please remove it from your cart first." : err}
        </p>
      </form>
    </div>
  );
}
