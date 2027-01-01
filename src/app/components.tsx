import Link from "next/link";
import { currentUser, requirePermission } from "@/lib/auth";
import { db } from "@/lib/db";
import { redirect } from "next/navigation";
import { logout } from "@/app/actions";
const links = [["/","Dashboard","⌂",""],["/students","Students","♙","students.view"],["/admissions","Admissions","＋","admissions.manage"],["/courses","Courses & Classes","▤","courses.manage"],["/payments","Fees & Payments","₹","payments.view"],["/receipts","Receipts","▧","receipts.view"],["/shared","Shared Data / Records","▣","shared.view"],["/reports","Reports","◷","reports.view"],["/teaching","My Classes","▣","teaching.view"],["/settings","Settings","⚙","settings.manage"]] as const;
export async function Shell({children,active}:{children:React.ReactNode;active:string}){
 const user=await currentUser();if(!user)redirect("/login");
 const required=links.find(x=>x[0]===active)?.[3];if(required)await requirePermission(required);
 const rows=await db.instituteSetting.findMany({where:{key:{in:["navLabels","customTabs","navHidden","navOrder"]}}});
 const setting=(key:string)=>rows.find(r=>r.key===key)?.value;
 const labels=(setting("navLabels")&&typeof setting("navLabels")==="object"&&!Array.isArray(setting("navLabels"))?setting("navLabels"):{}) as Record<string,string>;
 const hidden=Array.isArray(setting("navHidden"))?setting("navHidden") as string[]:[];
 const order=Array.isArray(setting("navOrder"))?setting("navOrder") as string[]:[];
 const custom=Array.isArray(setting("customTabs"))?setting("customTabs") as {id:string;label:string}[]:[];
 const permitted=await Promise.all(links.map(async link=>{if(!link[3])return link;try{await requirePermission(link[3]);return link;}catch{return null;}}));
 const visible=permitted.filter((x):x is (typeof links)[number]=>Boolean(x)&&!hidden.includes(x![0])).sort((a,b)=>{const ai=order.indexOf(a[0]),bi=order.indexOf(b[0]);return (ai<0?100:ai)-(bi<0?100:bi);});
 return <div className="shell"><aside className="sidebar"><div className="brand">RHYTHEMORA<small>Institute management</small></div><nav className="nav">{visible.map(([href,label,icon])=><Link key={href} href={href} className={active===href?"active":""} data-icon={icon}><span>{labels[href]||label}</span></Link>)}{custom.map(t=><Link key={t.id} href={`/shared?category=${encodeURIComponent(t.label)}`} className="" data-icon="▧"><span>{t.label}</span></Link>)}</nav><div className="side-bottom">{user.name}<br/>{user.role}</div></aside><main className="main"><header className="topbar"><strong>{active==="/"?"Good day":"Rhythemora"}</strong><div style={{display:"flex",alignItems:"center",gap:12}}><span className="sub">{user.name}</span><form action={logout}><button className="btn">Sign out</button></form></div></header><div className="content">{children}</div></main></div>;
}
export function Heading({title,sub,children}:{title:string;sub?:string;children?:React.ReactNode}){return <div className="title-row"><div><h1>{title}</h1>{sub&&<div className="sub">{sub}</div>}</div>{children}</div>}
export function Money({value}:{value:number|string|{toString():string}}){return <span className="amount">₹{Number(value).toLocaleString("en-IN",{minimumFractionDigits:2,maximumFractionDigits:2})}</span>}



