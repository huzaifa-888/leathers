"use client";
import { usePathname } from "next/navigation";
import { SITE } from "@/lib/site";

export default function WhatsAppButton() {
  const path = usePathname();
  const n = SITE.contact.whatsapp.replace(/\D/g, "");
  if (!n || path.startsWith("/admin")) return null;
  return (
    <a
      href={`https://wa.me/${n}?text=${encodeURIComponent("Assalam o Alaikum, I have a question.")}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-4 right-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-[#128C4A] text-white shadow-lg"
    >
      <svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
        <path d="M3 21l1.6-4.6A8.5 8.5 0 1 1 8 19.5L3 21z" strokeLinejoin="round" />
        <path d="M8.8 8.2c.3-.5 1-.5 1.2 0l.8 1.8-.8 1c.7 1.4 1.6 2.3 3 3l1-.8 1.8.8c.5.2.4 1-.1 1.3-2.2 1.6-8.5-4.7-6.9-7.1z" strokeLinejoin="round" />
      </svg>
    </a>
  );
}
