import { NextResponse } from "next/server";
import { adminEnabled, checkPassword, makeToken, sessionCookie } from "@/lib/auth";
import { guard, readJson } from "@/lib/security";

export async function POST(req: Request) {
  const blocked = await guard(req, "login", 5, 15 * 60_000);
  if (blocked) return blocked;
  if (!adminEnabled()) return Response.json({ error: "Admin is not configured." }, { status: 503 });

  const body = await readJson(req, 500);
  if (typeof body?.password !== "string" || !checkPassword(body.password))
    return Response.json({ error: "Wrong password." }, { status: 401 });

  const res = NextResponse.json({ ok: true });
  res.cookies.set({ ...sessionCookie, value: makeToken() });
  return res;
}
