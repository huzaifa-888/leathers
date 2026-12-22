// Single entry point for all data access. Uses Supabase when SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are set,
// otherwise falls back to local JSON files (handy for `npm run dev`).
import { fileStore } from "./store-file";
import { supabaseStore } from "./store-supabase";
import { supabase } from "./supabase";

export { STATUSES } from "./store-types";
export type { Order, OrderStatus, Subscriber } from "./store-types";

const impl: typeof fileStore = supabase ? supabaseStore : fileStore;

export const {
  backend,
  listOrders,
  findOrder,
  addOrder,
  setStatus,
  listSubscribers,
  addSubscriber,
  listProducts,
  listCategories,
  saveProduct,
  removeProduct,
  addCategory,
  setCategoryImage,
  removeCategory,
  saveImage,
  deleteUploads,
  serveImage,
} = impl;
