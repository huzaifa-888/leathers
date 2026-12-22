"use client";
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { type Product, findIn, priceOf, shippingFor } from "@/lib/products";
import { useCatalog } from "./Catalog";

export type Item = { id: string; size?: string; color: string; qty: number };
type Ctx = {
  items: Item[];
  ready: boolean;
  count: number;
  subtotal: number;
  shipping: number;
  total: number;
  add: (i: Item) => void;
  setQty: (n: number, q: number) => void;
  clear: () => void;
};

const MAX_QTY = 10;
const CartContext = createContext<Ctx | null>(null);

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

/** Accepts only items that still match a real product, colour and size. Anything else is dropped. */
function sane(raw: unknown, products: Product[]): Item | null {
  const i = raw as Partial<Item> | null;
  const p = typeof i?.id === "string" ? findIn(products, i.id) : undefined;
  if (!p || typeof i?.color !== "string" || !p.colors.includes(i.color)) return null;
  if (typeof i.qty !== "number" || !Number.isInteger(i.qty) || i.qty < 1) return null;
  const size = typeof i.size === "string" && i.size ? i.size : undefined;
  if (p.sizes ? !size || !p.sizes.includes(size) : size) return null;
  return { id: p.id, color: i.color, qty: Math.min(MAX_QTY, i.qty), ...(size && { size }) };
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const products = useCatalog();
  const [items, setItems] = useState<Item[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("cart") || "[]");
      if (Array.isArray(saved))
        setItems(saved.map((x) => sane(x, products)).filter((x): x is Item => x !== null));
    } catch {
      /* corrupted storage: start with an empty cart */
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // If the shop owner removes or edits a product, drop cart lines that no longer match.
  useEffect(() => {
    if (ready) setItems((l) => l.filter((x) => sane(x, products)));
  }, [products, ready]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem("cart", JSON.stringify(items));
    } catch {
      /* storage full or blocked: cart still works for this visit */
    }
  }, [items, ready]);

  const add = useCallback(
    (i: Item) =>
      setItems((l) => {
        const n = l.findIndex((x) => x.id === i.id && x.size === i.size && x.color === i.color);
        return n < 0
          ? [...l, i]
          : l.map((x, k) => (k === n ? { ...x, qty: Math.min(MAX_QTY, x.qty + i.qty) } : x));
      }),
    [],
  );
  const setQty = useCallback(
    (n: number, q: number) =>
      setItems((l) =>
        q < 1
          ? l.filter((_, k) => k !== n)
          : l.map((x, k) => (k === n ? { ...x, qty: Math.min(MAX_QTY, q) } : x)),
      ),
    [],
  );
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(() => {
    const subtotal = items.reduce((a, i) => {
      const p = findIn(products, i.id);
      return a + (p ? priceOf(p) * i.qty : 0);
    }, 0);
    const shipping = shippingFor(subtotal);
    return {
      items,
      ready,
      count: items.reduce((a, i) => a + i.qty, 0),
      subtotal,
      shipping,
      total: subtotal + shipping,
      add,
      setQty,
      clear,
    };
  }, [items, ready, products, add, setQty, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
