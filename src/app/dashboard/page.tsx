"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { ref, onValue, get } from "firebase/database";
import { auth, db } from "@/lib/firebase";

/* ─── Types ─────────────────────────────────────────────── */
interface StudentProfile {
  uid: string;
  name: string;
  studentId: string;
  dept: string;
  email: string;
  batch?: string;
  supervisorId?: string | null;
  supervisorName?: string | null;
  status: string;
}

interface Supervisor {
  uid: string;
  name: string;
  dept: string;
  research?: string[];
  totalSlots: number;
  filledSlots: number;
}

interface Idea {
  id: string;
  title: string;
  cat: string;
  supervisor: string;
  status: string;
}

interface Notification {
  id: string;
  color: string;
  text: string;
  time: string;
  read: boolean;
}

/* ─── Helpers ────────────────────────────────────────────── */
const orbs = [
  { w:400, h:400, bg:"#1a4fa0", top:"-100px", right:"-80px" },
  { w:300, h:300, bg:"#0d6e56", bottom:"-60px", left:"-60px" },
  { w:200, h:200, bg:"#2a1a6e", top:"45%",     left:"40%"   },
];

const gradients = [
  "#185FA5,#2a1a6e",
  "#0f6e56,#185FA5",
  "#3B6D11,#0f6e56",
  "#2a1a6e,#a32d2d",
  "#a32d2d,#185FA5",
  "#4a1a6e,#0f6e56",
];

const initials = (name: string) =>
  name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();

