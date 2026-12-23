import { serveImage } from "@/lib/store";

// Photos are referenced as /uploads/<id>.webp. Local-file mode streams them from disk; Supabase mode redirects to the Storage CDN.
export async function GET(_req: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  if (!/^[0-9a-f]{16}\.(?:webp|jpg|png)$/.test(name)) return new Response("Not found", { status: 404 });
  return serveImage(name);
}
