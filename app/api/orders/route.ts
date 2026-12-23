import { randomUUID } from "crypto";
import { after } from "next/server";
import { guard, readJson } from "@/lib/security";
import { validateOrder } from "@/lib/validate";
import { addOrder, listProducts } from "@/lib/store";
import { notifyOwner } from "@/lib/notify";
import { money } from "@/lib/products";

export async function POST(req: Request) {
  const blocked = await guard(req, "orders", 5, 10 * 60_000);
  if (blocked) return blocked;

  const body = await readJson(req);
  if (!body) return Response.json({ error: "Invalid request." }, { status: 400 });

  // Honeypot: real people never fill this hidden field. Pretend success so bots don't adapt.
  if (typeof body.website === "string" && body.website) {
    return Response.json({ id: "EL-" + randomUUID().slice(0, 8).toUpperCase() });
  }

  const result = validateOrder(body, await listProducts());
  if (!result.ok) return Response.json({ error: result.error }, { status: 400 });

  const order = {
    id: "EL-" + randomUUID().slice(0, 8).toUpperCase(),
    date: new Date().toISOString(),
    payment: "COD" as const,
    status: "new" as const,
    ...result.order,
  };

  try {
    await addOrder(order);
  } catch (e) {
    console.error("Failed to save order", e);
    return Response.json(
      { error: "We couldn't save your order. Please try again in a moment." },
      { status: 500 },
    );
  }

  const lines = order.items.map(
    (i) => `• ${i.name} x${i.qty} (${[i.size, i.color].filter(Boolean).join(", ")})`,
  );
  after(() =>
    notifyOwner(
    `New order ${order.id}\n${order.customer.name} · ${order.customer.phone}\n${order.customer.address}, ${order.customer.city}\n${lines.join("\n")}\nTotal: ${money(order.total)} (COD)`,
    ),
  );

  return Response.json({ id: order.id });
}
