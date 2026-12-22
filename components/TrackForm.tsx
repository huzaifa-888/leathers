"use client";
import { useState } from "react";
import { money } from "@/lib/products";

type Result = {
  id: string;
  date: string;
  status: string;
  total: number;
  items: { name: string; qty: number; size?: string; color: string }[];
};
const steps = ["new", "confirmed", "shipped", "delivered"];
const label: Record<string, string> = {
  new: "Received",
  confirmed: "Confirmed",
  shipped: "Shipped",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export default function TrackForm({ initialId = "" }: { initialId?: string }) {
  const [res, setRes] = useState<Result | null>(null);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const d = new FormData(e.currentTarget);
    setBusy(true);
    setErr("");
    setRes(null);
    try {
      const r = await fetch("/api/track", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id: d.get("id"), phone: d.get("phone") }),
      });
      const j = await r.json();
      if (!r.ok) throw new Error(j.error);
      setRes(j);
    } catch (x) {
      setErr(x instanceof Error && x.message ? x.message : "Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  const at = res ? steps.indexOf(res.status) : -1;
  return (
    <div className="max-w-xl">
      <form onSubmit={go} className="space-y-3">
        <label className="block">
          Order number
          <input
            name="id"
            defaultValue={initialId}
            required
            placeholder="EL-1A2B3C4D"
            className="field"
            autoComplete="off"
          />
        </label>
        <label className="block">
          Phone number used for the order
          <input
            name="phone"
            type="tel"
            required
            inputMode="tel"
            autoComplete="tel"
            placeholder="0300 1234567"
            className="field"
          />
        </label>
        <button className="btn" disabled={busy}>
          {busy ? "Checking…" : "Track order"}
        </button>
        <p role="alert" className="text-red-800">
          {err}
        </p>
      </form>
      {res && (
        <div className="mt-8 border border-hide/30 p-5" role="status">
          <p className="font-display text-2xl">{res.id}</p>
          <p className="text-sm opacity-80">
            Placed{" "}
            {new Date(res.date).toLocaleDateString("en-GB", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </p>
          {res.status === "cancelled" ? (
            <p className="mt-4 font-medium">This order was cancelled.</p>
          ) : (
            <ol className="mt-4 grid grid-cols-4 gap-2 text-center text-sm">
              {steps.map((s, i) => (
                <li
                  key={s}
                  className={`border-t-4 pt-2 ${i <= at ? "border-gold font-medium" : "border-hide/20 opacity-70"}`}
                >
                  {label[s]}
                </li>
              ))}
            </ol>
          )}
          <ul className="mt-5 space-y-1">
            {res.items.map((i, n) => (
              <li key={n}>
                {i.name} × {i.qty} ({[i.size, i.color].filter(Boolean).join(", ")})
              </li>
            ))}
          </ul>
          <p className="mt-3 font-medium">Total to pay on delivery: {money(res.total)}</p>
        </div>
      )}
    </div>
  );
}
