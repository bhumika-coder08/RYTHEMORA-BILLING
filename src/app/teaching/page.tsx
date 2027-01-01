import { db } from "@/lib/db";
import { currentUser, requirePermission } from "@/lib/auth";
import { Shell, Heading } from "@/app/components";
export const dynamic = "force-dynamic";
export default async function Teaching() {
  await requirePermission("teaching.view");
  const user = await currentUser();
  if (!user) throw new Error("UNAUTHORIZED");
  const batches = await db.batch.findMany({ where: user.role === "TEACHER" ? { teacherUserId: user.id, active: true } : { active: true }, include: { course: true, enrolments: { where: { active: true }, include: { student: true }, orderBy: { student: { name: "asc" } } } }, orderBy: [{ course: { name: "asc" } }, { name: "asc" }] });
  return <Shell active="/teaching"><Heading title="My Classes" sub="Student rosters for the batches assigned to your account"/>{batches.length ? <div className="grid" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(320px,1fr))" }}>{batches.map(batch => <section className="panel" key={batch.id}><h2>{batch.course.name} · {batch.name}</h2><p className="sub">{batch.timing || "Timing not set"}{batch.instructor ? ` · ${batch.instructor}` : ""}</p><div className="table-wrap" style={{ border: 0 }}><table className="table"><thead><tr><th>Student</th><th>Student ID</th></tr></thead><tbody>{batch.enrolments.map(e => <tr key={e.id}><td>{e.student.name}</td><td>{e.student.studentNo}</td></tr>)}</tbody></table>{!batch.enrolments.length && <div className="empty">No active students in this batch.</div>}</div></section>)}</div> : <section className="panel"><div className="empty">No batches are assigned yet. Ask the owner to assign classes in Settings → Staff accounts and permissions.</div></section>}</Shell>;
}
