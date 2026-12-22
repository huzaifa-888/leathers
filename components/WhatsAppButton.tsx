import { SITE } from "@/lib/site";

export default function WhatsAppButton() {
  const n = SITE.contact.whatsapp.replace(/\D/g, "");
  if (!n) return null;
  return (
    <a
      href={`https://wa.me/${n}?text=${encodeURIComponent("Hello, I have a question about my order.")}`}
      target="_blank"
      rel="noopener noreferrer"
      className="fixed bottom-4 right-4 z-30 bg-[#128C4A] px-4 py-3 font-medium text-white shadow-lg"
    >
      Chat on WhatsApp
    </a>
  );
}
