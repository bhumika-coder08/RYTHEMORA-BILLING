import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { createFirstOwner } from "@/app/actions";
export const dynamic = "force-dynamic";
export default async function Setup() {
  if (await db.user.count()) redirect("/login");
  return <main style={{ minHeight: "100vh", display: "grid", placeItems: "center", padding: 20 }}><section className="panel" style={{ width: "min(460px,100%)", padding: 30 }}><div className="brand" style={{ padding: "0 0 20px" }}>RHYTHEMORA<small>First owner setup</small></div><h1 style={{ fontSize: 22 }}>Create the owner account</h1><p className="sub">This setup form is available only while the database has no user accounts.</p><form action={createFirstOwner} className="grid" style={{ marginTop: 20 }}><div className="field"><label>Owner name</label><input className="input" name="name" required/></div><div className="field"><label>Email</label><input className="input" name="email" type="email" required/></div><div className="field"><label>Password (at least 12 characters)</label><input className="input" name="password" type="password" minLength={12} required/></div><button className="btn primary">Create owner and sign in</button></form></section></main>;
}
