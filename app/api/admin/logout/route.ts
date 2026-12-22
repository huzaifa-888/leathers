import { NextResponse } from "next/server";
import { sessionCookie } from "@/lib/auth";
import { sameOrigin } from "@/lib/security";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return Response.json({ error: "Forbidden." }, { status: 403 });
  const res = NextResponse.json({ ok: true });
  res.cookies.set({ ...sessionCookie, value: "", maxAge: 0 });
  return res;
}
