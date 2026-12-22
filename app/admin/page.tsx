import type { Metadata } from "next";
import AdminBar from "@/components/AdminBar";
import AdminCategories from "@/components/AdminCategories";
import AdminLogin from "@/components/AdminLogin";
import AdminOrders from "@/components/AdminOrders";
import AdminProducts from "@/components/AdminProducts";
import { adminEnabled, isAdmin } from "@/lib/auth";
import { backend, listCategories, listOrders, listProducts, listSubscribers } from "@/lib/store";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if (!adminEnabled())
    return (
      <p className="wrap py-16">
        Admin is disabled. Set a password of at least 8 characters in the ADMIN_PASSWORD environment variable.
      </p>
    );
  if (!(await isAdmin())) return <AdminLogin />;

  const raw = (await searchParams).tab;
  const tab = raw === "products" || raw === "categories" ? raw : "orders";

  let content;
  if (tab === "orders") {
    const [orders, subs] = await Promise.all([listOrders(), listSubscribers()]);
    content = <AdminOrders orders={orders.reverse()} subscribers={subs.length} />;
  } else {
    const [products, categories] = await Promise.all([listProducts(), listCategories()]);
    if (tab === "products") content = <AdminProducts products={products} categories={categories} />;
    else {
      const counts: Record<string, number> = {};
      for (const p of products) counts[p.category] = (counts[p.category] ?? 0) + 1;
      content = <AdminCategories categories={categories} counts={counts} />;
    }
  }

  return (
    <>
      <AdminBar tab={tab} backend={backend} />
      {backend === "file" && process.env.NODE_ENV === "production" && (
        <p className="wrap bg-amber-100 py-2 text-sm text-amber-900">
          Supabase is not configured, so orders and photos are saved in local files. On Vercel or other
          serverless hosting this data will be lost. Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (see
          README).
        </p>
      )}
      {content}
    </>
  );
}
