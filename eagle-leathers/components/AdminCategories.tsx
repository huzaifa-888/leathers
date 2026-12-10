"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { Category } from "@/lib/products";
import { api, errMsg, uploadImage } from "./adminApi";

export default function AdminCategories({
  categories,
  counts,
}: {
  categories: Category[];
  counts: Record<string, number>;
}) {
  const router = useRouter();
  const [list, setList] = useState(categories);
  const [name, setName] = useState("");
  const [newImg, setNewImg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(fn: () => Promise<void>) {
    setErr("");
    setBusy(true);
    try {
      await fn();
      router.refresh();
    } catch (e) {
      setErr(errMsg(e));
    }
    setBusy(false);
  }

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    run(async () => {
      const n = name.trim();
      await api("/api/admin/categories", { action: "add", name: n, image: newImg || undefined });
      setList((l) => [...l, { name: n, ...(newImg && { image: newImg }) }]);
      setName("");
      setNewImg("");
    });
  };

  const changeImage = (c: Category, file?: File) =>
    run(async () => {
      const image = file ? await uploadImage(file) : undefined;
      await api("/api/admin/categories", { action: "image", name: c.name, image });
      setList((l) => l.map((x) => (x.name === c.name ? { name: x.name, ...(image && { image }) } : x)));
    });

  const del = (c: Category) =>
    confirm(`Delete category "${c.name}"?`) &&
    run(async () => {
      await api("/api/admin/categories", { action: "delete", name: c.name });
      setList((l) => l.filter((x) => x.name !== c.name));
    });

  return (
    <div className="wrap py-10">
      <h1 className="mb-6 font-display text-3xl">Categories ({list.length})</h1>
      <p role="alert" className="mb-3 text-red-800">
        {err}
      </p>

      <form
        onSubmit={add}
        className="mb-8 flex flex-wrap items-end gap-3 border border-hide/30 bg-white/60 p-4"
      >
        <label className="block min-w-48 flex-1 font-medium">
          New category name
          <input
            className="field mt-1 font-normal"
            required
            maxLength={40}
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label className="btn btn-outline cursor-pointer">
          {newImg ? "Photo added ✓" : "Add photo (optional)"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) run(async () => setNewImg(await uploadImage(file)));
            }}
          />
        </label>
        <button className="btn" disabled={busy}>
          Add category
        </button>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((c) => (
          <div key={c.name} className="border border-hide/30 bg-white/50 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {c.image ? (
              <img src={c.image} alt="" className="aspect-[4/3] w-full object-cover" />
            ) : (
              <div className="grid aspect-[4/3] place-items-center bg-hide text-cream">No photo</div>
            )}
            <p className="mt-2 font-medium">
              {c.name} <span className="font-normal opacity-70">({counts[c.name] ?? 0} products)</span>
            </p>
            <div className="mt-1 flex flex-wrap items-center gap-x-4">
              <label className="flex min-h-11 cursor-pointer items-center underline">
                {c.image ? "Change photo" : "Add photo"}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (file) changeImage(c, file);
                  }}
                />
              </label>
              {c.image && (
                <button className="min-h-11 underline" onClick={() => changeImage(c)}>
                  Remove photo
                </button>
              )}
              <button className="min-h-11 text-red-800 underline" onClick={() => del(c)}>
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
