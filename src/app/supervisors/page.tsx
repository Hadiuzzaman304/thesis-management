"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ref, onValue } from "firebase/database";
import { db } from "@/lib/firebase";

interface Supervisor {
  uid: string;
  name: string;
  dept: string;
  designation?: string;
  research?: string[];
  totalSlots: number;
  filledSlots: number;
}

const gradients = [
  "#185FA5,#2a1a6e","#0f6e56,#185FA5","#3B6D11,#0f6e56",
  "#2a1a6e,#a32d2d","#a32d2d,#185FA5","#4a1a6e,#0f6e56",
  "#ba7517,#185FA5","#0f6e56,#2a1a6e","#185FA5,#ba7517",
  "#2a1a6e,#3B6D11","#a32d2d,#4a1a6e","#185FA5,#3B6D11",
];
const initials = (n: string) => n.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
const orbs = [
  { w:380,h:380,bg:"#1a4fa0",top:"-80px",right:"-60px" },
  { w:280,h:280,bg:"#0d6e56",bottom:"-50px",left:"-50px" },
  { w:180,h:180,bg:"#2a1a6e",top:"45%",left:"40%" },
];

export default function SupervisorsPage() {
  const router = useRouter();
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [loading, setLoading]         = useState(true);
  const [search, setSearch]           = useState("");
  const [activeDept, setActiveDept]   = useState("All");
  const [sortBy, setSortBy]           = useState<"name"|"slots">("name");

  useEffect(() => {
    const unsub = onValue(ref(db, "supervisors"), snap => {
      setSupervisors(snap.exists() ? (Object.values(snap.val()) as Supervisor[]) : []);
      setLoading(false);
    });
    return () => unsub();
  }, []);

  const depts    = ["All", ...Array.from(new Set(supervisors.map(s => s.dept))).sort()];
  const filtered = supervisors
    .filter(s =>
      (activeDept === "All" || s.dept === activeDept) &&
      (s.name.toLowerCase().includes(search.toLowerCase()) ||
       s.dept.toLowerCase().includes(search.toLowerCase()) ||
       (s.research ?? []).some(t => t.toLowerCase().includes(search.toLowerCase())) ||
       (s.designation ?? "").toLowerCase().includes(search.toLowerCase()))
    )
    .sort((a,b) => sortBy === "slots"
      ? (b.totalSlots-b.filledSlots) - (a.totalSlots-a.filledSlots)
      : a.name.localeCompare(b.name));

  const available = supervisors.filter(s => s.filledSlots < s.totalSlots).length;
  const totalOpen = supervisors.reduce((a,s) => a + Math.max(0, s.totalSlots-s.filledSlots), 0);

  if (loading) return (
    <div style={{minHeight:"100vh",background:"#04152e",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Outfit',sans-serif"}}>
      <div style={{textAlign:"center"}}>
        <div style={{width:36,height:36,border:"3px solid rgba(255,255,255,0.1)",borderTopColor:"#64aaff",borderRadius:"50%",animation:"spin 0.8s linear infinite",margin:"0 auto 16px"}}/>
        <div style={{fontSize:13,color:"rgba(255,255,255,0.4)"}}>Loading supervisors...</div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:"#04152e",fontFamily:"'Outfit',sans-serif",position:"relative",overflow:"hidden"}}>
      {orbs.map((o,i) => (
        <div key={i} style={{position:"absolute",width:o.w,height:o.h,borderRadius:"50%",background:o.bg,top:o.top,left:(o as any).left,right:(o as any).right,bottom:(o as any).bottom,filter:"blur(90px)",opacity:0.4,pointerEvents:"none"}}/>
      ))}

      {/* Topbar */}
      <div style={{position:"relative",zIndex:10,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"13px 24px",borderBottom:"1px solid rgba(255,255,255,0.08)",background:"rgba(4,21,46,0.6)",backdropFilter:"blur(20px)"}}>
        <button onClick={() => router.back()} style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"rgba(255,255,255,0.5)",cursor:"pointer",background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,padding:"5px 10px",fontFamily:"'Outfit',sans-serif"}}>← Back</button>
        <div style={{fontSize:14,fontWeight:600,color:"#fff"}}>Browse Supervisors</div>
        <div style={{fontSize:11,color:"rgba(255,255,255,0.35)"}}>{filtered.length} shown</div>
      </div>

      <div style={{position:"relative",zIndex:10,padding:20}}>
        {/* Stats */}
        <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:10,marginBottom:18}}>
          {[["👨‍🏫",`${supervisors.length}`,"Total Supervisors"],["✅",`${available}`,"Have Open Slots"],["🏷",`${depts.length-1}`,"Departments"],["💺",`${totalOpen}`,"Slots Available"]].map(([icon,val,lbl]) => (
            <div key={lbl as string} style={{background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.08)",borderRadius:12,padding:"10px 14px",display:"flex",alignItems:"center",gap:10}}>
              <span style={{fontSize:18}}>{icon}</span>
              <div><div style={{fontSize:16,fontWeight:600,color:"#fff"}}>{val}</div><div style={{fontSize:10,color:"rgba(255,255,255,0.35)"}}>{lbl}</div></div>
            </div>
          ))}
        </div>

        {/* Search + Sort */}
        <div style={{display:"flex",gap:10,marginBottom:14}}>
          <div style={{flex:1,display:"flex",alignItems:"center",gap:8,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.12)",borderRadius:12,padding:"10px 14px"}}>
            <span style={{fontSize:13,color:"rgba(255,255,255,0.3)"}}>🔍</span>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, department, research area..." style={{background:"transparent",border:"none",outline:"none",color:"#fff",fontSize:13,fontFamily:"'Outfit',sans-serif",flex:1}}/>
            {search && <span onClick={()=>setSearch("")} style={{color:"rgba(255,255,255,0.3)",cursor:"pointer",fontSize:13}}>✕</span>}
          </div>
          <select value={sortBy} onChange={e=>setSortBy(e.target.value as "name"|"slots")} style={{padding:"0 14px",borderRadius:12,fontSize:12,background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.12)",color:"rgba(255,255,255,0.7)",fontFamily:"'Outfit',sans-serif",cursor:"pointer",outline:"none"}}>
            <option value="name" style={{background:"#04152e"}}>Sort: Name</option>
            <option value="slots" style={{background:"#04152e"}}>Sort: Open Slots</option>
          </select>
        </div>

        {/* Dept pills */}
        <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:18}}>
          {depts.map(d => (
            <button key={d} onClick={()=>setActiveDept(d)} style={{padding:"6px 14px",borderRadius:20,fontSize:11,fontWeight:500,fontFamily:"'Outfit',sans-serif",cursor:"pointer",border:activeDept===d?"1px solid rgba(53,138,221,0.6)":"1px solid rgba(255,255,255,0.1)",background:activeDept===d?"rgba(24,95,165,0.35)":"rgba(255,255,255,0.05)",color:activeDept===d?"#fff":"rgba(255,255,255,0.45)"}}>{d}</button>
          ))}
        </div>

        {/* Grid */}
        {supervisors.length === 0 ? (
          <div style={{textAlign:"center",padding:"4rem",color:"rgba(255,255,255,0.3)",fontSize:14}}>No supervisors registered yet.</div>
        ) : filtered.length === 0 ? (
          <div style={{textAlign:"center",padding:"4rem",color:"rgba(255,255,255,0.3)",fontSize:14}}>No supervisors match &quot;{search}&quot;</div>
        ) : (
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:14}}>
            {filtered.map((s,idx) => {
              const pct  = s.totalSlots ? (s.filledSlots/s.totalSlots)*100 : 0;
              const full = s.filledSlots >= s.totalSlots;
              const grad = gradients[idx % gradients.length];
              return (
                <div key={s.uid} onClick={()=>!full && router.push(`/supervisor/${s.uid}`)}
                  style={{background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:18,padding:16,cursor:full?"not-allowed":"pointer",transition:"border-color 0.2s, transform 0.15s",opacity:full?0.6:1,position:"relative",overflow:"hidden"}}
                  onMouseEnter={e=>{if(!full){e.currentTarget.style.borderColor="rgba(255,255,255,0.3)";e.currentTarget.style.transform="translateY(-2px)"}}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor="rgba(255,255,255,0.1)";e.currentTarget.style.transform="translateY(0)"}}>
                  {full && <div style={{position:"absolute",top:10,right:10,fontSize:9,padding:"2px 8px",borderRadius:20,background:"rgba(226,75,74,0.25)",color:"#f87171"}}>FULL</div>}
                  <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:12}}>
                    <div style={{width:46,height:46,borderRadius:12,flexShrink:0,background:`linear-gradient(135deg,${grad})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:14,fontWeight:700,color:"#fff"}}>{initials(s.name)}</div>
                    <div>
                      <div style={{fontSize:14,fontWeight:600,color:"#fff"}}>{s.name}</div>
                      <div style={{fontSize:10,color:"rgba(255,255,255,0.35)",marginTop:2}}>{s.designation?`${s.designation} · `:""}{s.dept}</div>
                    </div>
                  </div>
                  <div style={{marginBottom:12}}>
                    {(s.research??[]).length>0
                      ?(s.research??[]).slice(0,4).map(t=><span key={t} style={{display:"inline-block",fontSize:9,padding:"2px 8px",borderRadius:20,marginRight:4,marginBottom:4,background:"rgba(24,95,165,0.25)",color:"#64aaff"}}>{t}</span>)
                      :<span style={{fontSize:10,color:"rgba(255,255,255,0.2)"}}>No research areas listed</span>}
                  </div>
                  <div style={{height:4,borderRadius:2,background:"rgba(255,255,255,0.1)",marginBottom:6,overflow:"hidden"}}>
                    <div style={{height:"100%",borderRadius:2,width:`${pct}%`,background:pct>60?"linear-gradient(90deg,#ba7517,#e24b4a)":"linear-gradient(90deg,#185FA5,#5dca6a)",transition:"width 0.4s"}}/>
                  </div>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <span style={{fontSize:10,color:"rgba(255,255,255,0.35)"}}>{s.filledSlots}/{s.totalSlots} slots filled</span>
                    {!full && <span style={{fontSize:10,padding:"2px 8px",borderRadius:20,background:"rgba(39,80,10,0.3)",color:"#a3e08a"}}>{s.totalSlots-s.filledSlots} open</span>}
                  </div>
                  {!full && (
                    <button onClick={e=>{e.stopPropagation();router.push(`/supervisor/${s.uid}`)}} style={{width:"100%",marginTop:14,padding:"9px 0",borderRadius:10,background:"linear-gradient(135deg,#185FA5,#0f6e56)",border:"none",color:"#fff",fontSize:12,fontWeight:500,fontFamily:"'Outfit',sans-serif",cursor:"pointer"}}>
                      View Profile & Select →
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}