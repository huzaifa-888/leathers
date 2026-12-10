import type { Metadata } from "next";
import Link from "next/link";
import Prose from "@/components/Prose";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Contact us" };

export default function Page() {
  const c = SITE.contact;
  const n = c.whatsapp.replace(/\D/g, "");
  const any = c.phone || n || c.email || c.address;
  return (
    <Prose title="Contact us" intro="Questions about sizing, an order or a product? We're happy to help.">
      {any ? (
        <ul className="!list-none !pl-0">
          {n && (
            <li>
              <strong>WhatsApp:</strong>{" "}
              <a href={`https://wa.me/${n}`} target="_blank" rel="noopener noreferrer">
                Message us
              </a>
            </li>
          )}
          {c.phone && (
            <li>
              <strong>Phone:</strong> <a href={`tel:${c.phone.replace(/\s/g, "")}`}>{c.phone}</a>
            </li>
          )}
          {c.email && (
            <li>
              <strong>Email:</strong> <a href={`mailto:${c.email}`}>{c.email}</a>
            </li>
          )}
          {c.address && (
            <li>
              <strong>Address:</strong> {c.address}
            </li>
          )}
          {c.hours && (
            <li>
              <strong>Hours:</strong> {c.hours}
            </li>
          )}
        </ul>
      ) : (
        <p>
          Contact details are coming soon. Meanwhile, place your order online and we will call you to confirm
          it.
        </p>
      )}
      <p>
        For an existing order, you can also <Link href="/track">track it here</Link>.
      </p>
    </Prose>
  );
}
