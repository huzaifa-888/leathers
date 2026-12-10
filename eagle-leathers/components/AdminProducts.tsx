"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { type Category, type Product, allSoldOut, money, priceOf } from "@/lib/products";
import { api, errMsg, uploadImage } from "./adminApi";

type Form = {
  id?: string;
  name: string;
  category: string;
  price: string;
  sale: string;
  description: string;
  details: string;
  sizes: string;
  colors: string;
  soldOut: boolean;
  soldOutSizes: string[];
  isNew: boolean;
  best: boolean;
  images: string[];
};

const split = (s: string, sep: RegExp) =>
  s
    .split(sep)
    .map((x) => x.trim())
    .filter(Boolean);

const toForm = (p: Product | undefined, cats: Category[]): Form =>
  p
    ? {
        id: p.id,
        name: p.name,
        category: p.category,
        price: String(p.price),
        sale: p.sale ? String(p.sale) : "",
        description: p.description,
        details: p.details.join("\n"),
        sizes: (p.sizes ?? []).join(", "),
        colors: p.colors.join(", "),
        soldOut: !!p.soldOut,
        soldOutSizes: p.soldOutSizes ?? [],
        isNew: !!p.isNew,
        best: !!p.best,
        images: p.images,
      }
    : {
        name: "",
        category: cats[0]?.name ?? "",
        price: "",
        sale: "",
        description: "",
        details: "",
        sizes: "",
        colors: "Black, Dark Brown, Tan",
        soldOut: false,
        soldOutSizes: [],
        isNew: true,
        best: false,
        images: [],
      };

