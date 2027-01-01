import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { editStudent } from "@/app/actions";
import { requirePermission } from "@/lib/auth";
import { Shell, Heading, Money } from "@/app/components";
import { calculateBalance } from "@/lib/billing";
export const dynamic = "force-dynamic";
export default async function StudentProfile({ params }: { params: Promise<{ id: string }> }) {
  await requirePermission("students.view");
  const { id } = await params;
  const s = await db.student.findUnique({ where: { id }, include: {
    enrolments: { include: {
      course: true, batch: true,
      payments: { where: { status: "RECORDED" }, orderBy: { paidAt: "desc" } },
      emiPlans: { include: { installments: { orderBy: { sequence: "asc" } } }, orderBy: { createdAt: "desc" } }
    } },
    payments: { orderBy: { paidAt: "desc" } },
    receipts: { orderBy: { createdAt: "desc" } }
  } });
  if (!s) notFound();
  const balances = s.enrolments.map(e => { const paid = e.payments.reduce((a, p) => a + Number(p.amount), 0); const plan = e.emiPlans.find(p => p.active); return { e, paid, summary: calculateBalance(Number(e.agreedFee), Number(e.discount), paid, plan ? Number(plan.interestAmount) : 0), plan }; });
  return <Shell active="/students"><Heading title={s.name} sub={`${s.studentNo} · Admitted ${s.admissionDate.toLocaleDateString("en-IN")}`}><Link className="btn primary" href={`/payments?student=${s.id}`}>Collect fees</Link></Heading><div className="grid split"><form action={editStudent} className="panel form-grid"><h2 className="full">Student details</h2><input type="hidden" name="id" value={s.id}/><div className="field"><label>Full name</label><input className="input" name="name" defaultValue={s.name} required/></div><div className="field"><label>Parent / guardian</label><input className="input" name="guardian" defaultValue={s.guardian || ""}/></div><div className="field"><label>Mobile</label><input className="input" name="phone" defaultValue={s.phone || ""}/></div><div className="field"><label>Alternate mobile</label><input className="input" name="alternatePhone" defaultValue={s.alternatePhone || ""}/></div><div className="field"><label>Email</label><input className="input" name="email" defaultValue={s.email || ""}/></div><div className="field"><label>Date of birth</label><input className="input" name="dateOfBirth" type="date" defaultValue={s.dateOfBirth?.toISOString().slice(0, 10) || ""}/></div><div className="field"><label>Gender</label><input className="input" name="gender" defaultValue={s.gender || ""}/></div><div className="field"><label>Status</label><select className="input" name="status" defaultValue={s.status}><option>ACTIVE</option><option>INACTIVE</option><option>ARCHIVED</option></select></div><div className="field full"><label>Address</label><textarea className="input" name="address" defaultValue={s.address || ""}/></div><div className="field full"><label>Notes</label><textarea className="input" name="notes" defaultValue={s.notes || ""}/></div><button className="btn primary full">Save details</button></form><section className="panel"><h2>Course enrolments</h2>{balances.length ? balances.map(({ e, paid, summary, plan }) => <article key={e.id} style={{ padding: "11px 0", borderBottom: "1px solid var(--line)" }}><b>{e.course.name}</b>{e.batch && <span className="sub"> · {e.batch.name}</span>}<div className="sub" style={{ marginTop: 5 }}>Payable <Money value={summary.totalPayable}/> · Paid <Money value={paid}/> · Balance <b><Money value={summary.outstanding}/></b></div>{plan && <div className="sub">EMI: {plan.installments.filter(i => i.status === "PAID").length}/{plan.installments.length} paid · Next due {plan.installments.find(i => i.status !== "PAID")?.dueDate.toLocaleDateString("en-IN") || "—"}</div>}</article>) : <div className="empty">No course enrolments yet. <Link href="/admissions">Create admission</Link></div>}</section></div><section className="panel" style={{ marginTop: 16 }}><h2>Payment history</h2>{s.payments.length ? <div className="table-wrap" style={{ border: 0 }}><table className="table"><thead><tr><th>Date</th><th>Course</th><th>Amount</th><th>Method</th><th>Status</th><th>Receipt</th></tr></thead><tbody>{s.payments.map(p => { const rec = s.receipts.find(r => r.paymentId === p.id); return <tr key={p.id}><td>{p.paidAt.toLocaleDateString("en-IN")}</td><td>{s.enrolments.find(e => e.id === p.enrolmentId)?.course.name || "Admission"}</td><td><Money value={Number(p.amount)}/></td><td>{p.method.replace("_", " ")}</td><td>{p.status}</td><td>{rec && <Link href={`/receipts/${rec.id}`}>{rec.receiptNo}</Link>}</td></tr>; })}</tbody></table></div> : <div className="empty">No payments recorded.</div>}</section><section className="panel" style={{ marginTop: 16 }}><h2>Receipts</h2>{s.receipts.map(r => <Link key={r.id} href={`/receipts/${r.id}`} style={{ display: "inline-block", marginRight: 12 }}>{r.receiptNo}</Link>)}</section></Shell>;
}


