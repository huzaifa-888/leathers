import type { Metadata } from "next";
import Prose from "@/components/Prose";
import TrackForm from "@/components/TrackForm";

export const metadata: Metadata = { title: "Track your order" };

export default async function Page({ searchParams }: { searchParams: Promise<{ id?: string }> }) {
  const id = (await searchParams).id ?? "";
  return (
    <Prose
      title="Track your order"
      intro="Enter your order number and the phone number you used at checkout."
    >
      <TrackForm initialId={/^EL-[0-9A-F]{8}$/.test(id) ? id : ""} />
    </Prose>
  );
}
