import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";

export const runtime = "nodejs";
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  await requirePermission("receipts.view");
  const { id } = await params;
  const receipt = await db.receipt.findUnique({ where: { id }, include: { student: true, payment: true } });
  if (!receipt) return new Response("Receipt not found", { status: 404 });
  const snapshot = receipt.snapshot as Record<string, any>;
  const settings = await db.instituteSetting.findMany({ where: { key: { in: ["instituteName", "address", "phone", "email"] } } });
  const savedInfo = Object.fromEntries(settings.map(s => [s.key, s.value]));
  const info = { ...savedInfo, ...(snapshot.institute || {}) };
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([595.28, 841.89]);
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const purple = rgb(0.42, 0.29, 0.65);
  const text = (value: unknown) => String(value ?? "");
  const amount = Number(snapshot.amount ?? snapshot.amountReceived ?? receipt.payment?.amount ?? 0);
  const lines: [string, string][] = [
    ["Receipt number", receipt.receiptNo], ["Receipt type", receipt.type.replaceAll("_", " ")],
    ["Student", receipt.student.name], ["Student ID", receipt.student.studentNo],
    ["Parent / guardian", receipt.student.guardian || "—"], ["Course(s)", Array.isArray(snapshot.courses) ? snapshot.courses.map(c => c.name).join(", ") : text(snapshot.course || "—")],
    ["Payment date", text(snapshot.paymentDate || snapshot.createdAt || receipt.createdAt.toLocaleDateString("en-IN"))],
    ["Payment method", text(snapshot.method || receipt.payment?.method || "—").replaceAll("_", " ")],
    ["Total payable", `INR ${Number(snapshot.totalPayable ?? amount).toFixed(2)}`],
    ["Previously paid", `INR ${Number(snapshot.previousPaid || 0).toFixed(2)}`],
    ["Amount received", `INR ${amount.toFixed(2)}`], ["Remaining balance", `INR ${Number(snapshot.balance || 0).toFixed(2)}`],
    ["Description", text(snapshot.remarks || receipt.payment?.remarks || receipt.type.replaceAll("_", " "))]
  ];
  page.drawText(text(info.instituteName || "RHYTHEMORA"), { x: 48, y: 780, size: 24, font: bold, color: purple });
  page.drawText(text(info.address || "Institute fee receipt"), { x: 48, y: 755, size: 10, font: regular, color: rgb(0.36, 0.35, 0.4) });
  page.drawText([info.phone, info.email].filter(Boolean).join("  ·  "), { x: 48, y: 738, size: 9, font: regular, color: rgb(0.36, 0.35, 0.4) });
  page.drawLine({ start: { x: 48, y: 720 }, end: { x: 547, y: 720 }, thickness: 2, color: purple });
  let y = 690;
  for (const [label, value] of lines) {
    page.drawText(label, { x: 48, y, size: 10, font: regular, color: rgb(0.36, 0.35, 0.4) });
    page.drawText(value.slice(0, 70), { x: 220, y, size: 11, font: label === "Amount received" ? bold : regular, color: label === "Amount received" ? purple : rgb(0.16, 0.14, 0.2) });
    y -= 34;
  }
  page.drawLine({ start: { x: 395, y: 145 }, end: { x: 547, y: 145 }, thickness: 1, color: rgb(0.45, 0.45, 0.45) });
  page.drawText("Authorised signature", { x: 412, y: 129, size: 9, font: regular, color: rgb(0.36, 0.35, 0.4) });
  page.drawText("Thank you for your payment.", { x: 48, y: 110, size: 10, font: regular, color: rgb(0.36, 0.35, 0.4) });
  const bytes = await pdf.save();
  return new Response(Buffer.from(bytes), { headers: { "Content-Type": "application/pdf", "Content-Disposition": `attachment; filename="${receipt.receiptNo}.pdf"`, "Cache-Control": "private, no-store" } });
}
