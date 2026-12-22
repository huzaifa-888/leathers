import Link from "next/link";

export default function NotFound() {
  return (
    <div className="wrap py-24 text-center">
      <p className="font-display text-6xl">404</p>
      <h1 className="mt-2 font-display text-3xl">We couldn't find that page</h1>
      <p className="mt-3">It may have moved, or the link may be wrong.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="btn">
          Go home
        </Link>
        <Link href="/shop" className="btn btn-outline">
          Browse the shop
        </Link>
      </div>
    </div>
  );
}
