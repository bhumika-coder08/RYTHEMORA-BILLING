import Link from "next/link";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/auth";
import { Shell, Heading, Money } from "@/app/components";
import { calculateBalance } from "@/lib/billing";
export const dynamic = "force-dynamic";
export default async function Students({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  await requirePermission("students.view");
  const { q = "" } = await searchParams;
  const where = q ? { OR: [
    { name: { contains: q, mode: "insensitive" as const } },
    { studentNo: { contains: q, mode: "insensitive" as const } },
    { phone: { contains: q } },
    { enrolments: { some: { course: { name: { contains: q, mode: "insensitive" as const } } } } }
  ] } : { status: { not: "ARCHIVED" as const } };
  const rows = await db.student.findMany({ where, include: {
    enrolments: { where: { active: true }, include: { course: true, payments: { where: { status: "RECORDED" } }, emiPlans: { where: { active: true }, take: 1 } } },
    payments: { where: { status: "RECORDED" } }
  }, orderBy: { createdAt: "desc" }, take: 100 });
  return <Shell active="/students"><Heading title="Students" sub="Search records and see course balances"><Link className="btn primary" href="/students/new">＋ Add Student</Link></Heading><form className="toolbar"><input className="input" name="q" defaultValue={q} placeholder="Search name, ID, phone or course"/><button className="btn">Search</button></form><div className="table-wrap"><table className="table"><thead><tr><th>Student</th><th>Student ID</th><th>Phone</th><th>Courses</th><th>Total outstanding</th><th>Status</th></tr></thead><tbody>{rows.map(s => { const outstanding = s.enrolments.reduce((n, e) => n + calculateBalance(Number(e.agreedFee), Number(e.discount), e.payments.reduce((x, p) => x + Number(p.amount), 0), e.emiPlans[0] ? Number(e.emiPlans[0].interestAmount) : 0).outstanding, 0); return <tr key={s.id}><td><Link href={`/students/${s.id}`} style={{ fontWeight: 650, color: "var(--purple)" }}>{s.name}</Link></td><td>{s.studentNo}</td><td>{s.phone || "—"}</td><td>{s.enrolments.map(e => e.course.name).join(", ") || "—"}</td><td><Money value={outstanding}/></td><td><span className="pill">{s.status}</span></td></tr>; })}</tbody></table>{!rows.length && <div className="empty">No matching students.</div>}</div></Shell>;
}
