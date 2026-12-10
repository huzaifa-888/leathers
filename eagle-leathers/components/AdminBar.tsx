"use client";
import Link from "next/link";

const tabs = [
  ["orders", "Orders"],
  ["products", "Products"],
  ["categories", "Categories"],
] as const;

export default function AdminBar({ tab }: { tab: string }) {
  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    location.href = "/admin";
  }
  return (
    <div className="wrap flex flex-wrap items-center gap-2 border-b border-hide/20 bg-white/40 py-3">
      <strong className="mr-4 font-display text-lg">Admin</strong>
      {tabs.map(([k, label]) => (
        <Link
          key={k}
          href={`/admin?tab=${k}`}
          aria-current={tab === k ? "page" : undefined}
          className={`min-h-11 px-4 py-2 ${tab === k ? "bg-hide text-cream" : "hover:bg-hide/10"}`}
        >
          {label}
        </Link>
      ))}
      <button className="ml-auto min-h-11 px-3 underline" onClick={logout}>
        Log out
      </button>
    </div>
  );
}
