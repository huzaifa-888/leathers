"use client";
import { useEffect, useRef, useState } from "react";
import { type Category, type Product, priceOf } from "@/lib/products";
import ProductCard from "./ProductCard";

export default function Shop({
  initial,
  products,
  categories,
}: {
  initial: string;
  products: Product[];
  categories: Category[];
}) {
  const [cat, setCat] = useState(initial);
  const [term, setTerm] = useState("");
  const [sort, setSort] = useState("");
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => setCat(initial), [initial]);
  useEffect(() => {
    if (window.location.hash === "#search") search.current?.focus();
  }, []);

  const list = products.filter(
    (p) => (!cat || p.category === cat) && p.name.toLowerCase().includes(term.trim().toLowerCase()),
  );
  if (sort) list.sort((a, b) => (priceOf(a) - priceOf(b)) * (sort === "low" ? 1 : -1));
  const filtered = cat || term || sort;

  return (
    <div className="wrap py-10">
      <h1 className="mb-6 font-display text-4xl">{cat || "Shop"}</h1>
      <div className="mb-6 grid gap-3 md:grid-cols-3">
        <input
          ref={search}
          id="search"
          type="search"
          className="field"
          aria-label="Search products"
          placeholder="Search products"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
        />
        <select className="field" aria-label="Category" value={cat} onChange={(e) => setCat(e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => (
            <option key={c.name}>{c.name}</option>
          ))}
        </select>
        <select className="field" aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="">Featured</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      <p className="mb-6 text-sm opacity-80" role="status">
        {list.length} {list.length === 1 ? "product" : "products"}
        {filtered && (
          <button
            type="button"
            className="ml-3 underline"
            onClick={() => {
              setCat("");
              setTerm("");
              setSort("");
            }}
          >
            Clear filters
          </button>
        )}
      </p>
      {list.length ? (
        <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
          {list.map((p) => (
            <ProductCard key={p.id} p={p} />
          ))}
        </div>
      ) : (
        <p>No products match. Try another search or category.</p>
      )}
    </div>
  );
}
