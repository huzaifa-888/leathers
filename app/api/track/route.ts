import { guard, readJson } from "@/lib/security";
import { normPhone } from "@/lib/validate";
import { findOrder } from "@/lib/store";

export async function POST(req: Request) {
  const blocked = await guard(req, "track", 10, 10 * 60_000);
  if (blocked) return blocked;

  const body = await readJson(req, 1_000);
  const id = typeof body?.id === "string" ? body.id.trim().toUpperCase() : "";
  const phone = normPhone(body?.phone);
  const order = id && phone ? await findOrder(id) : undefined;

  // Same answer whether the order or the phone is wrong, so IDs can't be guessed.
  if (!order || order.customer.phone !== phone)
    return Response.json({ error: "No order found for these details." }, { status: 404 });

  return Response.json({
    id: order.id,
    date: order.date,
    status: order.status,
    total: order.total,
    items: order.items.map((i) => ({
      name: i.name ?? i.id,
      qty: i.qty,
      size: i.size,
      color: i.color,
    })),
  });
}