/* ─── Component ──────────────────────────────────────────── */
export default function Dashboard() {
  const router = useRouter();

  const [student, setStudent]             = useState<StudentProfile | null>(null);
  const [supervisors, setSupervisors]     = useState<Supervisor[]>([]);
  const [ideas, setIdeas]                 = useState<Idea[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading]             = useState(true);
  const [search, setSearch]               = useState("");
  const [notifOpen, setNotifOpen]         = useState(false);

  /* ── Auth guard + load student profile ── */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) { router.replace("/"); return; }

      const snap = await get(ref(db, `users/${user.uid}`));
      if (!snap.exists() || snap.val().role !== "student") {
        await signOut(auth);
        router.replace("/");
        return;
      }
      setStudent({ uid: user.uid, ...snap.val() });
      setLoading(false);
    });
    return () => unsub();
  }, [router]);

  /* ── Load supervisors realtime ── */
  useEffect(() => {
    const unsub = onValue(ref(db, "supervisors"), (snap) => {
      if (snap.exists()) setSupervisors(Object.values(snap.val()) as Supervisor[]);
      else setSupervisors([]);
    });
    return () => unsub();
  }, []);

  /* ── Load active ideas realtime ── */
  useEffect(() => {
    const unsub = onValue(ref(db, "ideas"), (snap) => {
      if (snap.exists()) {
        const list = Object.entries(snap.val())
          .map(([id, v]: any) => ({ id, ...v }))
          .filter((i: Idea) => i.status === "Active");
        setIdeas(list);
      } else setIdeas([]);
    });
    return () => unsub();
  }, []);

  /* ── Load notifications realtime ── */
  useEffect(() => {
    const unsub = onValue(ref(db, "notifications"), (snap) => {
      if (snap.exists()) {
        const list = Object.entries(snap.val())
          .map(([id, v]: any) => ({ id, ...v }))
          .sort((a: any, b: any) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
        setNotifications(list);
      } else setNotifications([]);
    });
    return () => unsub();
  }, []);

  const handleLogout = async () => { await signOut(auth); router.push("/"); };

  /* ── Derived ── */
  const q = search.toLowerCase();
  const filteredSupervisors = supervisors.filter(s =>
    s.name.toLowerCase().includes(q) ||
    s.dept.toLowerCase().includes(q) ||
    s.research?.some(t => t.toLowerCase().includes(q))
  );
  const filteredIdeas = search.trim()
    ? ideas.filter(i =>
        i.title.toLowerCase().includes(q) ||
        i.cat.toLowerCase().includes(q) ||
        i.supervisor.toLowerCase().includes(q))
    : [];

  const isMatched         = student?.status === "matched";
  const hasPendingRequest = !!(student?.supervisorId && student?.status === "pending");
  const hasSupervisor     = isMatched;
  const unreadCount       = notifications.filter(n => !n.read).length;
  const supervisorPct     = isMatched ? 100 : hasPendingRequest ? 50 : 0;
  const openSlots      = supervisors.reduce((a, s) => a + Math.max(0, s.totalSlots - s.filledSlots), 0);

  /* ── Loading ── */
  if (loading) return (
    <div style={{ minHeight:"100vh", background:"#04152e", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Outfit',sans-serif" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ width:36, height:36, border:"3px solid rgba(255,255,255,0.1)", borderTopColor:"#64aaff", borderRadius:"50%", animation:"spin 0.8s linear infinite", margin:"0 auto 16px" }} />
        <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)" }}>Loading dashboard...</div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  return (
    <div style={{ minHeight:"100vh", background:"#04152e", fontFamily:"'Outfit',sans-serif", position:"relative", overflow:"hidden" }}>

      {orbs.map((o, i) => (
        <div key={i} style={{
          position:"absolute", width:o.w, height:o.h, borderRadius:"50%",
          background:o.bg, top:o.top,
          left:(o as any).left, right:(o as any).right, bottom:(o as any).bottom,
          filter:"blur(90px)", opacity:0.45, pointerEvents:"none",
        }} />
      ))}

      {/* Topbar */}
      <div style={{
        position:"relative", zIndex:10, display:"flex", alignItems:"center",
        justifyContent:"space-between", padding:"14px 24px",
        borderBottom:"1px solid rgba(255,255,255,0.08)",
        background:"rgba(4,21,46,0.6)", backdropFilter:"blur(20px)",
      }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:30, height:30, borderRadius:8, background:"linear-gradient(135deg,#1a7a60,#185FA5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:600, color:"#fff" }}>DIU</div>
          <div>
            <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Thesis Portal</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>Daffodil International University</div>
          </div>
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:10, position:"relative" }}>
          {/* Bell */}
          <div onClick={() => setNotifOpen(v => !v)} style={{ width:32, height:32, borderRadius:10, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", display:"flex", alignItems:"center", justifyContent:"center", position:"relative", cursor:"pointer" }}>
            🔔
            {unreadCount > 0 && (
              <div style={{ position:"absolute", top:5, right:5, width:7, height:7, borderRadius:"50%", background:"#f87171", border:"1.5px solid #04152e" }} />
            )}
          </div>

          {notifOpen && (
            <div style={{ position:"absolute", top:42, right:40, width:300, background:"rgba(4,21,46,0.97)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:14, padding:14, zIndex:100, backdropFilter:"blur(20px)", boxShadow:"0 8px 40px rgba(0,0,0,0.6)" }}>
              <div style={{ fontSize:12, fontWeight:600, color:"#fff", marginBottom:10 }}>
                Notifications {unreadCount > 0 && <span style={{ fontSize:10, color:"#f87171", marginLeft:5 }}>({unreadCount} new)</span>}
              </div>
              {notifications.length === 0
                ? <div style={{ fontSize:12, color:"rgba(255,255,255,0.3)", padding:"8px 0" }}>No notifications yet.</div>
                : notifications.slice(0, 5).map((n, i) => (
                  <div key={n.id} style={{ display:"flex", gap:8, padding:"8px 0", borderBottom: i < 4 ? "1px solid rgba(255,255,255,0.06)" : "none", opacity: n.read ? 0.5 : 1 }}>
                    <div style={{ width:7, height:7, borderRadius:"50%", background:n.color, flexShrink:0, marginTop:4 }} />
                    <div>
                      <div style={{ fontSize:11, color:"rgba(255,255,255,0.7)", lineHeight:1.5 }}>{n.text}</div>
                      <div style={{ fontSize:10, color:"rgba(255,255,255,0.25)", marginTop:2 }}>{n.time}</div>
                    </div>
                  </div>
                ))
              }
            </div>
          )}

          {/* Avatar */}
          <div style={{ width:32, height:32, borderRadius:10, background:"linear-gradient(135deg,#185FA5,#0f6e56)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:600, color:"#fff" }}>
            {student ? initials(student.name) : "?"}
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ position:"relative", zIndex:10, display:"grid", gridTemplateColumns:"1fr 280px", gap:16, padding:20 }}>

        {/* LEFT */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Welcome + Search */}
          <div>
            <div style={{ fontSize:20, fontWeight:600, color:"#fff", marginBottom:3 }}>
              Good morning, {student?.name?.split(" ")[0]} 👋
            </div>
            <div style={{ fontSize:12, color:"rgba(255,255,255,0.35)", marginBottom:14 }}>
              {hasSupervisor ? `Your supervisor: ${student?.supervisorName}` : hasPendingRequest ? `⏳ Pending approval from ${student?.supervisorName}` : "You haven't selected a supervisor yet."}
            </div>

            <div style={{ display:"flex", alignItems:"center", gap:8, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:12, padding:"10px 14px" }}>
              <span style={{ color:"rgba(255,255,255,0.3)", fontSize:13 }}>🔍</span>
              <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search supervisors, topics, project ideas..."
                style={{ background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif", flex:1 }} />
              {search && <span onClick={() => setSearch("")} style={{ color:"rgba(255,255,255,0.3)", cursor:"pointer", fontSize:13 }}>✕</span>}
            </div>

            {/* Ideas search results */}
            {filteredIdeas.length > 0 && search.trim() && (
              <div style={{ marginTop:6, background:"rgba(4,21,46,0.97)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:12, overflow:"hidden" }}>
                <div style={{ fontSize:10, textTransform:"uppercase", letterSpacing:"0.6px", color:"rgba(255,255,255,0.3)", padding:"8px 14px 4px", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
                  💡 Project Ideas — {filteredIdeas.length} match{filteredIdeas.length !== 1 ? "es" : ""}
                </div>
                {filteredIdeas.slice(0, 5).map((idea, i) => (
                  <div key={idea.id} onClick={() => router.push("/ideas")}
                    style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"9px 14px", cursor:"pointer", borderBottom: i < Math.min(filteredIdeas.length, 5) - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}
                    onMouseEnter={e => (e.currentTarget.style.background="rgba(255,255,255,0.05)")}
                    onMouseLeave={e => (e.currentTarget.style.background="transparent")}>
                    <div>
                      <div style={{ fontSize:12, color:"rgba(255,255,255,0.8)", lineHeight:1.4 }}>{idea.title}</div>
                      <div style={{ fontSize:10, color:"rgba(255,255,255,0.3)", marginTop:2 }}>{idea.cat} · {idea.supervisor}</div>
                    </div>
                    <span style={{ fontSize:10, color:"#64aaff", flexShrink:0, marginLeft:8 }}>View →</span>
                  </div>
                ))}
                {filteredIdeas.length > 5 && (
                  <div onClick={() => router.push("/ideas")} style={{ padding:"8px 14px", fontSize:11, color:"#64aaff", cursor:"pointer", borderTop:"1px solid rgba(255,255,255,0.06)", textAlign:"center" }}>
                    +{filteredIdeas.length - 5} more — see all ideas →
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Stats */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
            {[
              { icon:"👨‍🏫", val:`${supervisors.length}`, lbl:"Supervisors",  badge:"View all",  bc:"rgba(24,95,165,0.25)",  tc:"#64aaff", ic:"rgba(24,95,165,0.3)",   onClick:() => router.push("/supervisors") },
              { icon:"✅",   val:`${openSlots}`,          lbl:"Slots Open",   badge:"Available", bc:"rgba(39,80,10,0.3)",    tc:"#a3e08a", ic:"rgba(13,110,86,0.3)",   onClick:() => router.push("/supervisors") },
              { icon:"💡",   val:`${ideas.length}`,       lbl:"Active Ideas", badge:"Explore",   bc:"rgba(186,117,23,0.25)", tc:"#f5c34a", ic:"rgba(186,117,23,0.3)",  onClick:() => router.push("/ideas") },
            ].map(s => (
              <div key={s.lbl} onClick={s.onClick}
                style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:16, padding:16, cursor:"pointer", transition:"border-color 0.2s" }}
                onMouseEnter={e => (e.currentTarget.style.borderColor="rgba(255,255,255,0.25)")}
                onMouseLeave={e => (e.currentTarget.style.borderColor="rgba(255,255,255,0.1)")}>
                <div style={{ width:32, height:32, borderRadius:8, background:s.ic, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:10, fontSize:14 }}>{s.icon}</div>
                <div style={{ fontSize:22, fontWeight:600, color:"#fff" }}>{s.val}</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:2 }}>{s.lbl}</div>
                <span style={{ display:"inline-block", fontSize:10, padding:"2px 8px", borderRadius:20, marginTop:6, background:s.bc, color:s.tc }}>{s.badge}</span>
              </div>
            ))}
          </div>

          {/* Supervisors */}
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Available Supervisors</div>
              <div onClick={() => router.push("/supervisors")} style={{ fontSize:11, color:"rgba(100,170,255,0.7)", cursor:"pointer" }}>See all →</div>
            </div>

            {supervisors.length === 0 ? (
              <div style={{ textAlign:"center", padding:"2rem", color:"rgba(255,255,255,0.3)", fontSize:13 }}>No supervisors registered yet.</div>
            ) : filteredSupervisors.length === 0 ? (
              <div style={{ textAlign:"center", padding:"2rem", color:"rgba(255,255,255,0.3)", fontSize:13 }}>No supervisors match &quot;{search}&quot;</div>
            ) : (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:12 }}>
                {filteredSupervisors.slice(0, 4).map((s, idx) => {
                  const grad = gradients[idx % gradients.length];
                  const pct  = s.totalSlots ? (s.filledSlots / s.totalSlots) : 0;
                  return (
                    <div key={s.uid} onClick={() => router.push(`/supervisor/${s.uid}`)}
                      style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:16, padding:14, cursor:"pointer", transition:"border-color 0.2s" }}
                      onMouseEnter={e => (e.currentTarget.style.borderColor="rgba(255,255,255,0.25)")}
                      onMouseLeave={e => (e.currentTarget.style.borderColor="rgba(255,255,255,0.1)")}>
                      <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                        <div style={{ width:38, height:38, borderRadius:10, background:`linear-gradient(135deg,${grad})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:600, color:"#fff", flexShrink:0 }}>{initials(s.name)}</div>
                        <div>
                          <div style={{ fontSize:13, fontWeight:500, color:"#fff" }}>{s.name}</div>
                          <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginTop:1 }}>{s.dept}</div>
                        </div>
                      </div>
                      <div style={{ height:4, borderRadius:2, background:"rgba(255,255,255,0.1)", marginBottom:6, overflow:"hidden" }}>
                        <div style={{ height:"100%", borderRadius:2, width:`${pct * 100}%`, background: pct > 0.6 ? "linear-gradient(90deg,#ba7517,#e24b4a)" : "linear-gradient(90deg,#185FA5,#5dca6a)" }} />
                      </div>
                      <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:6 }}>{s.filledSlots} / {s.totalSlots} slots filled</div>
                      <div>
                        {(s.research ?? []).slice(0, 3).map(t => (
                          <span key={t} style={{ display:"inline-block", fontSize:9, padding:"2px 7px", borderRadius:20, marginRight:3, background:"rgba(24,95,165,0.25)", color:"#64aaff" }}>{t}</span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Progress */}
          <div style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:16, padding:16 }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>My Progress</div>
            {[
              { lbl:"Profile Complete",    val:80,            grad:"#185FA5,#5dca6a" },
              { lbl: isMatched ? "Supervisor Assigned" : hasPendingRequest ? "Request Pending" : "Supervisor Selected", val:supervisorPct, grad: isMatched ? "#185FA5,#5dca6a" : hasPendingRequest ? "#ba7517,#185FA5" : "#ba7517,#e24b4a" },
              { lbl:"Title Submitted",     val:0,             grad:"#ba7517,#e24b4a" },
            ].map(p => (
              <div key={p.lbl} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:11, color:"rgba(255,255,255,0.5)" }}>{p.lbl}</span>
                  <span style={{ fontSize:11, color:"#fff", fontWeight:500 }}>{p.val}%</span>
                </div>
                <div style={{ height:5, borderRadius:3, background:"rgba(255,255,255,0.08)", overflow:"hidden" }}>
                  <div style={{ height:"100%", borderRadius:3, width:`${p.val}%`, background:`linear-gradient(90deg,${p.grad})` }} />
                </div>
              </div>
            ))}
            {(hasSupervisor || hasPendingRequest) && (
              <div style={{ marginTop:12, padding:10, borderRadius:10, background: hasSupervisor ? "rgba(39,80,10,0.2)" : "rgba(24,95,165,0.15)", border: hasSupervisor ? "1px solid rgba(96,180,80,0.2)" : "1px solid rgba(24,95,165,0.3)" }}>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:3 }}>{hasSupervisor ? "Your Supervisor" : "Pending Request"}</div>
                <div style={{ fontSize:12, fontWeight:600, color: hasSupervisor ? "#a3e08a" : "#64aaff" }}>{student?.supervisorName}</div>
                {hasPendingRequest && <div style={{ fontSize:10, color:"rgba(255,255,255,0.3)", marginTop:2 }}>Awaiting their approval</div>}
              </div>
            )}
          </div>

          {/* Notifications */}
          <div style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:16, padding:16 }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:10 }}>Notifications</div>
            {notifications.length === 0
              ? <div style={{ fontSize:12, color:"rgba(255,255,255,0.3)" }}>No notifications yet.</div>
              : notifications.slice(0, 4).map((n, i) => (
                <div key={n.id} style={{ display:"flex", gap:8, padding:"8px 0", borderBottom: i < 3 ? "1px solid rgba(255,255,255,0.06)" : "none", opacity: n.read ? 0.5 : 1 }}>
                  <div style={{ width:7, height:7, borderRadius:"50%", background:n.color, flexShrink:0, marginTop:4 }} />
                  <div>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.6)", lineHeight:1.5 }}>{n.text}</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,0.25)", marginTop:2 }}>{n.time}</div>
                  </div>
                </div>
              ))
            }
          </div>

          {/* Quick Actions */}
          <div style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:16, padding:16 }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:10 }}>Quick Actions</div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              {!hasSupervisor && !hasPendingRequest && (
                <button onClick={() => router.push("/supervisors")} style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", color:"#fff", fontSize:12, fontWeight:500, cursor:"pointer", textAlign:"left" }}>→ Select a Supervisor</button>
              )}
              {hasPendingRequest && (
                <div style={{ padding:"10px 14px", borderRadius:10, background:"rgba(24,95,165,0.15)", border:"1px solid rgba(24,95,165,0.3)", color:"#64aaff", fontSize:12 }}>⏳ Request sent — awaiting approval</div>
              )}
              <button onClick={() => router.push("/ideas")}         style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>💡 Browse Project Ideas</button>
              <button onClick={() => router.push("/title-defense")} style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>📋 Register Title Defense</button>
              <button onClick={() => router.push("/profile")}       style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>👤 My Profile</button>
              <button onClick={() => router.push("/rules")}         style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>📜 Rules & Regulations</button>
              <button onClick={() => router.push("/feedback")}      style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>📨 Send Feedback</button>
            </div>
          </div>

          <button onClick={handleLogout} style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"rgba(226,75,74,0.12)", border:"1px solid rgba(226,75,74,0.25)", color:"#f87171", fontSize:12, cursor:"pointer", textAlign:"left" }}>← Log out</button>
        </div>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}