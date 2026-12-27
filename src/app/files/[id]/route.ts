import { db } from "@/lib/db";

/** Serves uploads. An id never changes its content, so browsers can keep it. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const file = await db().storedFile.findUnique({ where: { id: (await params).id } });
  if (!file) return new Response("Not found", { status: 404 });
  const disposition = file.mime.startsWith("image/") ? "inline" : "attachment";
  return new Response(file.data, {
    headers: {
      "Content-Type": file.mime,
      "Content-Disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(file.name).replace(/['()*]/g, escape)}`,
      // Short for the CV, so a removed file soon stops being served.
      "Cache-Control": file.mime.startsWith("image/") ? "public, max-age=31536000, immutable" : "private, no-cache",
    },
  });
}
