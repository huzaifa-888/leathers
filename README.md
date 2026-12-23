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
4. **Connect Supabase** (next section). Without it the site saves orders and photos in local files, which is only OK for development or a single VPS with a persistent disk.
5. Serve over **HTTPS** and put the site behind a reverse proxy (Nginx/Caddy/Cloudflare) that sets `X-Forwarded-For` / `X-Forwarded-Host`.
6. Read `app/privacy`, `app/terms`, `app/size-guide` and `app/shipping-returns`: they are sensible templates, but check them against your real business (ideally with a lawyer).

## Supabase setup (database + photo storage)

Supabase holds everything: products, categories, orders, subscribers (Postgres) and product photos (Storage). With it, the site runs fine on Vercel or any serverless host.

1. Create a free project at supabase.com (choose a region close to your customers).
2. Dashboard -> **SQL Editor** -> New query -> paste all of `supabase/schema.sql` -> **Run**. This creates the tables, locks them down (Row Level Security on, no public access), creates the rate-limit function and the public `product-images` bucket.
3. _(Optional)_ run `supabase/seed.sql` the same way to load the 6 categories and 9 sample products. Skip it if you want to start empty and add everything from `/admin`.
4. Dashboard -> **Project Settings -> API**: copy the **Project URL** and the **service_role** key.
5. Put them in your environment (`.env.local` for local work, or Vercel -> Project Settings -> Environment Variables):
   ```
   SUPABASE_URL=https://xxxx.supabase.co
   SUPABASE_SERVICE_ROLE_KEY=eyJ...
   ```
   The `service_role` key is a **secret** that bypasses all security rules. It is used only in server code. Never put it in a `NEXT_PUBLIC_` variable, in the browser or in Git.
6. Restart / redeploy. `/admin` now shows **Storage: Supabase** in the top bar (it shows a yellow warning if Supabase is not connected).

How it works: orders, products and categories are rows in Postgres; photos uploaded in `/admin` are compressed and saved to the `product-images` bucket, and are shown on the site through stable `/uploads/<id>.webp` links that redirect to Supabase's CDN. Rate limiting (orders, login, subscribe) is counted in Postgres, so it works across all serverless instances.
Local files remain a fallback for `npm run dev` when the two Supabase variables are empty.

## Deploy on Cloudflare Workers

1. Set up Supabase first (section above). Local-file storage does **not** work on Cloudflare.
2. Push the code to GitHub, then Cloudflare -> Workers & Pages -> Create -> import the repository. The project name must be `eagle-leathers` (see `wrangler.jsonc`).
3. Build command: `npx opennextjs-cloudflare build`. Deploy command: `npx opennextjs-cloudflare deploy`.
4. Build variables: `NEXT_PUBLIC_SITE_URL`.
5. Worker -> Settings -> Variables and Secrets (type **Secret**): `ADMIN_PASSWORD`, `SESSION_SECRET`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and optionally the Telegram two.
6. Deploy again, open `/admin` and check that it says **Storage: Supabase**.

## Admin panel (`/admin`)

Tabs: **Orders**, **Products**, **Categories**.

- **Products:** add/edit/delete; name, category, price, optional sale price, description, detail bullets, sizes, colours, up to 8 photos (first = main), _New_ / _Best seller_ flags, **Sold out** for the whole product, and tap-to-toggle **sold-out sizes**. Sold-out items show a badge, can't be added to cart, and the server rejects orders for them.
- **Categories:** add/delete (a category with products can't be deleted) and set a photo for the homepage tile.
- **Photos:** uploads (JPG/PNG/WebP) are auto-rotated, resized in the browser to max 1400×1750, compressed, and saved to Supabase Storage. Transparent PNGs keep their transparency, so upload a cut-out PNG for the clean catalogue look. The admin does **not** remove backgrounds itself; use remove.bg / Photoroom / Canva first.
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
