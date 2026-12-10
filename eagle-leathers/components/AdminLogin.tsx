"use client";
import { useState } from "react";

export default function AdminLogin() {
  const [err, setErr] = useState("");
  async function go(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password");
    const r = await fetch("/api/admin/login", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ password }),
    });
    if (r.ok) location.reload();
    else setErr((await r.json()).error ?? "Login failed.");
  }
  return (
    <form onSubmit={go} className="wrap max-w-md space-y-3 py-16">
      <h1 className="font-display text-3xl">Admin login</h1>
      <label className="block">
        Password
        <input name="password" type="password" required autoComplete="current-password" className="field" />
      </label>
      <button className="btn">Log in</button>
      <p role="alert" className="text-red-800">
        {err}
      </p>
    </form>
  );
}
