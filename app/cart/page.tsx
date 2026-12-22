"use client";
import Link from "next/link";
import { useCart } from "@/components/Cart";
import { useCatalog } from "@/components/Catalog";
import { findIn, money, priceOf, unavailable } from "@/lib/products";
import { SITE } from "@/lib/site";

export default function CartPage() {
  const { items, ready, setQty, subtotal, shipping, total } = useCart();
  const products = useCatalog();
  if (!ready) return <p className="wrap py-16">Loading your cart…</p>;
  if (!items.length)
    return (
      <div className="wrap py-16">
        <h1 className="font-display text-4xl">Your cart is empty</h1>
        <p className="mt-3">Find something you like in the shop.</p>
        <Link href="/shop" className="btn mt-6">
          Continue shopping
        </Link>
      </div>
    );
  const left = SITE.shipping.freeOver - subtotal;
  const blocked = items.some((i) => {
    const p = findIn(products, i.id);
    return !!p && unavailable(p, i.size);
  });
  const qtyBtn = "grid h-11 w-11 place-items-center border border-hide/40";
  return (
    <div className="wrap grid gap-10 py-10 md:grid-cols-3">
      <section className="md:col-span-2">
        <h1 className="mb-4 font-display text-4xl">Your cart</h1>
        {items.map((i, n) => {
          const p = findIn(products, i.id);
          if (!p) return null;
          const out = unavailable(p, i.size);
          return (
            <div
              key={`${i.id}-${i.size}-${i.color}`}
              className="flex flex-wrap items-center gap-3 border-b border-hide/20 py-4"
            >
              <div className="mr-auto">
                <Link href={`/product/${p.id}`} className="font-display text-lg">
                  {p.name}
                </Link>
                <p className="text-sm opacity-80">
                  {[i.size && `Size ${i.size}`, i.color].filter(Boolean).join(" · ")}
                </p>
                {out && (
                  <p className="text-sm font-medium text-red-800">Sold out. Please remove it to continue.</p>
                )}
              </div>
              <button
                type="button"
                className={qtyBtn}
                aria-label={`Decrease quantity of ${p.name}`}
                onClick={() => setQty(n, i.qty - 1)}
              >
                −
              </button>
              <span aria-live="polite" className="w-6 text-center">
                {i.qty}
              </span>
              <button
                type="button"
                className={qtyBtn}
                aria-label={`Increase quantity of ${p.name}`}
                onClick={() => setQty(n, i.qty + 1)}
              >
                +
              </button>
              <span className="w-28 text-right">{money(priceOf(p) * i.qty)}</span>
              <button type="button" className="min-h-11 text-sm underline" onClick={() => setQty(n, 0)}>
                Remove
              </button>
            </div>
          );
        })}
      </section>
      <aside className="h-fit border border-hide/30 bg-white/50 p-5">
        <h2 className="font-display text-2xl">Summary</h2>
        <dl className="mt-4 space-y-2">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{money(subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Delivery</dt>
            <dd>{shipping ? money(shipping) : "Free"}</dd>
          </div>
          <div className="flex justify-between border-t border-hide/20 pt-2 text-lg font-medium">
            <dt>Total</dt>
            <dd>{money(total)}</dd>
          </div>
        </dl>
        {shipping > 0 && left > 0 && (
          <p className="mt-3 text-sm">Add {money(left)} more for free delivery.</p>
        )}
        <p className="mt-3 text-sm opacity-80">Pay in cash when your order arrives.</p>
        {blocked ? (
          <button className="btn mt-5 w-full" disabled>
            Remove sold-out items to checkout
          </button>
        ) : (
          <Link href="/checkout" className="btn mt-5 w-full">
            Checkout
          </Link>
        )}
      </aside>
    </div>
  );
}
