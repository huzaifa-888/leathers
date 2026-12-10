# The Eagle Leathers: online store

Next.js 15 + Tailwind. Cash-on-Delivery store with cart, checkout, order tracking and an admin panel.

## Run

```bash
npm install
cp .env.example .env.local   # then fill in ADMIN_PASSWORD etc.
npm run dev                  # http://localhost:3000
npm run build && npm start   # production
```

## Before you go live (checklist)

1. **`lib/site.ts`**: add phone, WhatsApp, email, address, Instagram, Facebook. Empty values stay hidden. Check the delivery fee / free-delivery limit / delivery days / return days: these are **default values**, and the policy pages use them.
2. **Products & categories are managed in `/admin`** (no code editing). The 9 starter products in `lib/seed.ts` are samples: edit or delete them from the admin panel. They are copied to `DATA_DIR/products.json` on your first save.
3. **`.env.local`**: set `NEXT_PUBLIC_SITE_URL`, a strong `ADMIN_PASSWORD` (12+ chars), and optionally `TELEGRAM_BOT_TOKEN` + `TELEGRAM_CHAT_ID` for instant order alerts on your phone.
4. **Hosting must have a persistent disk.** Orders are stored as JSON files in `DATA_DIR`. Use a VPS, or Railway/Render with a volume. Do **not** use serverless hosting (Vercel etc.) with this storage: files would be lost. Back up `DATA_DIR` regularly (it now also holds `uploads/` with your product photos). To move to Postgres later, only `lib/store.ts` needs to change.
5. Serve over **HTTPS** and put the site behind a reverse proxy (Nginx/Caddy/Cloudflare) that sets `X-Forwarded-For` / `X-Forwarded-Host`.
6. Read `app/privacy`, `app/terms`, `app/size-guide` and `app/shipping-returns`: they are sensible templates, but check them against your real business (ideally with a lawyer).

## Admin panel (`/admin`)

Tabs: **Orders**, **Products**, **Categories**.

- **Products:** add/edit/delete; name, category, price, optional sale price, description, detail bullets, sizes, colours, up to 8 photos (first = main), _New_ / _Best seller_ flags, **Sold out** for the whole product, and tap-to-toggle **sold-out sizes**. Sold-out items show a badge, can't be added to cart, and the server rejects orders for them.
- **Categories:** add/delete (a category with products can't be deleted) and set a photo for the homepage tile.
- **Photos:** uploads (JPG/PNG/WebP, up to 12 MB) are auto-rotated, resized to max 1400×1750 and saved as compressed WebP in `DATA_DIR/uploads/`. Transparent PNGs keep their transparency, so upload a cut-out PNG for the clean catalogue look. The admin does **not** remove backgrounds itself; use remove.bg / Photoroom / Canva first.
- **Orders:** details, status changes, CSV export.

## Intro animation

The logo splash (`components/Loader.tsx`) plays once per browser session, then the site fades in. Page-to-page fade is in `app/template.tsx`. Both respect the visitor's "reduce motion" setting.

## Admin (orders)

`/admin` shows every order with customer details, lets you set status (new → confirmed → shipped → delivered / cancelled), and exports orders and subscribers as CSV. Customers can track status on `/track` using order number + phone.

## Security built in

- Server recalculates all prices; the browser's prices are never trusted.
- Strict validation of every field (only known keys are stored; Pakistani mobile format; size/colour must match the product).
- Same-origin check (blocks cross-site requests), per-IP rate limits, honeypot field, request-size limit.
- Admin: signed, httpOnly, SameSite=Strict session cookie; login rate-limited; timing-safe comparison; disabled unless a password is set.
- CSV export neutralises spreadsheet formulas.
- Security headers (CSP, HSTS, X-Frame-Options, nosniff, Referrer-Policy, Permissions-Policy); `X-Powered-By` removed.
- Corrupted/tampered cart data in the browser is discarded safely.

Note: the in-memory rate limiter works for a single server process. If you run several instances, use a shared store (e.g. Redis).
If you add third-party scripts (analytics, Meta Pixel), allow their domains in the CSP in `next.config.js`.
