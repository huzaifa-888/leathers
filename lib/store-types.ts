import type { OrderInput } from "./validate";

export const STATUSES = ["new", "confirmed", "shipped", "delivered", "cancelled"] as const;
export type OrderStatus = (typeof STATUSES)[number];
export type Order = OrderInput & { id: string; date: string; payment: "COD"; status: OrderStatus };
export type Subscriber = { email: string; date: string };
