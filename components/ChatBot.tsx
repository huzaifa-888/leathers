"use client";
import { MessageCircle, Send, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { money } from "@/lib/products";
import { SITE } from "@/lib/site";

// Simple FAQ assistant: answers from fixed replies, so it has no API cost. Edit TOPICS to change the answers.
const { shipping, returns, contact } = SITE;

const TOPICS = [
  {
    label: "Delivery",
    words: /deliver|shipping|charges|kab|din|days|pohnch|pahunch/i,
    answer: `Delivery takes ${shipping.days}. The fee is ${money(shipping.fee)}${shipping.freeOver ? `, free over ${money(shipping.freeOver)}` : ""}.`,
  },
  {
    label: "Payment",
    words: /pay|cod|cash|paise|raqam/i,
    answer: "We offer Cash on Delivery. You pay when your order arrives.",
  },
  {
    label: "Returns",
    words: /return|exchange|wapas|wapis|tabdeel|change/i,
    answer: `You can ask for a return or exchange within ${returns.days} days.`,
  },
  {
    label: "Size",
    words: /size|fit|naap|measure/i,
    answer: "Please check the Size guide link at the bottom of the page. We can also help you on WhatsApp.",
  },
  {
    label: "My order",
    words: /track|order|status|parcel/i,
    answer: "Open “Track order” in the menu to see your order status.",
  },
  {
    label: "Contact",
    words: /contact|phone|number|call|whatsapp|rabta/i,
    answer: `Call or WhatsApp us on ${contact.phone}.`,
  },
];

const reply = (text: string) =>
  TOPICS.find((t) => t.words.test(text))?.answer ??
  `Sorry, I don't have an answer for that. Please WhatsApp us on ${contact.phone}.`;

export default function ChatBot() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [messages, setMessages] = useState([
    { me: false, text: `Assalam o Alaikum! Welcome to ${SITE.name}. How can we help?` },
  ]);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => {
    end.current?.scrollIntoView({ block: "nearest" });
  }, [messages, open]);

  if (path.startsWith("/admin")) return null;

  const send = (question: string, answer = reply(question)) => {
    if (!question.trim()) return;
    setMessages((m) => [...m, { me: true, text: question }, { me: false, text: answer }]);
    setText("");
  };

  return (
    <>
      {open && (
        <section
          aria-label="Chat assistant"
          className="fixed bottom-36 right-4 z-40 flex max-h-[60vh] w-80 max-w-[calc(100vw-2rem)] flex-col border border-hide/30 bg-cream shadow-2xl"
        >
          <header className="flex items-center justify-between bg-hide px-3 py-2 text-cream">
            <span className="font-medium">Help assistant</span>
            <button type="button" aria-label="Close chat" onClick={() => setOpen(false)} className="p-1">
              <X size={18} />
            </button>
          </header>
          <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm" aria-live="polite">
            {messages.map((m, i) => (
              <p key={i} className={`w-fit max-w-[85%] px-3 py-2 ${m.me ? "ml-auto bg-hide text-cream" : "bg-white"}`}>
                {m.text}
              </p>
            ))}
            <div ref={end} />
          </div>
          <div className="flex flex-wrap gap-1 px-3 pb-2">
            {TOPICS.map((t) => (
              <button
                key={t.label}
                type="button"
                onClick={() => send(t.label, t.answer)}
                className="border border-hide/40 px-2 py-1 text-xs"
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="flex border-t border-hide/20">
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send(text)}
              placeholder="Type your question"
              aria-label="Your question"
              maxLength={200}
              className="min-w-0 flex-1 bg-white px-3 py-2 text-sm"
            />
            <button type="button" aria-label="Send" onClick={() => send(text)} className="bg-hide px-3 text-cream">
              <Send size={16} />
            </button>
          </div>
        </section>
      )}
      <button
        type="button"
        aria-label={open ? "Close chat" : "Open chat"}
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="fixed bottom-20 right-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-hide text-cream shadow-lg"
      >
        {open ? <X size={24} /> : <MessageCircle size={24} />}
      </button>
    </>
  );
}
