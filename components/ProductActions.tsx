"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Product, allSoldOut, money, sizeSoldOut } from "@/lib/products";
import { SITE } from "@/lib/site";
import { useCart } from "./Cart";

function Picker({
  label,
  list,
  value,
  set,
  soldOut = [],
}: {
  label: string;
  list: string[];
  value: string;
  set: (s: string) => void;
  soldOut?: string[];
}) {
  return (
    <fieldset className="my-5">
      <legend className="mb-2 font-medium">
        {label}
        {value && <span className="ml-2 font-normal opacity-70">{value}</span>}
      </legend>
      <div className="flex flex-wrap gap-2">
        {list.map((o) => {
          const out = soldOut.includes(o);
          return (
            <button
              key={o}
              type="button"
              disabled={out}
              aria-pressed={value === o}
              title={out ? "Sold out" : undefined}
              onClick={() => set(o)}
              className={`min-h-11 min-w-11 border border-hide px-4 py-2 transition-colors ${
                out
                  ? "cursor-not-allowed line-through opacity-40"
                  : value === o
                    ? "bg-hide text-cream"
                    : "hover:bg-hide/10"
              }`}
            >
              {o}
            </button>
          );
        })}
      </div>
      {soldOut.length > 0 && <p className="mt-1 text-xs opacity-70">Crossed-out sizes are sold out.</p>}
    </fieldset>
  );
}

export default function ProductActions({ p }: { p: Product }) {
  const { add } = useCart();
  const router = useRouter();
  const [size, setSize] = useState("");
  const [color, setColor] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const sold = allSoldOut(p);

  function put(): boolean {
    if (!color || (p.sizes && !size)) {
      const need = [p.sizes && !size && "a size", !color && "a colour"].filter(Boolean).join(" and ");
      setMsg({ ok: false, text: `Please select ${need}.` });
      return false;
    }
    if (size && sizeSoldOut(p, size)) {
      setMsg({ ok: false, text: "That size is sold out." });
      return false;
    }
    add({ id: p.id, color, qty: 1, ...(size && { size }) });
    return true;
  }

  return (
    <div>
      {sold ? (
        <div className="my-5 border border-hide/40 bg-white/50 p-4">
          <p className="font-medium">Sold out</p>
          <p className="text-sm opacity-80">
            This item is currently unavailable.{" "}
            <Link href="/shop" className="underline">
              Browse other products
            </Link>
          </p>
        </div>
      ) : (
        <>
          {p.sizes && (
            <Picker label="Size" list={p.sizes} value={size} set={setSize} soldOut={p.soldOutSizes} />
          )}
          {p.sizes && (
            <Link href="/size-guide" className="-mt-2 mb-4 block text-sm underline">
              Size guide
            </Link>
          )}
          <Picker label="Colour" list={p.colors} value={color} set={setColor} />
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              className="btn"
              onClick={() => put() && setMsg({ ok: true, text: "Added to your cart." })}
            >
              Add to cart
            </button>
            <button
              type="button"
              className="btn btn-outline"
              onClick={() => put() && router.push("/checkout")}
            >
              Buy now
            </button>
          </div>
          <p role="status" className={`mt-3 ${msg?.ok === false ? "text-red-800" : ""}`}>
            {msg?.text}{" "}
            {msg?.ok && (
              <Link href="/cart" className="underline">
                View cart
              </Link>
            )}
          </p>
        </>
      )}
      <ul className="mt-6 space-y-1 border-t border-hide/20 pt-4 text-sm">
        <li>Cash on Delivery, pay when it arrives</li>
        <li>Delivery in {SITE.shipping.days}</li>
        {SITE.shipping.fee > 0 && (
          <li>
            {money(SITE.shipping.fee)} delivery, free over {money(SITE.shipping.freeOver)}
          </li>
        )}
        <li>{SITE.returns.days}-day returns and exchanges</li>
      </ul>
    </div>
  );
}
