import { IMAGE_RE, type Product, allSoldOut, findIn, priceOf, shippingFor, sizeSoldOut } from "./products";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Trimmed string within 1..max characters (control characters removed), or null. */
export function str(v: unknown, max: number): string | null {
  if (typeof v !== "string") return null;
  const s = v
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return s.length >= 1 && s.length <= max ? s : null;
}

export const isEmail = (v: unknown): v is string => typeof v === "string" && v.length <= 120 && EMAIL.test(v);

/** Normalises Pakistani mobile numbers to 03XXXXXXXXX, or returns null. */
export function normPhone(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const d = v.replace(/[\s\-()]/g, "");
  const m = d.match(/^(?:\+92|0092|92|0)(3\d{9})$/);
  return m ? "0" + m[1] : null;
}

export type OrderInput = {
  customer: {
    name: string;
    phone: string;
    email?: string;
    address: string;
    city: string;
    postal?: string;
    notes?: string;
  };
  items: { id: string; name: string; qty: number; color: string; size?: string; price: number }[];
  subtotal: number;
  shipping: number;
  total: number;
};

export function validateOrder(
  body: Record<string, unknown>,
  products: Product[],
): { ok: true; order: OrderInput } | { ok: false; error: string } {
  const fail = (error: string) => ({ ok: false as const, error });
  const c = body.customer as Record<string, unknown> | undefined;
  if (!c || typeof c !== "object") return fail("Please fill in your details.");

  const name = str(c.name, 80);
  if (!name) return fail("Please enter your full name.");
  const phone = normPhone(c.phone);
  if (!phone) return fail("Please enter a valid Pakistani mobile number, e.g. 0300 1234567.");
  const address = str(c.address, 250);
  if (!address || address.length < 8) return fail("Please enter your complete shipping address.");
  const city = str(c.city, 60);
  if (!city) return fail("Please enter your city.");

  const emailRaw = typeof c.email === "string" ? c.email.trim() : "";
  if (emailRaw && !isEmail(emailRaw)) return fail("That email address doesn't look right.");
  const postalRaw = typeof c.postal === "string" ? c.postal.trim() : "";
  if (postalRaw && !/^\d{5}$/.test(postalRaw))
    return fail("Postal code must be 5 digits (or leave it empty).");
  const notesRaw = typeof c.notes === "string" ? c.notes.trim() : "";
  const notes = notesRaw ? str(notesRaw, 300) : null;
  if (notesRaw && !notes) return fail("Order notes are too long.");

  if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 30)
    return fail("Your cart is empty.");

  const items: OrderInput["items"] = [];
  let subtotal = 0;
  for (const raw of body.items as Record<string, unknown>[]) {
    const p = typeof raw?.id === "string" ? findIn(products, raw.id) : undefined;
    if (!p) return fail("An item in your cart is no longer available. Please remove it and try again.");
    const qty = raw.qty;
    if (typeof qty !== "number" || !Number.isInteger(qty) || qty < 1 || qty > 10)
      return fail("Quantity must be between 1 and 10.");
    if (typeof raw.color !== "string" || !p.colors.includes(raw.color))
      return fail(`Please re-select the colour for ${p.name}.`);
    const size = typeof raw.size === "string" && raw.size ? raw.size : undefined;
    if (p.sizes ? !size || !p.sizes.includes(size) : size)
      return fail(`Please re-select the size for ${p.name}.`);
    if (allSoldOut(p) || (size && sizeSoldOut(p, size)))
      return fail(`${p.name}${size ? ` (size ${size})` : ""} is sold out. Please remove it from your cart.`);
    subtotal += priceOf(p) * qty;
    items.push({ id: p.id, name: p.name, qty, color: raw.color, ...(size && { size }), price: priceOf(p) });
  }
  if (subtotal > 500000) return fail("For large orders please contact us directly.");

  const shipping = shippingFor(subtotal);
  return {
    ok: true,
    order: {
      customer: {
        name,
        phone,
        address,
        city,
        ...(emailRaw && { email: emailRaw.toLowerCase() }),
        ...(postalRaw && { postal: postalRaw }),
        ...(notes && { notes }),
      },
      items,
      subtotal,
      shipping,
      total: subtotal + shipping,
    },
  };
}

/* ---------------- products (admin) ---------------- */
const num = (v: unknown) =>
  typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;

/** Array of trimmed, de-duplicated, non-empty strings. Returns null if invalid or too long. */
function list(v: unknown, maxItems: number, maxLen: number): string[] | null {
  if (!Array.isArray(v)) return v == null ? [] : null;
  const out: string[] = [];
  for (const x of v) {
    if (typeof x === "string" && !x.trim()) continue;
    const s = str(x, maxLen);
    if (!s) return null;
    if (!out.some((o) => o.toLowerCase() === s.toLowerCase())) out.push(s);
  }
  return out.length <= maxItems ? out : null;
}

export type ProductInput = Omit<Product, "id">;

export function validateProduct(
  b: Record<string, unknown>,
  categoryNames: string[],
): { ok: true; product: ProductInput } | { ok: false; error: string } {
  const fail = (error: string) => ({ ok: false as const, error });

  const name = str(b.name, 80);
  if (!name) return fail("Product name is required (max 80 characters).");
  if (typeof b.category !== "string" || !categoryNames.includes(b.category))
    return fail("Please choose a valid category.");

  const price = num(b.price);
  if (!Number.isInteger(price) || price < 1 || price > 1_000_000)
    return fail("Price must be a whole number in Rs (1 to 1,000,000).");
  const saleRaw = b.sale === "" || b.sale == null ? undefined : num(b.sale);
  if (saleRaw !== undefined && (!Number.isInteger(saleRaw) || saleRaw < 1 || saleRaw >= price))
    return fail("Sale price must be a whole number lower than the normal price (or leave it empty).");

  const description =
    typeof b.description === "string"
      ? b.description.replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, "").trim()
      : "";
  if (!description || description.length > 1500)
    return fail("Description is required (max 1500 characters).");

  const details = list(b.details, 12, 120);
  if (!details) return fail("Details: up to 12 lines, 120 characters each.");
  const sizes = list(b.sizes, 12, 12);
  if (!sizes) return fail("Sizes: up to 12, each up to 12 characters.");
  const colors = list(b.colors, 10, 30);
  if (!colors || colors.length < 1) return fail("Add at least one colour (up to 10).");
  const soldOutSizes = (list(b.soldOutSizes, 12, 12) ?? []).filter((s) => sizes.includes(s));

  const images = Array.isArray(b.images) ? b.images : [];
  if (images.length > 8 || !images.every((i) => typeof i === "string" && IMAGE_RE.test(i)))
    return fail("Invalid image list (max 8 images).");

  return {
    ok: true,
    product: {
      name,
      category: b.category,
      price,
      ...(saleRaw !== undefined && { sale: saleRaw }),
      ...(sizes.length && { sizes }),
      colors,
      ...(b.isNew === true && { isNew: true }),
      ...(b.best === true && { best: true }),
      ...(b.soldOut === true && { soldOut: true }),
      ...(soldOutSizes.length && { soldOutSizes }),
      images: images as string[],
      description,
      details,
    },
  };
}

export function newProductId(name: string, taken: Set<string>) {
  const base =
    name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "product";
  let id = base;
  while (taken.has(id)) id = `${base}-${Math.random().toString(16).slice(2, 6)}`;
  return id;
}