function ProductForm({
  initial,
  categories,
  onSaved,
  onCancel,
}: {
  initial: Form;
  categories: Category[];
  onSaved: (p: Product) => void;
  onCancel: () => void;
}) {
  const [f, setF] = useState(initial);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setF((p) => ({ ...p, [k]: v }));
  const sizes = split(f.sizes, /[,\n]/);

  async function onFiles(files: FileList | null) {
    if (!files) return;
    setUploading(true);
    setErr("");
    try {
      for (const file of Array.from(files)) {
        if (f.images.length >= 8) break;
        const url = await uploadImage(file);
        setF((p) => ({ ...p, images: [...p.images, url].slice(0, 8) }));
      }
    } catch (e) {
      setErr(errMsg(e));
    }
    setUploading(false);
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setErr("");
    try {
      const { product } = await api("/api/admin/products", {
        id: f.id,
        name: f.name,
        category: f.category,
        price: f.price,
        sale: f.sale,
        description: f.description,
        details: split(f.details, /\n/),
        sizes,
        colors: split(f.colors, /[,\n]/),
        soldOut: f.soldOut,
        soldOutSizes: f.soldOutSizes.filter((s) => sizes.includes(s)),
        isNew: f.isNew,
        best: f.best,
        images: f.images,
      });
      onSaved(product);
    } catch (x) {
      setErr(errMsg(x));
    }
    setBusy(false);
  }

  const lab = "block font-medium";
  return (
    <form onSubmit={save} className="space-y-4 border border-hide/30 bg-white/60 p-4 sm:p-6">
      <h2 className="font-display text-2xl">{f.id ? "Edit product" : "Add product"}</h2>

      <label className={lab}>
        Product name
        <input
          className="field mt-1 font-normal"
          required
          maxLength={80}
          value={f.name}
          onChange={(e) => set("name", e.target.value)}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className={lab}>
          Category
          <select
            className="field mt-1 font-normal"
            value={f.category}
            onChange={(e) => set("category", e.target.value)}
          >
            {categories.map((c) => (
              <option key={c.name}>{c.name}</option>
            ))}
          </select>
        </label>
        <label className={lab}>
          Price (Rs)
          <input
            className="field mt-1 font-normal"
            required
            inputMode="numeric"
            value={f.price}
            onChange={(e) => set("price", e.target.value)}
          />
        </label>
        <label className={lab}>
          Sale price (optional)
          <input
            className="field mt-1 font-normal"
            inputMode="numeric"
            value={f.sale}
            onChange={(e) => set("sale", e.target.value)}
          />
        </label>
      </div>

      <label className={lab}>
        Description
        <textarea
          className="field mt-1 font-normal"
          required
          rows={4}
          maxLength={1500}
          value={f.description}
          onChange={(e) => set("description", e.target.value)}
        />
      </label>

      <label className={lab}>
        Details <span className="font-normal opacity-70">(one point per line)</span>
        <textarea
          className="field mt-1 font-normal"
          rows={4}
          value={f.details}
          onChange={(e) => set("details", e.target.value)}
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className={lab}>
          Sizes <span className="font-normal opacity-70">(comma separated, leave empty if none)</span>
          <input
            className="field mt-1 font-normal"
            placeholder="S, M, L, XL"
            value={f.sizes}
            onChange={(e) => set("sizes", e.target.value)}
          />
        </label>
        <label className={lab}>
          Colours <span className="font-normal opacity-70">(comma separated)</span>
          <input
            className="field mt-1 font-normal"
            required
            placeholder="Black, Tan"
            value={f.colors}
            onChange={(e) => set("colors", e.target.value)}
          />
        </label>
      </div>

      {sizes.length > 0 && (
        <fieldset>
          <legend className="font-medium">Tap a size to mark it sold out</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {sizes.map((s) => {
              const out = f.soldOutSizes.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={out}
                  onClick={() =>
                    set("soldOutSizes", out ? f.soldOutSizes.filter((x) => x !== s) : [...f.soldOutSizes, s])
                  }
                  className={`min-h-11 min-w-11 border border-hide px-4 ${out ? "bg-red-800 text-white line-through" : "bg-white"}`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            className="h-5 w-5"
            checked={f.soldOut}
            onChange={(e) => set("soldOut", e.target.checked)}
          />
          <span className="font-medium">Sold out (whole product)</span>
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            className="h-5 w-5"
            checked={f.isNew}
            onChange={(e) => set("isNew", e.target.checked)}
          />{" "}
          New arrival
        </label>
        <label className="flex min-h-11 items-center gap-2">
          <input
            type="checkbox"
            className="h-5 w-5"
            checked={f.best}
            onChange={(e) => set("best", e.target.checked)}
          />{" "}
          Best seller
        </label>
      </div>

      <div>
        <p className="font-medium">Photos</p>
        <p className="text-sm opacity-80">
          First photo is the main one. Upload JPG, PNG or WebP (up to 12 MB): they are resized and compressed
          automatically. For a clean cut-out look, upload a PNG with a transparent background.
        </p>
        <div className="mt-3 flex flex-wrap gap-3">
          {f.images.map((src, i) => (
            <div key={src} className="w-28">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt=""
                className="aspect-[4/5] w-full bg-gradient-to-b from-[#EFE6D6] to-[#DCCBAE] object-cover"
              />
              <div className="mt-1 flex justify-between text-xs">
                {i === 0 ? (
                  <span className="font-medium">Main</span>
                ) : (
                  <button
                    type="button"
                    className="min-h-8 underline"
                    onClick={() => set("images", [src, ...f.images.filter((x) => x !== src)])}
                  >
                    Make main
                  </button>
                )}
                <button
                  type="button"
                  className="min-h-8 underline"
                  onClick={() =>
                    set(
                      "images",
                      f.images.filter((x) => x !== src),
                    )
                  }
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
        {f.images.length < 8 && (
          <label className="btn btn-outline mt-3 cursor-pointer">
            {uploading ? "Uploading…" : "Add photos"}
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                onFiles(e.target.files);
                e.target.value = "";
              }}
            />
          </label>
        )}
      </div>

      <p role="alert" className="text-red-800">
        {err}
      </p>
      <div className="flex flex-wrap gap-3">
        <button className="btn" disabled={busy || uploading}>
          {busy ? "Saving…" : "Save product"}
        </button>
        <button type="button" className="btn btn-outline" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}

export default function AdminProducts({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const [list, setList] = useState(products);
  const [form, setForm] = useState<Form | null>(null);
  const [err, setErr] = useState("");

  async function del(p: Product) {
    if (!confirm(`Delete "${p.name}"? This cannot be undone.`)) return;
    setErr("");
    try {
      await api(`/api/admin/products?id=${encodeURIComponent(p.id)}`, undefined, "DELETE");
      setList((l) => l.filter((x) => x.id !== p.id));
      router.refresh();
    } catch (e) {
      setErr(errMsg(e));
    }
  }

  if (form)
    return (
      <div className="wrap py-10">
        <ProductForm
          initial={form}
          categories={categories}
          onCancel={() => setForm(null)}
          onSaved={(p) => {
            setList((l) =>
              l.some((x) => x.id === p.id) ? l.map((x) => (x.id === p.id ? p : x)) : [...l, p],
            );
            setForm(null);
            router.refresh();
          }}
        />
      </div>
    );

  return (
    <div className="wrap py-10">
      <div className="mb-6 flex flex-wrap items-center gap-4">
        <h1 className="mr-auto font-display text-3xl">Products ({list.length})</h1>
        <button
          className="btn"
          onClick={() => setForm(toForm(undefined, categories))}
          disabled={!categories.length}
        >
          Add product
        </button>
      </div>
      {!categories.length && <p className="mb-4">Create a category first (Categories tab).</p>}
      <p role="alert" className="text-red-800">
        {err}
      </p>
      <div className="space-y-3">
        {list.map((p) => (
          <div key={p.id} className="flex flex-wrap items-center gap-4 border border-hide/30 bg-white/50 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {p.images[0] ? (
              <img
                src={p.images[0]}
                alt=""
                className="h-20 w-16 bg-gradient-to-b from-[#EFE6D6] to-[#DCCBAE] object-cover"
              />
            ) : (
              <div className="h-20 w-16 bg-hide" />
            )}
            <div className="mr-auto min-w-40">
              <p className="font-medium">{p.name}</p>
              <p className="text-sm opacity-80">
                {p.category} · {money(priceOf(p))}
                {p.sale && <s className="ml-2">{money(p.price)}</s>}
              </p>
              <p className="mt-1 flex flex-wrap gap-1 text-xs">
                {allSoldOut(p) && <span className="bg-red-800 px-2 py-0.5 text-white">Sold out</span>}
                {!p.soldOut && p.soldOutSizes?.length ? (
                  <span className="bg-red-100 px-2 py-0.5">Sold out sizes: {p.soldOutSizes.join(", ")}</span>
                ) : null}
                {p.isNew && <span className="bg-gold/40 px-2 py-0.5">New</span>}
                {p.best && <span className="bg-gold/40 px-2 py-0.5">Best seller</span>}
                {p.sizes && <span className="bg-hide/10 px-2 py-0.5">Sizes: {p.sizes.join(", ")}</span>}
              </p>
            </div>
            <button className="btn btn-outline" onClick={() => setForm(toForm(p, categories))}>
              Edit
            </button>
            <button className="min-h-11 px-3 text-red-800 underline" onClick={() => del(p)}>
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
