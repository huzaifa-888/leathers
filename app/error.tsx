"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="wrap py-24 text-center">
      <h1 className="font-display text-3xl">Something went wrong</h1>
      <p className="mt-3">Please try again. If it keeps happening, contact us.</p>
      <button className="btn mt-8" onClick={reset}>
        Try again
      </button>
    </div>
  );
}
