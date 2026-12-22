// One place to edit your business details. Empty contact values are hidden everywhere on the site.
export const SITE = {
  name: "The Eagle Leathers",
  tagline: "Crafted in Leather. Designed to Last.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  contact: {
    phone: "", // e.g. "0300 1234567"
    whatsapp: "", // digits only with country code, e.g. "923001234567"
    email: "", // e.g. "orders@yourdomain.com"
    address: "", // shop / workshop address (optional)
    hours: "", // e.g. "Mon–Sat, 10am–8pm"
    instagram: "", // full URL
    facebook: "", // full URL
  },
  // DEFAULT policy values: change them to match your real policy. Policy pages use these numbers.
  shipping: { fee: 250, freeOver: 15000, days: "3–5 working days" },
  returns: { days: 7 },
};
