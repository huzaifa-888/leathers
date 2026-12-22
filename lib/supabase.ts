import "server-only";
import { createClient } from "@supabase/supabase-js";

// Server-side only. The service-role key bypasses Row Level Security, so it must NEVER reach the browser:
// do not prefix these variables with NEXT_PUBLIC_ and never import this file from a client component.
const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const BUCKET = process.env.SUPABASE_BUCKET || "product-images";
export const supabase =
  url && key ? createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
