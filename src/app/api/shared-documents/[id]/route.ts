import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";

export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePermission("shared.view");
  const { id } = await params;
  const file = await db.sharedDocument.findUnique({ where: { id } });
  if (!file) return new Response("Not found", { status: 404 });
  const safeName = file.fileName.replace(/[\r\n"\\]/g, "_");
  return new Response(Buffer.from(file.content), { headers: { "Content-Type": file.mimeType, "Content-Length": String(file.size), "Content-Disposition": `attachment; filename="${safeName}"`, "Cache-Control": "private, no-store" } });
}
