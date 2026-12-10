import { isAdmin } from "@/lib/auth";
import { readJson, sameOrigin } from "@/lib/security";
import { setStatus, STATUSES, type OrderStatus } from "@/lib/store";

export async function POST(req: Request) {
  if (!sameOrigin(req) || !(await isAdmin())) return Response.json({ error: "Forbidden." }, { status: 403 });
  const body = await readJson(req, 500);
  const status = body?.status as OrderStatus;
  if (typeof body?.id !== "string" || !STATUSES.includes(status))
    return Response.json({ error: "Invalid request." }, { status: 400 });
  return (await setStatus(body.id, status))
    ? Response.json({ ok: true })
    : Response.json({ error: "Order not found." }, { status: 404 });
}
