"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ref, onValue, remove, update, push, set } from "firebase/database";
import { signOut } from "firebase/auth";
import { db, auth } from "@/lib/firebase";

/* ─── Types ─────────────────────────────────────────────── */
interface Student {
  uid: string; name: string; studentId: string;
  dept: string; email: string; batch?: string;
  supervisorId?: string | null; supervisorName?: string | null;
  status: string; createdAt?: number;
}
interface Supervisor {
  uid: string; name: string; supId: string;
  dept: string; email: string; designation?: string;
  research?: string[]; totalSlots: number;
  filledSlots: number; status: string; createdAt?: number;
}
interface Idea {
  id: string; title: string; cat: string;
  supervisor: string; diff: string; status: string;
}
interface Defense {
  id: string; name: string; studentId: string;
  dept: string; title: string; date: string; status: string;
}
interface Notif {
  id: string; color: string; text: string; time: string; read: boolean;
}

/* ─── Helpers ───────────────────────────────────────────── */
const glass = {
  background:"rgba(255,255,255,0.05)",
  border:"1px solid rgba(255,255,255,0.09)",
  borderRadius:16, overflow:"hidden" as const, marginBottom:14,
};

const statusStyle = (s: string) => ({
  Matched:   { bg:"rgba(39,80,10,0.3)",   color:"#a3e08a" },
  matched:   { bg:"rgba(39,80,10,0.3)",   color:"#a3e08a" },
  Pending:   { bg:"rgba(226,75,74,0.2)",  color:"#f87171" },
  pending:   { bg:"rgba(226,75,74,0.2)",  color:"#f87171" },
  Reviewing: { bg:"rgba(186,117,23,0.2)", color:"#f5c34a" },
  Active:    { bg:"rgba(39,80,10,0.3)",   color:"#a3e08a" },
  active:    { bg:"rgba(39,80,10,0.3)",   color:"#a3e08a" },
  Draft:     { bg:"rgba(186,117,23,0.2)", color:"#f5c34a" },
  Scheduled: { bg:"rgba(24,95,165,0.3)",  color:"#64aaff" },
  Approved:  { bg:"rgba(39,80,10,0.3)",   color:"#a3e08a" },
  Rejected:  { bg:"rgba(226,75,74,0.2)",  color:"#f87171" },
}[s] ?? { bg:"rgba(255,255,255,0.1)", color:"#fff" });

const initials = (name: string) =>
  name.split(" ").map(w => w[0]).join("").slice(0,2).toUpperCase();

const navItems = [
  { icon:"📊", label:"Dashboard",    section:"overview"   },
  { icon:"🔔", label:"Notifications",badge:0, section:"overview" },
  { icon:"👤", label:"Students",     section:"management" },
  { icon:"👨‍🏫", label:"Supervisors",  section:"management" },
  { icon:"💡", label:"Project Ideas",section:"management" },
  { icon:"📋", label:"Title Defense",section:"management" },
  { icon:"📨", label:"Send Mail",    section:"system"     },
  { icon:"⚙️", label:"Settings",    section:"system"     },
];

