import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { csvEscape } from "@/lib/billing";
import { buildCollectionXlsx } from "@/lib/xlsx";
export const runtime = "nodejs";
export async function GET(request: Request) {
  await requirePermission("reports.view");
  const url = new URL(request.url), format = url.searchParams.get("format") === "xlsx" ? "xlsx" : "csv";
  const fromText = url.searchParams.get("from"), toText = url.searchParams.get("to");
  const from = fromText ? new Date(`${fromText}T00:00:00`) : undefined, to = toText ? new Date(`${toText}T23:59:59.999`) : undefined;
  if ((from && Number.isNaN(from.valueOf())) || (to && Number.isNaN(to.valueOf()))) return new Response("Invalid date range", { status: 400 });
  const payments = await db.payment.findMany({ where: { status: "RECORDED", paidAt: { ...(from ? { gte: from } : {}), ...(to ? { lte: to } : {}) } }, include: { student: true, enrolment: { include: { course: true } }, receipt: true }, orderBy: { paidAt: "asc" } });
  const headers = ["Date", "Student", "Student ID", "Course", "Method", "Amount (INR)", "Reference", "Receipt"];
  const values = payments.map(p => [p.paidAt.toLocaleDateString("en-IN"), p.student.name, p.student.studentNo, p.enrolment?.course.name || "Admission", p.method, Number(p.amount), p.reference || "", p.receipt?.receiptNo || ""]);
  const filename = `rhythemora-collections-${fromText || "all"}-${toText || "dates"}`;
  if (format === "csv") {
    const rows = [headers.map(csvEscape).join(","), ...values.map(row => row.map(value => { const raw = String(value ?? ""); return csvEscape(/^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw); }).join(","))];
    return new Response(`\uFEFF${rows.join("\r\n")}`, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="${filename}.csv"`, "Cache-Control": "private, no-store" } });
  }
  const bytes = buildCollectionXlsx(headers, values.flat());
  return new Response(Buffer.from(bytes), { headers: { "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", "Content-Disposition": `attachment; filename="${filename}.xlsx"`, "Cache-Control": "private, no-store" } });
}
