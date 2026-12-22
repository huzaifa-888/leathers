import type { Metadata } from "next";
import Link from "next/link";
import Prose from "@/components/Prose";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Privacy policy" };

export default function Page() {
  return (
    <Prose title="Privacy policy" intro={`How ${SITE.name} handles your personal information.`}>
      <h2>What we collect</h2>
      <ul>
        <li>
          When you order: name, mobile number, address, city, optional email, postal code and order notes.
        </li>
        <li>When you subscribe: your email address.</li>
        <li>Your cart is stored only in your own browser.</li>
      </ul>
      <h2>How we use it</h2>
      <p>
        We use your details to confirm, pack, deliver and support your order, and to send you updates if you
        asked for them. We do not sell your information.
      </p>
      <h2>Who sees it</h2>
      <p>Only our team and the courier who delivers your order (for name, phone and address).</p>
      <h2>How we protect it</h2>
      <p>Orders are sent over an encrypted connection and stored on our server with restricted access.</p>
      <h2>Your choices</h2>
      <p>
        You can ask us to correct or delete your information, or to remove you from our newsletter, at any
        time through the <Link href="/contact">contact page</Link>.
      </p>
      <h2>Changes</h2>
      <p>We may update this policy and will post the latest version on this page.</p>
    </Prose>
  );
}