/* ─── Dashboard Panel ───────────────────────────────────── */
function PanelDashboard({ students, supervisors }: { students: Student[]; supervisors: Supervisor[] }) {
  const matched   = students.filter(s => s.supervisorId).length;
  const unmatched = students.length - matched;
  const matchPct  = students.length ? Math.round((matched / students.length) * 100) : 0;

  const deptNames = ["CSE","SWE","IT","EEE","BBA"];
  const deptStats = deptNames.map(d => {
    const total   = students.filter(s => s.dept === d).length;
    const done    = students.filter(s => s.dept === d && s.supervisorId).length;
    const pct     = total ? Math.round((done / total) * 100) : 0;
    const grad    = pct >= 60 ? "#185FA5,#5dca6a" : pct >= 40 ? "#ba7517,#f5c34a" : "#a32d2d,#e24b4a";
    return { name:d, pct, grad };
  });

  return (
    <>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:18 }}>
        {[
          { icon:"👤", val:students.length,    lbl:"Total Students",  trend:`${students.length}`,  tBg:"rgba(39,80,10,0.3)",   tC:"#a3e08a", iB:"rgba(24,95,165,0.3)"  },
          { icon:"👨‍🏫", val:supervisors.length, lbl:"Supervisors",     trend:`${supervisors.length}`,tBg:"rgba(39,80,10,0.3)",   tC:"#a3e08a", iB:"rgba(13,110,86,0.3)"  },
          { icon:"🔗", val:matched,             lbl:"Matched Pairs",   trend:`${matchPct}%`,        tBg:"rgba(186,117,23,0.2)", tC:"#f5c34a", iB:"rgba(186,117,23,0.3)" },
          { icon:"⏳", val:unmatched,           lbl:"Unmatched",       trend:"Pending",             tBg:"rgba(226,75,74,0.2)",  tC:"#f87171", iB:"rgba(226,75,74,0.2)"  },
        ].map(s => (
          <div key={s.lbl} style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:14, padding:14 }}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
              <div style={{ width:32, height:32, borderRadius:8, background:s.iB, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>{s.icon}</div>
              <span style={{ fontSize:10, padding:"2px 7px", borderRadius:20, background:s.tBg, color:s.tC }}>{s.trend}</span>
            </div>
            <div style={{ fontSize:22, fontWeight:600, color:"#fff", marginBottom:2 }}>{s.val}</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{s.lbl}</div>
          </div>
        ))}
      </div>

      {/* Recent Students */}
      <div style={glass}>
        <div style={{ padding:"14px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
          <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>Recent Students</div>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>{["Student","ID","Dept","Supervisor","Status"].map(h => (
              <th key={h} style={{ fontSize:10, textTransform:"uppercase", letterSpacing:"0.5px", color:"rgba(255,255,255,0.3)", textAlign:"left", padding:"8px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)", fontWeight:500 }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {students.slice(0,5).map((s,i) => {
              const st = statusStyle(s.status);
              return (
                <tr key={i}>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.8)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <span style={{ width:26, height:26, borderRadius:7, background:"linear-gradient(135deg,#185FA5,#2a1a6e)", display:"inline-flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:600, color:"#fff", marginRight:8, verticalAlign:"middle" }}>{initials(s.name)}</span>
                    {s.name}
                  </td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.35)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{s.studentId}</td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.7)",  padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{s.dept}</td>
                  <td style={{ fontSize:12, color: s.supervisorName ? "#64aaff" : "rgba(255,255,255,0.25)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{s.supervisorName ?? "—"}</td>
                  <td style={{ fontSize:12, padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <span style={{ fontSize:9, padding:"2px 8px", borderRadius:20, background:st.bg, color:st.color }}>{s.status}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {students.length === 0 && <div style={{ padding:"2rem", textAlign:"center", color:"rgba(255,255,255,0.3)", fontSize:13 }}>No students registered yet.</div>}
      </div>

      {/* Bottom grid */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <div style={glass}>
          <div style={{ padding:"14px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>Supervisor Slots Overview</div>
          </div>
          <div style={{ padding:"14px 16px" }}>
            {supervisors.slice(0,5).map((sv,i) => {
              const pct = sv.totalSlots ? Math.round((sv.filledSlots / sv.totalSlots) * 100) : 0;
              const grad = pct > 60 ? "#ba7517,#e24b4a" : "#185FA5,#5dca6a";
              return (
                <div key={i} style={{ marginBottom: i < 4 ? 12 : 0 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <span style={{ fontSize:11, color:"rgba(255,255,255,0.45)" }}>{sv.name}</span>
                    <span style={{ fontSize:11, color:"#fff", fontWeight:500 }}>{sv.filledSlots}/{sv.totalSlots}</span>
                  </div>
                  <div style={{ height:5, borderRadius:3, background:"rgba(255,255,255,0.08)", overflow:"hidden" }}>
                    <div style={{ height:"100%", borderRadius:3, width:`${pct}%`, background:`linear-gradient(90deg,${grad})` }} />
                  </div>
                </div>
              );
            })}
            {supervisors.length === 0 && <div style={{ color:"rgba(255,255,255,0.3)", fontSize:12 }}>No supervisors yet.</div>}
          </div>
        </div>

        <div style={glass}>
          <div style={{ padding:"14px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>Matching Progress by Dept</div>
          </div>
          <div style={{ padding:"14px 16px" }}>
            {deptStats.map((d,i) => (
              <div key={d.name} style={{ marginBottom: i < deptStats.length-1 ? 12 : 0 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:11, color:"rgba(255,255,255,0.45)" }}>{d.name}</span>
                  <span style={{ fontSize:11, color:"#fff", fontWeight:500 }}>{d.pct}%</span>
                </div>
                <div style={{ height:5, borderRadius:3, background:"rgba(255,255,255,0.08)", overflow:"hidden" }}>
                  <div style={{ height:"100%", borderRadius:3, width:`${d.pct}%`, background:`linear-gradient(90deg,${d.grad})` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── Students Panel ─────────────────────────────────────── */
function PanelStudents({ students }: { students: Student[] }) {
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const statuses = ["All","pending","matched","Reviewing"];

  const filtered = students.filter(s =>
    (filter === "All" || s.status === filter) &&
    (s.name.toLowerCase().includes(search.toLowerCase()) ||
     s.studentId?.includes(search) ||
     s.dept?.toLowerCase().includes(search.toLowerCase()))
  );

  const removeStudent = async (uid: string) => {
    if (!confirm("Remove this student?")) return;
    await remove(ref(db, `students/${uid}`));
    await remove(ref(db, `users/${uid}`));
  };

  return (
    <>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Students ({filtered.length})</div>
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:12 }}>
        <div style={{ flex:1, display:"flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:10, padding:"8px 12px" }}>
          <span style={{ fontSize:12, color:"rgba(255,255,255,0.3)" }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, ID, dept..." style={{ background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", flex:1 }} />
        </div>
        {statuses.map(s => (
          <button key={s} onClick={() => setFilter(s)} style={{ padding:"6px 12px", borderRadius:10, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", border: filter===s ? "1px solid rgba(53,138,221,0.6)" : "1px solid rgba(255,255,255,0.1)", background: filter===s ? "rgba(24,95,165,0.35)" : "rgba(255,255,255,0.05)", color: filter===s ? "#fff" : "rgba(255,255,255,0.45)" }}>{s}</button>
        ))}
      </div>

      <div style={glass}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>{["Student","ID","Dept","Email","Supervisor","Status","Actions"].map(h=>(
              <th key={h} style={{ fontSize:10, textTransform:"uppercase", letterSpacing:"0.5px", color:"rgba(255,255,255,0.3)", textAlign:"left", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)", fontWeight:500 }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.map((s,i) => {
              const st = statusStyle(s.status);
              return (
                <tr key={i}>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.8)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <span style={{ width:26, height:26, borderRadius:7, background:"linear-gradient(135deg,#185FA5,#2a1a6e)", display:"inline-flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:600, color:"#fff", marginRight:8, verticalAlign:"middle" }}>{initials(s.name)}</span>
                    {s.name}
                  </td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.35)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{s.studentId}</td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.7)",  padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{s.dept}</td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.5)",  padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{s.email}</td>
                  <td style={{ fontSize:12, color: s.supervisorName ? "#64aaff" : "rgba(255,255,255,0.25)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{s.supervisorName ?? "—"}</td>
                  <td style={{ fontSize:12, padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <span style={{ fontSize:9, padding:"2px 8px", borderRadius:20, background:st.bg, color:st.color }}>{s.status}</span>
                  </td>
                  <td style={{ fontSize:12, padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <button onClick={() => removeStudent(s.uid)} style={{ padding:"3px 9px", borderRadius:6, fontSize:10, fontFamily:"'Outfit',sans-serif", cursor:"pointer", border:"none", background:"rgba(226,75,74,0.2)", color:"#f87171" }}>Remove</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ padding:"2rem", textAlign:"center", color:"rgba(255,255,255,0.3)", fontSize:13 }}>No students found.</div>}
      </div>
    </>
  );
}

/* ─── Supervisors Panel ──────────────────────────────────── */
function PanelSupervisors({ supervisors }: { supervisors: Supervisor[] }) {
  const [search, setSearch] = useState("");

  const filtered = supervisors.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.dept?.toLowerCase().includes(search.toLowerCase()) ||
    s.research?.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  const removeSup = async (uid: string) => {
    if (!confirm("Remove this supervisor?")) return;
    await remove(ref(db, `supervisors/${uid}`));
    await remove(ref(db, `users/${uid}`));
  };

  return (
    <>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Supervisors ({filtered.length})</div>
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:12 }}>
        <div style={{ flex:1, display:"flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:10, padding:"8px 12px" }}>
          <span style={{ fontSize:12, color:"rgba(255,255,255,0.3)" }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search by name, dept, research area..." style={{ background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", flex:1 }} />
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:12 }}>
        {filtered.map(s => {
          const pct = s.totalSlots ? Math.round((s.filledSlots / s.totalSlots) * 100) : 0;
          return (
            <div key={s.uid} style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:14, padding:14 }}>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                <div style={{ width:40, height:40, borderRadius:10, background:"linear-gradient(135deg,#185FA5,#0f6e56)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"#fff", flexShrink:0 }}>{initials(s.name)}</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>{s.name}</div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginTop:2 }}>{s.designation} · {s.dept}</div>
                </div>
                <button onClick={() => removeSup(s.uid)} style={{ fontSize:10, padding:"2px 8px", borderRadius:6, background:"rgba(226,75,74,0.2)", color:"#f87171", border:"none", cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>Remove</button>
              </div>
              <div style={{ marginBottom:8 }}>
                {(s.research ?? []).map(t=>(
                  <span key={t} style={{ display:"inline-block", fontSize:9, padding:"2px 7px", borderRadius:20, marginRight:4, marginBottom:3, background:"rgba(24,95,165,0.25)", color:"#64aaff" }}>{t}</span>
                ))}
              </div>
              <div style={{ height:4, borderRadius:2, background:"rgba(255,255,255,0.1)", marginBottom:5, overflow:"hidden" }}>
                <div style={{ height:"100%", borderRadius:2, width:`${pct}%`, background: pct>60 ? "linear-gradient(90deg,#ba7517,#e24b4a)" : "linear-gradient(90deg,#185FA5,#5dca6a)" }} />
              </div>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{s.filledSlots}/{s.totalSlots} slots filled · {s.totalSlots - s.filledSlots} open</div>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginTop:3 }}>{s.email}</div>
            </div>
          );
        })}
        {filtered.length === 0 && <div style={{ color:"rgba(255,255,255,0.3)", fontSize:12, padding:"2rem 0" }}>No supervisors registered yet.</div>}
      </div>
    </>
  );
}

/* ─── Project Ideas Panel ────────────────────────────────── */
function PanelProjectIdeas() {
  const [list, setList]     = useState<Idea[]>([]);
  const [search, setSearch] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [newIdea, setNewIdea] = useState({ title:"", cat:"ML", supervisor:"", diff:"Medium", status:"Draft" });

  useEffect(() => {
    const unsub = onValue(ref(db, "ideas"), snap => {
      if (snap.exists()) {
        const data = snap.val();
        setList(Object.entries(data).map(([id, v]: any) => ({ id, ...v })));
      } else setList([]);
    });
    return () => unsub();
  }, []);

  const filtered = list.filter(i =>
    i.title.toLowerCase().includes(search.toLowerCase()) ||
    i.cat.toLowerCase().includes(search.toLowerCase()) ||
    i.supervisor.toLowerCase().includes(search.toLowerCase())
  );

  const deleteIdea = async (id: string) => {
    await remove(ref(db, `ideas/${id}`));
  };

  const toggleStatus = async (id: string, current: string) => {
    await update(ref(db, `ideas/${id}`), { status: current === "Active" ? "Draft" : "Active" });
  };

  const addIdea = async () => {
    if (!newIdea.title) return;
    const newRef = push(ref(db, "ideas"));
    await set(newRef, { ...newIdea, createdAt: Date.now() });
    setNewIdea({ title:"", cat:"ML", supervisor:"", diff:"Medium", status:"Draft" });
    setAddOpen(false);
  };

  return (
    <>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Project Ideas ({filtered.length})</div>
        <button onClick={() => setAddOpen(v=>!v)} style={{ padding:"6px 14px", borderRadius:8, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", background:"linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", color:"#fff" }}>+ Add Idea</button>
      </div>

      {addOpen && (
        <div style={{ ...glass, padding:16, marginBottom:14 }}>
          <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>New Project Idea</div>
          <input value={newIdea.title} onChange={e=>setNewIdea({...newIdea,title:e.target.value})} placeholder="Idea title..." style={{ width:"100%", marginBottom:10, padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box" }} />
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:10, marginBottom:10 }}>
            <select value={newIdea.cat} onChange={e=>setNewIdea({...newIdea,cat:e.target.value})} style={{ padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none" }}>
              {["ML","IoT","Web Dev","Blockchain","Security","Data Science","Mobile App"].map(c=><option key={c} value={c} style={{background:"#04152e"}}>{c}</option>)}
            </select>
            <select value={newIdea.diff} onChange={e=>setNewIdea({...newIdea,diff:e.target.value})} style={{ padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none" }}>
              {["Beginner","Medium","Advanced"].map(d=><option key={d} value={d} style={{background:"#04152e"}}>{d}</option>)}
            </select>
            <input value={newIdea.supervisor} onChange={e=>setNewIdea({...newIdea,supervisor:e.target.value})} placeholder="Supervisor name" style={{ padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none" }} />
          </div>
          <div style={{ display:"flex", gap:8 }}>
            <button onClick={addIdea} style={{ padding:"7px 16px", borderRadius:8, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", background:"linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", color:"#fff" }}>Add</button>
            <button onClick={() => setAddOpen(false)} style={{ padding:"7px 14px", borderRadius:8, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.6)" }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={{ display:"flex", gap:8, marginBottom:12 }}>
        <div style={{ flex:1, display:"flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:10, padding:"8px 12px" }}>
          <span style={{ fontSize:12, color:"rgba(255,255,255,0.3)" }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search ideas..." style={{ background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", flex:1 }} />
        </div>
      </div>

      <div style={glass}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>{["Title","Category","Difficulty","Supervisor","Status","Actions"].map(h=>(
              <th key={h} style={{ fontSize:10, textTransform:"uppercase", letterSpacing:"0.5px", color:"rgba(255,255,255,0.3)", textAlign:"left", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)", fontWeight:500 }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.map(idea => {
              const st = statusStyle(idea.status);
              return (
                <tr key={idea.id}>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.8)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)", maxWidth:200 }}>{idea.title}</td>
                  <td style={{ fontSize:12, color:"#64aaff",               padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{idea.cat}</td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.6)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{idea.diff}</td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.6)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{idea.supervisor}</td>
                  <td style={{ fontSize:12, padding:"10px 16px",           borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <span style={{ fontSize:9, padding:"2px 8px", borderRadius:20, background:st.bg, color:st.color }}>{idea.status}</span>
                  </td>
                  <td style={{ fontSize:12, padding:"10px 16px",           borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ display:"flex", gap:5 }}>
                      <button onClick={() => toggleStatus(idea.id, idea.status)} style={{ padding:"3px 9px", borderRadius:6, fontSize:10, fontFamily:"'Outfit',sans-serif", cursor:"pointer", border:"none", background:"rgba(24,95,165,0.25)", color:"#64aaff" }}>{idea.status==="Active"?"Archive":"Publish"}</button>
                      <button onClick={() => deleteIdea(idea.id)} style={{ padding:"3px 9px", borderRadius:6, fontSize:10, fontFamily:"'Outfit',sans-serif", cursor:"pointer", border:"none", background:"rgba(226,75,74,0.2)", color:"#f87171" }}>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ padding:"2rem", textAlign:"center", color:"rgba(255,255,255,0.3)", fontSize:13 }}>No ideas yet. Add one above!</div>}
      </div>
    </>
  );
}

/* ─── Title Defense Panel ────────────────────────────────── */
function PanelTitleDefense() {
  const [list, setList]     = useState<Defense[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const statuses = ["All","Scheduled","Pending","Approved","Rejected"];

  useEffect(() => {
    const unsub = onValue(ref(db, "titleDefense"), snap => {
      if (snap.exists()) {
        const data = snap.val();
        setList(Object.entries(data).map(([id, v]: any) => ({ id, ...v })));
      } else setList([]);
    });
    return () => unsub();
  }, []);

  const filtered = list.filter(t =>
    (filter==="All" || t.status===filter) &&
    (t.name.toLowerCase().includes(search.toLowerCase()) ||
     t.title.toLowerCase().includes(search.toLowerCase()))
  );

  const updateStatus = async (id: string, status: string) => {
    await update(ref(db, `titleDefense/${id}`), { status });
  };

  return (
    <>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Title Defense Registrations ({filtered.length})</div>
      </div>

      <div style={{ display:"flex", gap:8, marginBottom:12 }}>
        <div style={{ flex:1, display:"flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:10, padding:"8px 12px" }}>
          <span style={{ fontSize:12, color:"rgba(255,255,255,0.3)" }}>🔍</span>
          <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search students or thesis title..." style={{ background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", flex:1 }} />
        </div>
        {statuses.map(s=>(
          <button key={s} onClick={()=>setFilter(s)} style={{ padding:"6px 12px", borderRadius:10, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", border: filter===s ? "1px solid rgba(53,138,221,0.6)" : "1px solid rgba(255,255,255,0.1)", background: filter===s ? "rgba(24,95,165,0.35)" : "rgba(255,255,255,0.05)", color: filter===s ? "#fff" : "rgba(255,255,255,0.45)" }}>{s}</button>
        ))}
      </div>

      <div style={glass}>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>{["Student","ID","Dept","Thesis Title","Date","Status","Actions"].map(h=>(
              <th key={h} style={{ fontSize:10, textTransform:"uppercase", letterSpacing:"0.5px", color:"rgba(255,255,255,0.3)", textAlign:"left", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)", fontWeight:500 }}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.map((t,i)=>{
              const st = statusStyle(t.status);
              return (
                <tr key={i}>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.8)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{t.name}</td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.35)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{t.studentId}</td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.7)",  padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{t.dept}</td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.7)",  padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)", maxWidth:220 }}>{t.title}</td>
                  <td style={{ fontSize:12, color:"rgba(255,255,255,0.5)",  padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{t.date}</td>
                  <td style={{ padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <span style={{ fontSize:9, padding:"2px 8px", borderRadius:20, background:st.bg, color:st.color }}>{t.status}</span>
                  </td>
                  <td style={{ padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <div style={{ display:"flex", gap:5 }}>
                      <button onClick={() => updateStatus(t.id,"Approved")} style={{ padding:"3px 9px", borderRadius:6, fontSize:10, fontFamily:"'Outfit',sans-serif", cursor:"pointer", border:"none", background:"rgba(39,80,10,0.3)", color:"#a3e08a" }}>Approve</button>
                      <button onClick={() => updateStatus(t.id,"Rejected")} style={{ padding:"3px 9px", borderRadius:6, fontSize:10, fontFamily:"'Outfit',sans-serif", cursor:"pointer", border:"none", background:"rgba(226,75,74,0.2)", color:"#f87171" }}>Reject</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {filtered.length === 0 && <div style={{ padding:"2rem", textAlign:"center", color:"rgba(255,255,255,0.3)", fontSize:13 }}>No title defense registrations yet.</div>}
      </div>
    </>
  );
}

/* ─── Notifications Panel ────────────────────────────────── */
function PanelNotifications() {
  const [items, setItems]       = useState<Notif[]>([]);
  const [composeOpen, setComposeOpen] = useState(false);
  const [msg, setMsg]           = useState({ title:"", body:"", type:"info" });

  useEffect(() => {
    const unsub = onValue(ref(db, "notifications"), snap => {
      if (snap.exists()) {
        const data = snap.val();
        setItems(Object.entries(data).map(([id, v]: any) => ({ id, ...v })).reverse());
      } else setItems([]);
    });
    return () => unsub();
  }, []);

  const typeColors: Record<string,{dot:string}> = {
    info:    { dot:"#64aaff" },
    warning: { dot:"#f5c34a" },
    success: { dot:"#5dca6a" },
    error:   { dot:"#f87171" },
  };

  const markRead = async (id: string) => {
    await update(ref(db, `notifications/${id}`), { read: true });
  };

  const deleteNotif = async (id: string) => {
    await remove(ref(db, `notifications/${id}`));
  };

  const sendNotif = async () => {
    if (!msg.title) return;
    const newRef = push(ref(db, "notifications"));
    await set(newRef, {
      color: typeColors[msg.type].dot,
      text:  msg.title + (msg.body ? " — " + msg.body : ""),
      time:  "Just now",
      read:  false,
      createdAt: Date.now(),
    });
    setMsg({ title:"", body:"", type:"info" });
    setComposeOpen(false);
  };

  const unread = items.filter(n => !n.read).length;

  return (
    <>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Notifications ({unread} unread)</div>
        <div style={{ display:"flex", gap:8 }}>
          <button onClick={() => items.forEach(n => markRead(n.id))} style={{ padding:"6px 12px", borderRadius:8, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.6)" }}>Mark all read</button>
          <button onClick={() => setComposeOpen(v=>!v)} style={{ padding:"6px 12px", borderRadius:8, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", background:"linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", color:"#fff" }}>+ New Notification</button>
        </div>
      </div>

      {composeOpen && (
        <div style={{ ...glass, padding:16, marginBottom:16 }}>
          <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>Broadcast Notification</div>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:10 }}>
            <input value={msg.title} onChange={e=>setMsg({...msg,title:e.target.value})} placeholder="Title..." style={{ padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none" }} />
            <select value={msg.type} onChange={e=>setMsg({...msg,type:e.target.value})} style={{ padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none" }}>
              {["info","success","warning","error"].map(t=><option key={t} value={t} style={{background:"#04152e"}}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}
            </select>
          </div>
          <textarea value={msg.body} onChange={e=>setMsg({...msg,body:e.target.value})} placeholder="Body (optional)..." rows={2} style={{ width:"100%", padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none", resize:"vertical", boxSizing:"border-box" }} />
          <div style={{ display:"flex", gap:8, marginTop:10 }}>
            <button onClick={sendNotif} style={{ padding:"7px 16px", borderRadius:8, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", background:"linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", color:"#fff" }}>Send</button>
            <button onClick={() => setComposeOpen(false)} style={{ padding:"7px 14px", borderRadius:8, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"rgba(255,255,255,0.6)" }}>Cancel</button>
          </div>
        </div>
      )}

      <div style={glass}>
        {items.length === 0 && <div style={{ padding:"2rem", textAlign:"center", color:"rgba(255,255,255,0.3)", fontSize:13 }}>No notifications yet.</div>}
        {items.map((n,i) => (
          <div key={n.id} style={{ display:"flex", alignItems:"flex-start", gap:12, padding:"12px 16px", borderBottom: i < items.length-1 ? "1px solid rgba(255,255,255,0.06)" : "none", background: n.read ? "transparent" : "rgba(255,255,255,0.02)" }}>
            <div style={{ width:8, height:8, borderRadius:"50%", background:n.color, flexShrink:0, marginTop:5 }} />
            <div style={{ flex:1 }}>
              <div style={{ fontSize:12, color: n.read ? "rgba(255,255,255,0.45)" : "rgba(255,255,255,0.8)", lineHeight:1.5 }}>{n.text}</div>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.2)", marginTop:3 }}>{n.time}</div>
            </div>
            <div style={{ display:"flex", gap:6, flexShrink:0 }}>
              {!n.read && <button onClick={() => markRead(n.id)} style={{ fontSize:10, padding:"2px 8px", borderRadius:6, background:"rgba(24,95,165,0.25)", color:"#64aaff", border:"none", cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>Mark read</button>}
              <button onClick={() => deleteNotif(n.id)} style={{ fontSize:10, padding:"2px 8px", borderRadius:6, background:"rgba(226,75,74,0.2)", color:"#f87171", border:"none", cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}

/* ─── Send Mail Panel ────────────────────────────────────── */
function PanelSendMail() {
  const [form, setForm]   = useState({ to:"all", customTo:"", subject:"", body:"", priority:"normal" });
  const [sent, setSent]   = useState<{to:string;subject:string;time:string}[]>([]);
  const [sending, setSending] = useState(false);

  const handleSend = () => {
    if (!form.subject || !form.body) return;
    setSending(true);
    setTimeout(() => {
      setSent([{ to: form.to==="custom" ? form.customTo : form.to, subject:form.subject, time:"Just now" }, ...sent]);
      setForm({ to:"all", customTo:"", subject:"", body:"", priority:"normal" });
      setSending(false);
    }, 800);
  };

  return (
    <>
      <div style={{ fontSize:14, fontWeight:600, color:"#fff", marginBottom:14 }}>Send Mail</div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 }}>
        <div>
          <div style={{ ...glass, padding:16 }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>Compose</div>
            <div style={{ marginBottom:10 }}>
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5 }}>To</div>
              <select value={form.to} onChange={e=>setForm({...form,to:e.target.value})} style={{ width:"100%", padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none" }}>
                <option value="all" style={{background:"#04152e"}}>All Students</option>
                <option value="unmatched" style={{background:"#04152e"}}>Unmatched Students</option>
                <option value="supervisors" style={{background:"#04152e"}}>All Supervisors</option>
                <option value="custom" style={{background:"#04152e"}}>Custom Email</option>
              </select>
              {form.to==="custom" && <input value={form.customTo} onChange={e=>setForm({...form,customTo:e.target.value})} placeholder="Enter email address..." style={{ width:"100%", marginTop:8, padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box" }} />}
            </div>
            <div style={{ marginBottom:10 }}>
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5 }}>Subject</div>
              <input value={form.subject} onChange={e=>setForm({...form,subject:e.target.value})} placeholder="Email subject..." style={{ width:"100%", padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box" }} />
            </div>
            <div style={{ marginBottom:10 }}>
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5 }}>Priority</div>
              <select value={form.priority} onChange={e=>setForm({...form,priority:e.target.value})} style={{ width:"100%", padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none" }}>
                {["normal","high","urgent"].map(p=><option key={p} value={p} style={{background:"#04152e"}}>{p.charAt(0).toUpperCase()+p.slice(1)}</option>)}
              </select>
            </div>
            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5 }}>Body</div>
              <textarea value={form.body} onChange={e=>setForm({...form,body:e.target.value})} rows={6} placeholder="Write your message here..." style={{ width:"100%", padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none", resize:"vertical", boxSizing:"border-box" }} />
            </div>
            <button onClick={handleSend} disabled={sending} style={{ width:"100%", padding:"10px", borderRadius:10, fontSize:12, fontFamily:"'Outfit',sans-serif", cursor:"pointer", background: sending ? "rgba(255,255,255,0.1)" : "linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", color:"#fff", fontWeight:500 }}>
              {sending ? "Sending..." : "📨 Send Email"}
            </button>
          </div>
        </div>
        <div>
          <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>Sent History</div>
          {sent.length === 0
            ? <div style={{ color:"rgba(255,255,255,0.3)", fontSize:12 }}>No emails sent yet.</div>
            : sent.map((s,i) => (
              <div key={i} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)", borderRadius:12, padding:12, marginBottom:8 }}>
                <div style={{ fontSize:12, fontWeight:500, color:"#fff", marginBottom:4 }}>{s.subject}</div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>To: {s.to} · {s.time}</div>
              </div>
            ))
          }
        </div>
      </div>
    </>
  );
}

/* ─── Settings Panel ─────────────────────────────────────── */
function PanelSettings() {
  const [settings, setSettings] = useState({
    selectionOpen: true, selectionDeadline: "2024-12-20",
    titleDefenseOpen: false, titleDeadline: "2024-12-15",
    maxStudentsPerSup: 5, allowLateSelect: false,
    requireProfileComplete: true, portalName: "DIU Thesis Portal",
    semesterLabel: "Spring 2025",
  });
  const [saved, setSaved] = useState(false);

  const save = async () => {
    await update(ref(db, "settings"), settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <>
      <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>System Settings</div>
        <button onClick={save} style={{ padding:"6px 16px", borderRadius:8, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", background: saved ? "rgba(39,80,10,0.5)" : "linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", color: saved ? "#a3e08a" : "#fff" }}>
          {saved ? "✓ Saved!" : "Save Changes"}
        </button>
      </div>
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>
        <div style={{ ...glass, padding:16 }}>
          <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>Portal Configuration</div>
          {[
            { label:"Portal Name", key:"portalName" as const },
            { label:"Current Semester", key:"semesterLabel" as const },
          ].map(item => (
            <div key={item.key} style={{ marginBottom:12 }}>
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5 }}>{item.label}</div>
              <input value={settings[item.key]} onChange={e=>setSettings({...settings,[item.key]:e.target.value})} style={{ width:"100%", padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box" }} />
            </div>
          ))}
          <div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5 }}>Max Students per Supervisor</div>
            <input type="number" value={settings.maxStudentsPerSup} onChange={e=>setSettings({...settings,maxStudentsPerSup:parseInt(e.target.value)||5})} min={1} max={20} style={{ width:"100%", padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box" }} />
          </div>
        </div>
        <div style={{ ...glass, padding:16 }}>
          <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>Windows & Deadlines</div>
          {[
            { label:"Supervisor Selection Open",         key:"selectionOpen" as const },
            { label:"Title Defense Window Open",          key:"titleDefenseOpen" as const },
            { label:"Allow Late Supervisor Selection",    key:"allowLateSelect" as const },
            { label:"Require Complete Profile to Select", key:"requireProfileComplete" as const },
          ].map(item => (
            <div key={item.key} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
              <span style={{ fontSize:12, color:"rgba(255,255,255,0.6)" }}>{item.label}</span>
              <div onClick={() => setSettings({...settings,[item.key]:!settings[item.key]})} style={{ width:36, height:20, borderRadius:10, cursor:"pointer", transition:"background 0.2s", background: settings[item.key] ? "linear-gradient(135deg,#185FA5,#5dca6a)" : "rgba(255,255,255,0.12)", position:"relative" }}>
                <div style={{ position:"absolute", top:3, width:14, height:14, borderRadius:"50%", background:"#fff", transition:"left 0.2s", left: settings[item.key] ? 19 : 3 }} />
              </div>
            </div>
          ))}
          <div style={{ marginBottom:12 }}>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5 }}>Selection Deadline</div>
            <input type="date" value={settings.selectionDeadline} onChange={e=>setSettings({...settings,selectionDeadline:e.target.value})} style={{ width:"100%", padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box" }} />
          </div>
          <div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5 }}>Title Defense Deadline</div>
            <input type="date" value={settings.titleDeadline} onChange={e=>setSettings({...settings,titleDeadline:e.target.value})} style={{ width:"100%", padding:"8px 12px", borderRadius:8, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box" }} />
          </div>
        </div>
      </div>
    </>
  );
}

/* ─── Root ───────────────────────────────────────────────── */
export default function AdminPanel() {
  const router = useRouter();
  const [active, setActive]           = useState("Dashboard");
  const [students, setStudents]       = useState<Student[]>([]);
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [adminName, setAdminName]     = useState("Admin");

  // Load students from Firebase
  useEffect(() => {
    const unsub = onValue(ref(db, "students"), snap => {
      if (snap.exists()) {
        const data = snap.val();
        setStudents(Object.values(data) as Student[]);
      } else setStudents([]);
    });
    return () => unsub();
  }, []);

  // Load supervisors from Firebase
  useEffect(() => {
    const unsub = onValue(ref(db, "supervisors"), snap => {
      if (snap.exists()) {
        const data = snap.val();
        setSupervisors(Object.values(data) as Supervisor[]);
      } else setSupervisors([]);
    });
    return () => unsub();
  }, []);

  // Load unread notification count
  useEffect(() => {
    const unsub = onValue(ref(db, "notifications"), snap => {
      if (snap.exists()) {
        const data = snap.val();
        const count = Object.values(data).filter((n: any) => !n.read).length;
        setUnreadCount(count);
      } else setUnreadCount(0);
    });
    return () => unsub();
  }, []);

  // Load admin name
  useEffect(() => {
    const user = auth.currentUser;
    if (user) {
      const unsub = onValue(ref(db, `users/${user.uid}`), snap => {
        if (snap.exists()) setAdminName(snap.val().name ?? "Admin");
      });
      return () => unsub();
    }
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.push("/");
  };

  const pageTitle: Record<string,string> = {
    Dashboard:"Dashboard Overview", Notifications:"Notifications",
    Students:"Student Management",  Supervisors:"Supervisor Management",
    "Project Ideas":"Project Ideas", "Title Defense":"Title Defense",
    "Send Mail":"Send Mail",         Settings:"System Settings",
  };

  return (
    <div style={{ minHeight:"100vh", background:"#04152e", fontFamily:"'Outfit',sans-serif", position:"relative", overflow:"hidden", display:"flex" }}>

      {[{w:360,h:360,bg:"#1a4fa0",top:"-80px",right:"-60px"},{w:280,h:280,bg:"#0d6e56",bottom:"-50px",left:"-50px"},{w:180,h:180,bg:"#4a1a6e",top:"40%",left:"30%"}]
        .map((o,i) => <div key={i} style={{ position:"absolute", width:o.w, height:o.h, borderRadius:"50%", background:o.bg, top:o.top, left:(o as any).left, right:(o as any).right, bottom:(o as any).bottom, filter:"blur(90px)", opacity:0.35, pointerEvents:"none" }} />)}

      {/* Sidebar */}
      <div style={{ position:"relative", zIndex:10, width:200, flexShrink:0, background:"rgba(255,255,255,0.04)", borderRight:"1px solid rgba(255,255,255,0.08)", display:"flex", flexDirection:"column", padding:"18px 12px" }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"0 4px", marginBottom:24 }}>
          <div style={{ width:28, height:28, borderRadius:7, background:"linear-gradient(135deg,#1a7a60,#185FA5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:700, color:"#fff" }}>DIU</div>
          <div>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>Admin</div>
            <div style={{ fontSize:9, color:"rgba(255,255,255,0.3)" }}>Control Panel</div>
          </div>
        </div>

        {["overview","management","system"].map(section => (
          <div key={section}>
            <div style={{ fontSize:9, textTransform:"uppercase", letterSpacing:"0.8px", color:"rgba(255,255,255,0.25)", padding:"0 8px", margin:"14px 0 6px" }}>{section}</div>
            {navItems.filter(n => n.section === section).map(n => (
              <div key={n.label} onClick={() => setActive(n.label)}
                style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 10px", borderRadius:10, fontSize:12, marginBottom:2, cursor:"pointer", background: active === n.label ? "rgba(24,95,165,0.3)" : "transparent", border: active === n.label ? "1px solid rgba(53,138,221,0.3)" : "1px solid transparent", color: active === n.label ? "#fff" : "rgba(255,255,255,0.45)" }}>
                <span style={{ fontSize:13, width:18, textAlign:"center" }}>{n.icon}</span>
                {n.label}
                {n.label === "Notifications" && unreadCount > 0 && (
                  <span style={{ marginLeft:"auto", fontSize:9, padding:"2px 6px", borderRadius:20, background:"rgba(226,75,74,0.3)", color:"#f87171" }}>{unreadCount}</span>
                )}
              </div>
            ))}
          </div>
        ))}

        {/* Bottom — admin info + logout only (no back to dashboard) */}
        <div style={{ marginTop:"auto", borderTop:"1px solid rgba(255,255,255,0.07)", paddingTop:12 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 6px", marginBottom:6 }}>
            <div style={{ width:28, height:28, borderRadius:8, background:"linear-gradient(135deg,#185FA5,#0f6e56)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:600, color:"#fff" }}>
              {adminName.charAt(0).toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize:11, fontWeight:500, color:"#fff" }}>{adminName}</div>
              <div style={{ fontSize:9, color:"rgba(255,255,255,0.3)" }}>Super Admin</div>
            </div>
          </div>
          <button onClick={handleLogout} style={{ width:"100%", padding:"7px 10px", borderRadius:8, fontSize:11, fontFamily:"'Outfit',sans-serif", cursor:"pointer", background:"rgba(226,75,74,0.15)", border:"1px solid rgba(226,75,74,0.25)", color:"#f87171", textAlign:"left" }}>
            🚪 Sign Out
          </button>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>
        <div style={{ position:"relative", zIndex:10, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"12px 24px", borderBottom:"1px solid rgba(255,255,255,0.08)", background:"rgba(4,21,46,0.5)", backdropFilter:"blur(16px)" }}>
          <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>{pageTitle[active]}</div>
          <div style={{ display:"flex", gap:8, alignItems:"center" }}>
            <span style={{ fontSize:12, color:"rgba(255,255,255,0.35)" }}>
              {students.length} students · {supervisors.length} supervisors
            </span>
          </div>
        </div>

        <div style={{ position:"relative", zIndex:10, padding:"16px 24px", overflowY:"auto", flex:1 }}>
          {active === "Dashboard"     && <PanelDashboard students={students} supervisors={supervisors} />}
          {active === "Notifications" && <PanelNotifications />}
          {active === "Students"      && <PanelStudents students={students} />}
          {active === "Supervisors"   && <PanelSupervisors supervisors={supervisors} />}
          {active === "Project Ideas" && <PanelProjectIdeas />}
          {active === "Title Defense" && <PanelTitleDefense />}
          {active === "Send Mail"     && <PanelSendMail />}
          {active === "Settings"      && <PanelSettings />}
        </div>
      </div>
    </div>
  );
}