import type { Metadata, Viewport } from "next";
import "./globals.css";
import ChatBot from "@/components/ChatBot";
import Footer from "@/components/Footer";
import Loader from "@/components/Loader";
import Header from "@/components/Header";
import Providers from "@/components/Providers";
import WhatsAppButton from "@/components/WhatsAppButton";
import { getProducts } from "@/lib/catalog";
import { SITE } from "@/lib/site";

const description =
  "Premium leather jackets, bags, wallets, belts and accessories. Cash on Delivery across Pakistan.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: `${SITE.name} | Premium Leather Jackets, Bags & Accessories`,
    template: `%s | ${SITE.name}`,
  },
  description,
  openGraph: { type: "website", siteName: SITE.name, locale: "en_PK", description },
  twitter: { card: "summary_large_image" },
};
// The shop owner edits products from /admin, so pages are rendered fresh on each request.
export const dynamic = "force-dynamic";

export const viewport: Viewport = { themeColor: "#120D0A" };

const fonts =
  "https://fonts.googleapis.com/css2?family=Bodoni+Moda:wght@500;700&family=Jost:wght@300;400;500&display=swap";

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const c = SITE.contact;
  const products = await getProducts();
  const org = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: SITE.name,
    url: SITE.url,
    logo: `${SITE.url}/logo.png`,
    ...(c.phone && { telephone: c.phone }),
    ...(c.email && { email: c.email }),
    sameAs: [c.instagram, c.facebook, c.tiktok, c.youtube].filter(Boolean),
  };
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href={fonts} />
        <script
          dangerouslySetInnerHTML={{
            __html:
              'try{if(sessionStorage.getItem("el_splash"))document.documentElement.classList.add("seen")}catch(e){}',
          }}
        />
        <noscript>
          <style>{"#splash{display:none!important}"}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, "\\u003c") }}
        />
      </head>
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:bg-ink focus:p-3 focus:text-cream"
        >
          Skip to content
        </a>
        <Loader />
        <Providers products={products}>
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <WhatsAppButton />
          <ChatBot />
        </Providers>
      </body>
    </html>
  );
}
