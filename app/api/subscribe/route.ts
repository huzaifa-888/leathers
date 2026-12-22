import { guard, readJson } from "@/lib/security";
import { isEmail } from "@/lib/validate";
import { addSubscriber } from "@/lib/store";

export async function POST(req: Request) {
  const blocked = await guard(req, "subscribe", 5, 60 * 60_000);
  if (blocked) return blocked;

  const body = await readJson(req, 2_000);
  if (!body) return Response.json({ error: "Invalid request." }, { status: 400 });
  if (typeof body.website === "string" && body.website) return Response.json({ ok: true }); // honeypot

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!isEmail(email)) return Response.json({ error: "Please enter a valid email." }, { status: 400 });

  try {
    await addSubscriber(email);
  } catch (e) {
    console.error("Failed to save subscriber", e);
    return Response.json({ error: "Could not subscribe right now." }, { status: 500 });
  }
  return Response.json({ ok: true }); // same answer for new and existing emails
}
