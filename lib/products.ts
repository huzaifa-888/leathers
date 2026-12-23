import { SITE } from "./site";

export type Product = {
  id: string;
  name: string;
  category: string;
  price: number;
  sale?: number;
  sizes?: string[];
  colors: string[];
  isNew?: boolean;
  best?: boolean;
  /** Whole product sold out. */
  soldOut?: boolean;
  /** Individual sizes that are sold out (only used when `sizes` is set). */
  soldOutSizes?: string[];
  /** First image is the main one. Paths are checked against IMAGE_RE. */
  images: string[];
  description: string;
  details: string[];
};

export type Category = { name: string; image?: string };

/** Only these image paths are accepted: built-in assets and admin uploads. */
export const IMAGE_RE = /^\/(uploads\/[0-9a-f]{16}\.(webp|jpg|png)|(products|categories)\/[a-z0-9-]+\.webp)$/;

export const priceOf = (p: Product) => p.sale ?? p.price;
export const money = (n: number) => "Rs " + n.toLocaleString("en-PK");
export const findIn = (list: Product[], id: string) => list.find((p) => p.id === id);
export const shippingFor = (subtotal: number) =>
  subtotal === 0 || subtotal >= SITE.shipping.freeOver ? 0 : SITE.shipping.fee;

export const sizeSoldOut = (p: Product, size: string) => !!p.soldOutSizes?.includes(size);
/** True when nothing can be bought: flagged sold out, or every size is sold out. */
export const allSoldOut = (p: Product) =>
  !!p.soldOut || (!!p.sizes?.length && p.sizes.every((s) => sizeSoldOut(p, s)));
/** True when this exact choice (optionally with a size) can't be bought. */
export const unavailable = (p: Product, size?: string) => allSoldOut(p) || (!!size && sizeSoldOut(p, size));
