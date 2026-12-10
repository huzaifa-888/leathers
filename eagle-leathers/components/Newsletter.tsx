"use client";
import { useState } from "react";

export default function Newsletter() {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function join(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    setBusy(true);
    try {
      const r = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), website: data.get("website") }),
      });
      if (!r.ok) throw new Error((await r.json()).error);
      form.reset();
      setMsg("Thanks, you're subscribed.");
    } catch (err) {
      setMsg(err instanceof Error && err.message ? err.message : "Not subscribed. Please try again.");
    }
    setBusy(false);
  }

  return (
    <form onSubmit={join}>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          name="email"
          type="email"
          required
          aria-label="Email address"
          placeholder="Your email"
          autoComplete="email"
          className="min-h-11 min-w-0 flex-1 bg-cream px-4 py-3 text-ink"
        />
        <input
          name="website"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="absolute -left-[9999px] h-0 w-0 opacity-0"
        />
        <button disabled={busy} className="min-h-11 bg-gold px-6 py-3 text-ink disabled:opacity-60">
          {busy ? "Subscribing…" : "Subscribe"}
        </button>
      </div>
      <p className="mt-2 text-xs opacity-80">
        Occasional news about new arrivals and offers. We never sell your email.
      </p>
      <p role="status" className="mt-1 min-h-6">
        {msg}
      </p>
    </form>
  );
}
