import { isAdmin } from "@/lib/auth";
import { listOrders, listSubscribers } from "@/lib/store";

// Quote every cell and neutralise spreadsheet formulas (=, +, -, @) to prevent CSV injection.
const cell = (v: unknown) => {
  let s = String(v ?? "");
  if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
  return `"${s.replace(/"/g, '""')}"`;
};
const csv = (rows: unknown[][]) => rows.map((r) => r.map(cell).join(",")).join("\r\n");

export async function GET(req: Request) {
  if (!(await isAdmin())) return Response.json({ error: "Forbidden." }, { status: 403 });
  const type = new URL(req.url).searchParams.get("type") === "subscribers" ? "subscribers" : "orders";

  const body =
    type === "orders"
      ? csv([
          [
            "Order",
            "Date",
            "Status",
            "Name",
            "Phone",
            "Email",
            "Address",
            "City",
            "Postal",
            "Notes",
            "Items",
            "Subtotal",
            "Shipping",
            "Total",
          ],
          ...(await listOrders()).map((o) => [
            o.id,
            o.date,
            o.status,
            o.customer.name,
            o.customer.phone,
            o.customer.email,
            o.customer.address,
            o.customer.city,
            o.customer.postal,
            o.customer.notes,
            o.items
              .map((i) => `${i.name ?? i.id} x${i.qty} (${[i.size, i.color].filter(Boolean).join(", ")})`)
              .join("; "),
            o.subtotal,
            o.shipping,
            o.total,
          ]),
        ])
      : csv([["Email", "Date"], ...(await listSubscribers()).map((s) => [s.email, s.date])]);

  return new Response(body, {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${type}.csv"`,
      "cache-control": "no-store",
    },
  });
}
