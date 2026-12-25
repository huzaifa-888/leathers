"use client";
import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";

// Intro splash: the logo animates in, then the site fades in.
// Shown once per browser session (an inline script in <head> adds `seen` to <html> for repeat views, so there's no flash).
export default function Loader() {
  const [show, setShow] = useState(true);

  useEffect(() => {
    if (document.documentElement.classList.contains("seen")) return setShow(false);
    const quick = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const t = setTimeout(
      () => {
        setShow(false);
        try {
          sessionStorage.setItem("el_splash", "1");
        } catch {
          /* private mode: splash may show again, no harm */
        }
      },
      quick ? 200 : 700,
    );
    return () => clearTimeout(t);
  }, []);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          id="splash"
          key="splash"
          role="status"
          aria-label="Loading"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[100] grid place-items-center bg-ink px-6 text-center"
        >
          <div>
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.4, ease: "easeOut" }}
            >
              <Image
                src="/logo-light.png"
                alt={SITE.name}
                width={940}
                height={485}
                priority
                className="mx-auto w-48 max-w-[60vw] drop-shadow-[0_0_40px_rgba(200,164,93,.45)] sm:w-60"
              />
            </motion.div>
            <motion.p
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1, duration: 0.3 }}
              className="mt-4 font-display text-sm tracking-[0.2em] text-cream sm:text-base"
            >
              {SITE.name.toUpperCase()}
            </motion.p>
            <div className="mx-auto mt-6 h-px w-48 overflow-hidden bg-cream/15">
              <motion.div
                className="h-full bg-gold"
                initial={{ width: "0%" }}
                animate={{ width: "100%" }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
