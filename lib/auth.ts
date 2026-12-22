import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

const NAME = "el_admin";
const TTL = 12 * 60 * 60; // seconds

export const adminEnabled = () => (process.env.ADMIN_PASSWORD ?? "").length >= 8;
const secret = () => process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || "";
const sign = (v: string) => createHmac("sha256", secret()).update(v).digest("hex");
const sha = (v: string) => createHash("sha256").update(v).digest();

export const checkPassword = (p: string) =>
  adminEnabled() && timingSafeEqual(sha(p), sha(process.env.ADMIN_PASSWORD ?? ""));

export function makeToken() {
  const exp = String(Date.now() + TTL * 1000);
  return `${exp}.${sign(exp)}`;
}

function valid(token?: string) {
  if (!token || !adminEnabled()) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig) return false;
  const good = sign(exp);
  if (sig.length !== good.length || !timingSafeEqual(Buffer.from(sig), Buffer.from(good))) return false;
  return Number(exp) > Date.now();
}

export async function isAdmin() {
  return valid((await cookies()).get(NAME)?.value);
}

export const sessionCookie = {
  name: NAME,
  httpOnly: true,
  sameSite: "strict" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: TTL,
};
