"use client";
import { useState } from "react";
import { money } from "@/lib/products";
import { type Order, STATUSES } from "@/lib/store-types";
import { api, errMsg } from "./adminApi";

export default function AdminOrders({ orders, subscribers }: { orders: Order[]; subscribers: number }) {
  const [list, setList] = useState(orders);
  const [err, setErr] = useState("");

  async function change(id: string, status: string) {
    setErr("");
    try {
      await api("/api/admin/status", { id, status });
      setList((l) => l.map((o) => (o.id === id ? { ...o, status: status as Order["status"] } : o)));
    } catch (e) {
      setErr(errMsg(e));
    }
  }

  return (
    <div className="wrap py-10">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <h1 className="mr-auto font-display text-3xl">Orders ({list.length})</h1>
        <a className="underline" href="/api/admin/export?type=orders">
          Export orders CSV
        </a>
        <a className="underline" href="/api/admin/export?type=subscribers">
          Subscribers CSV ({subscribers})
        </a>
      </div>
      <p role="alert" className="text-red-800">
        {err}
      </p>
      {list.length === 0 && <p>No orders yet.</p>}
      <div className="space-y-4">
        {list.map((o) => (
          <div key={o.id} className="border border-hide/30 bg-white/50 p-4">
            <div className="flex flex-wrap items-center gap-3">
              <strong className="mr-auto">{o.id}</strong>
              <span className="text-sm opacity-80">{new Date(o.date).toLocaleString("en-GB")}</span>
              <select
                aria-label={`Status of ${o.id}`}
                className="field !w-auto"
                value={o.status}
                onChange={(e) => change(o.id, e.target.value)}
              >
                {STATUSES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </div>
            <p className="mt-2">
              {o.customer.name} ·{" "}
              <a className="underline" href={`tel:${o.customer.phone}`}>
                {o.customer.phone}
              </a>
              {o.customer.email && ` · ${o.customer.email}`}
            </p>
            <p className="text-sm">
              {o.customer.address}, {o.customer.city}
              {o.customer.postal && ` ${o.customer.postal}`}
            </p>
            {o.customer.notes && <p className="text-sm italic">Note: {o.customer.notes}</p>}
            <ul className="mt-2 text-sm">
              {o.items.map((i, n) => (
                <li key={n}>
                  {i.name ?? i.id} × {i.qty} ({[i.size, i.color].filter(Boolean).join(", ")}) ·{" "}
                  {money(i.price * i.qty)}
                </li>
              ))}
            </ul>
            <p className="mt-2 font-medium">
              Collect (COD): {money(o.total)}{" "}
              <span className="font-normal opacity-80">(incl. delivery {money(o.shipping)})</span>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
