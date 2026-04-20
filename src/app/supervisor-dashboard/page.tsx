"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { ref, onValue, get, update, set, push } from "firebase/database";
import { auth, db } from "@/lib/firebase";

/* ─── Types ─────────────────────────────────────────────── */
interface SupervisorProfile {
  uid: string;
  name: string;
  dept: string;
  designation?: string;
  email: string;
  supId: string;
  research?: string[];
  totalSlots: number;
  filledSlots: number;
}

interface StudentRequest {
  uid: string;
  name: string;
  studentId: string;
  dept: string;
  email: string;
  topicIdea?: string;
  status: string;
  supervisorId?: string | null;
  createdAt?: number;
}

interface Idea {
  id: string;
  title: string;
  cat: string;
  supervisor: string;
  diff: string;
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
  { w:380, h:380, bg:"#1a4fa0", top:"-80px",   right:"-60px"  },
  { w:260, h:260, bg:"#0d6e56", bottom:"-50px", left:"-50px"  },
  { w:180, h:180, bg:"#2a1a6e", top:"50%",      left:"40%"    },
];

const glass: React.CSSProperties = {
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 16, padding: 16,
};

const gradients = [
  "#185FA5,#2a1a6e", "#0f6e56,#185FA5",
  "#3B6D11,#0f6e56", "#2a1a6e,#a32d2d",
];

const initials = (name: string) =>
  name.split(" ").map((w: string) => w[0]).join("").slice(0, 2).toUpperCase();

const statusStyle = {
  pending:  { bg:"rgba(186,117,23,0.25)",  color:"#f5c34a", label:"Pending"  },
  matched:  { bg:"rgba(39,80,10,0.35)",    color:"#a3e08a", label:"Accepted" },
  rejected: { bg:"rgba(226,75,74,0.2)",    color:"#f87171", label:"Rejected" },
};

/* ─── Component ──────────────────────────────────────────── */
export default function SupervisorDashboard() {
  const router = useRouter();

  const [supervisor, setSupervisor]     = useState<SupervisorProfile | null>(null);
  const [allStudents, setAllStudents]   = useState<StudentRequest[]>([]);
  const [myIdeas, setMyIdeas]           = useState<Idea[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading]           = useState(true);

  const [toast, setToast]               = useState<string | null>(null);
  const [notifOpen, setNotifOpen]       = useState(false);
  const [showAddIdea, setShowAddIdea]   = useState(false);
  const [newIdea, setNewIdea]           = useState({ title:"", cat:"ML", diff:"Medium", desc:"" });
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  /* ── Auth guard ── */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) { router.replace("/"); return; }

      const snap = await get(ref(db, `users/${user.uid}`));
      if (!snap.exists() || snap.val().role !== "supervisor") {
        await signOut(auth);
        router.replace("/");
        return;
      }
      setSupervisor({ uid: user.uid, ...snap.val() });
      setLoading(false);
    });
    return () => unsub();
  }, [router]);

  /* ── Load all students realtime ── */
  useEffect(() => {
    const unsub = onValue(ref(db, "students"), (snap) => {
      if (snap.exists()) setAllStudents(Object.values(snap.val()) as StudentRequest[]);
      else setAllStudents([]);
    });
    return () => unsub();
  }, []);

  /* ── Load ideas posted by this supervisor realtime ── */
  useEffect(() => {
    if (!supervisor) return;
    const unsub = onValue(ref(db, "ideas"), (snap) => {
      if (snap.exists()) {
        const list = Object.entries(snap.val())
          .map(([id, v]: any) => ({ id, ...v }))
          .filter((i: Idea) => i.supervisor === supervisor.name);
        setMyIdeas(list);
      } else setMyIdeas([]);
    });
    return () => unsub();
  }, [supervisor]);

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

  /* ── Derived: requests = students who have requested THIS supervisor ── */
  // Students with status "pending" and supervisorId === supervisor.uid → requesting
  // Students with status "matched" and supervisorId === supervisor.uid → accepted
  const requests = supervisor
    ? allStudents.filter(s =>
        s.supervisorId === supervisor.uid ||
        (s.status === "pending" && !s.supervisorId) // pending students who haven't been matched
      )
    : [];

  // Actually: students requesting this supervisor = supervisorId === my uid
  const myStudents = supervisor
    ? allStudents.filter(s => s.supervisorId === supervisor.uid)
    : [];

  // Pending students (unmatched) as "pool" — show all pending as requests in a real system
  // For now: show students who have supervisorId === uid (requested me) regardless of status
  const requestStudents = supervisor
    ? allStudents.filter(s => s.supervisorId === supervisor.uid || s.status === "pending")
    : [];

  // Simple split: matched to me = accepted, supervisorId = my uid
  const acceptedStudents = myStudents.filter(s => s.status === "matched");
  // Pending requests = students who set supervisorId to THIS supervisor and are still pending
  const pendingStudents  = supervisor
    ? allStudents.filter(s => s.supervisorId === supervisor.uid && s.status === "pending")
    : [];

  const openSlots   = supervisor ? Math.max(0, supervisor.totalSlots - supervisor.filledSlots) : 0;
  const unreadCount = notifications.filter(n => !n.read).length;

  /* ── Accept student ── */
  const handleAccept = async (student: StudentRequest) => {
    if (!supervisor) return;
    if (openSlots <= 0) { showToastMsg("⚠️ No open slots available."); return; }
    setActionLoading(student.uid);
    try {
      // Update student record
      await update(ref(db, `students/${student.uid}`), {
        status: "matched",
        supervisorId: supervisor.uid,
        supervisorName: supervisor.name,
      });
      await update(ref(db, `users/${student.uid}`), {
        status: "matched",
        supervisorId: supervisor.uid,
        supervisorName: supervisor.name,
      });
      // Update supervisor's filledSlots
      await update(ref(db, `supervisors/${supervisor.uid}`), {
        filledSlots: supervisor.filledSlots + 1,
      });
      await update(ref(db, `users/${supervisor.uid}`), {
        filledSlots: supervisor.filledSlots + 1,
      });
      // Push notification
      const nRef = push(ref(db, "notifications"));
      await set(nRef, {
        color: "#5dca6a",
        text: `${supervisor.name} accepted ${student.name}'s supervisor request`,
        time: "Just now",
        read: false,
        createdAt: Date.now(),
      });
      showToastMsg(`✓ Accepted ${student.name}`);
    } catch (e) {
      showToastMsg("⚠️ Failed to accept. Try again.");
    }
    setActionLoading(null);
  };

  /* ── Reject student (remove supervisorId, keep pending) ── */
  const handleReject = async (student: StudentRequest) => {
    if (!supervisor) return;
    setActionLoading(student.uid);
    try {
      await update(ref(db, `students/${student.uid}`), {
        status: "pending",
        supervisorId: null,
        supervisorName: null,
      });
      await update(ref(db, `users/${student.uid}`), {
        status: "pending",
        supervisorId: null,
        supervisorName: null,
      });
      showToastMsg(`Rejected ${student.name}'s request`);
    } catch (e) {
      showToastMsg("⚠️ Failed. Try again.");
    }
    setActionLoading(null);
  };

  /* ── Post idea ── */
  const handlePostIdea = async () => {
    if (!supervisor || !newIdea.title.trim()) return;
    try {
      const nRef = push(ref(db, "ideas"));
      await set(nRef, {
        title: newIdea.title.trim(),
        cat: newIdea.cat,
        diff: newIdea.diff,
        supervisor: supervisor.name,
        status: "Active",
        createdAt: Date.now(),
      });
      setNewIdea({ title:"", cat:"ML", diff:"Medium", desc:"" });
      setShowAddIdea(false);
      showToastMsg("✓ Project idea posted successfully!");
    } catch (e) {
      showToastMsg("⚠️ Failed to post idea.");
    }
  };

  const handleLogout = async () => { await signOut(auth); router.push("/"); };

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
        <div key={i} style={{ position:"absolute", width:o.w, height:o.h, borderRadius:"50%",
          background:o.bg, top:o.top, left:(o as any).left, right:(o as any).right,
          filter:"blur(90px)", opacity:0.4, pointerEvents:"none" }} />
      ))}

      {/* Topbar */}
      <div style={{ position:"relative", zIndex:10, display:"flex", alignItems:"center",
        justifyContent:"space-between", padding:"14px 24px",
        borderBottom:"1px solid rgba(255,255,255,0.08)",
        background:"rgba(4,21,46,0.6)", backdropFilter:"blur(20px)" }}>

        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:30, height:30, borderRadius:8, background:"linear-gradient(135deg,#1a7a60,#185FA5)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:600, color:"#fff" }}>DIU</div>
          <div>
            <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Supervisor Portal</div>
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
            <div style={{ position:"absolute", top:42, right:36, width:280, background:"rgba(4,21,46,0.97)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:14, padding:14, zIndex:100, backdropFilter:"blur(20px)", boxShadow:"0 8px 40px rgba(0,0,0,0.6)" }}>
              <div style={{ fontSize:12, fontWeight:600, color:"#fff", marginBottom:10 }}>
                Notifications {unreadCount > 0 && <span style={{ fontSize:10, color:"#f87171", marginLeft:5 }}>({unreadCount} new)</span>}
              </div>
              {notifications.length === 0
                ? <div style={{ fontSize:12, color:"rgba(255,255,255,0.3)", padding:"8px 0" }}>No notifications.</div>
                : notifications.slice(0, 5).map((n, i) => (
                  <div key={n.id} style={{ display:"flex", gap:8, padding:"8px 0", borderBottom: i < 4 ? "1px solid rgba(255,255,255,0.06)" : "none", opacity: n.read ? 0.5 : 1 }}>
                    <div style={{ width:6, height:6, borderRadius:"50%", background:n.color, flexShrink:0, marginTop:4 }} />
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.6)", lineHeight:1.5 }}>{n.text}</div>
                  </div>
                ))
              }
            </div>
          )}

          {/* Avatar + name */}
          <div style={{ width:32, height:32, borderRadius:10, background:"linear-gradient(135deg,#185FA5,#0f6e56)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:600, color:"#fff" }}>
            {supervisor ? initials(supervisor.name) : "?"}
          </div>
          <div>
            <div style={{ fontSize:13, fontWeight:500, color:"#fff" }}>{supervisor?.name}</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{supervisor?.designation ?? "Supervisor"}</div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ position:"relative", zIndex:10, display:"grid", gridTemplateColumns:"1fr 300px", gap:16, padding:20 }}>

        {/* LEFT */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Stats */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
            {[
              { icon:"👤", val:`${acceptedStudents.length}`, lbl:"Active Students",  badge:"Matched",   bg:"rgba(24,95,165,0.3)",   tc:"#64aaff" },
              { icon:"📬", val:`${pendingStudents.length}`,  lbl:"Pending Students", badge:"Unmatched", bg:"rgba(186,117,23,0.25)", tc:"#f5c34a" },
              { icon:"✅", val:`${openSlots}`,                lbl:"Slots Open",       badge:"Available", bg:"rgba(39,80,10,0.3)",    tc:"#a3e08a" },
              { icon:"💡", val:`${myIdeas.length}`,           lbl:"Ideas Posted",     badge:"Manage",    bg:"rgba(42,26,110,0.4)",   tc:"#a78bfa" },
            ].map(s => (
              <div key={s.lbl} style={glass}>
                <div style={{ width:32, height:32, borderRadius:8, background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:10, fontSize:14 }}>{s.icon}</div>
                <div style={{ fontSize:22, fontWeight:600, color:"#fff" }}>{s.val}</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:2 }}>{s.lbl}</div>
                <span style={{ display:"inline-block", fontSize:10, padding:"2px 8px", borderRadius:20, marginTop:6, background:s.bg, color:s.tc }}>{s.badge}</span>
              </div>
            ))}
          </div>

          {/* Accepted Students */}
          {acceptedStudents.length > 0 && (
            <div style={glass}>
              <div style={{ fontSize:14, fontWeight:600, color:"#fff", marginBottom:14 }}>
                My Students
                <span style={{ marginLeft:8, fontSize:10, padding:"2px 7px", borderRadius:20, background:"rgba(39,80,10,0.3)", color:"#a3e08a" }}>
                  {acceptedStudents.length} matched
                </span>
              </div>
              {acceptedStudents.map((s, i) => (
                <div key={s.uid} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom: i < acceptedStudents.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                  <div style={{ width:36, height:36, borderRadius:10, flexShrink:0, background:`linear-gradient(135deg,${gradients[i % gradients.length]})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:600, color:"#fff" }}>
                    {initials(s.name)}
                  </div>
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:13, fontWeight:500, color:"#fff" }}>{s.name}</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{s.studentId} · {s.dept}</div>
                    {s.topicIdea && <div style={{ fontSize:10, color:"rgba(255,255,255,0.4)", marginTop:2 }}>Topic: {s.topicIdea}</div>}
                  </div>
                  <span style={{ fontSize:9, padding:"2px 8px", borderRadius:20, background:"rgba(39,80,10,0.35)", color:"#a3e08a" }}>Matched</span>
                </div>
              ))}
            </div>
          )}

          {/* Pending Requests */}
          <div style={glass}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>
                Pending Requests
                <span style={{ marginLeft:8, fontSize:10, padding:"2px 7px", borderRadius:20, background:"rgba(186,117,23,0.25)", color:"#f5c34a" }}>
                  {pendingStudents.length} awaiting
                </span>
              </div>
            </div>

            {pendingStudents.length === 0 ? (
              <div style={{ padding:"1.5rem 0", textAlign:"center", color:"rgba(255,255,255,0.3)", fontSize:13 }}>No pending students.</div>
            ) : pendingStudents.slice(0, 5).map((s, i) => (
              <div key={s.uid} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 0", borderBottom: i < Math.min(pendingStudents.length, 5) - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <div style={{ width:38, height:38, borderRadius:10, flexShrink:0, background:`linear-gradient(135deg,${gradients[i % gradients.length]})`, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:600, color:"#fff" }}>
                  {initials(s.name)}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:2 }}>
                    <span style={{ fontSize:13, fontWeight:500, color:"#fff" }}>{s.name}</span>
                    <span style={{ fontSize:9, color:"rgba(255,255,255,0.3)" }}>{s.studentId}</span>
                    <span style={{ fontSize:9, padding:"1px 6px", borderRadius:20, background:"rgba(24,95,165,0.2)", color:"#64aaff" }}>{s.dept}</span>
                  </div>
                  {s.topicIdea && (
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>Topic: {s.topicIdea}</div>
                  )}
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.2)", marginTop:2 }}>{s.email}</div>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:6, flexShrink:0 }}>
                  {openSlots > 0 ? (
                    <button
                      onClick={() => handleAccept(s)}
                      disabled={actionLoading === s.uid}
                      style={{ padding:"5px 10px", borderRadius:8, border:"none", fontSize:11, cursor:"pointer", background:"rgba(39,80,10,0.4)", color:"#a3e08a", fontFamily:"'Outfit',sans-serif", opacity: actionLoading === s.uid ? 0.6 : 1 }}>
                      {actionLoading === s.uid ? "..." : "Accept"}
                    </button>
                  ) : (
                    <span style={{ fontSize:10, color:"rgba(255,255,255,0.3)" }}>No slots</span>
                  )}
                </div>
              </div>
            ))}
            {pendingStudents.length > 5 && (
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.3)", textAlign:"center", marginTop:10 }}>
                +{pendingStudents.length - 5} more pending students
              </div>
            )}
          </div>

          {/* My Ideas */}
          <div style={glass}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>My Project Ideas</div>
              <button onClick={() => setShowAddIdea(true)} style={{ padding:"5px 12px", borderRadius:8, border:"none", fontSize:11, cursor:"pointer", background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff", fontFamily:"'Outfit',sans-serif" }}>+ Add Idea</button>
            </div>
            {myIdeas.length === 0 ? (
              <div style={{ padding:"1rem 0", textAlign:"center", color:"rgba(255,255,255,0.3)", fontSize:13 }}>No ideas posted yet.</div>
            ) : myIdeas.map((idea, i) => (
              <div key={idea.id} style={{ display:"flex", alignItems:"center", gap:12, padding:"10px 0", borderBottom: i < myIdeas.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <div style={{ width:34, height:34, borderRadius:9, flexShrink:0, background:"rgba(255,255,255,0.07)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>💡</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:500, color:"#fff", marginBottom:3 }}>{idea.title}</div>
                  <div style={{ display:"flex", gap:5 }}>
                    <span style={{ fontSize:9, padding:"1px 7px", borderRadius:20, background:"rgba(24,95,165,0.2)", color:"#64aaff" }}>{idea.cat}</span>
                    <span style={{ fontSize:9, padding:"1px 7px", borderRadius:20, background:"rgba(255,255,255,0.07)", color:"rgba(255,255,255,0.4)" }}>{idea.diff}</span>
                    <span style={{ fontSize:9, padding:"1px 7px", borderRadius:20, background: idea.status === "Active" ? "rgba(39,80,10,0.3)" : "rgba(255,255,255,0.07)", color: idea.status === "Active" ? "#a3e08a" : "rgba(255,255,255,0.3)" }}>{idea.status}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Profile Card */}
          <div style={{ ...glass, textAlign:"center" }}>
            <div style={{ width:56, height:56, borderRadius:14, margin:"0 auto 10px", background:"linear-gradient(135deg,#185FA5,#0f6e56)", display:"flex", alignItems:"center", justifyContent:"center", fontSize:20, fontWeight:600, color:"#fff" }}>
              {supervisor ? initials(supervisor.name) : "?"}
            </div>
            <div style={{ fontSize:15, fontWeight:600, color:"#fff" }}>{supervisor?.name}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:2, marginBottom:6 }}>
              {supervisor?.designation ?? "Supervisor"} · {supervisor?.dept}
            </div>
            <div style={{ display:"flex", gap:6, justifyContent:"center", flexWrap:"wrap", marginBottom:10 }}>
              {(supervisor?.research ?? []).slice(0, 3).map(t => (
                <span key={t} style={{ fontSize:9, padding:"2px 7px", borderRadius:20, background:"rgba(24,95,165,0.25)", color:"#64aaff" }}>{t}</span>
              ))}
            </div>
            {/* Slot bar */}
            <div style={{ height:4, borderRadius:2, background:"rgba(255,255,255,0.1)", marginBottom:6, overflow:"hidden" }}>
              <div style={{ height:"100%", borderRadius:2, background:"linear-gradient(90deg,#185FA5,#5dca6a)", width: supervisor ? `${(supervisor.filledSlots / supervisor.totalSlots) * 100}%` : "0%" }} />
            </div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:12 }}>
              {supervisor?.filledSlots}/{supervisor?.totalSlots} slots filled · {openSlots} open
            </div>
          </div>

          {/* Notifications */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:10 }}>Notifications</div>
            {notifications.length === 0
              ? <div style={{ fontSize:12, color:"rgba(255,255,255,0.3)" }}>No notifications.</div>
              : notifications.slice(0, 4).map((n, i) => (
                <div key={n.id} style={{ display:"flex", gap:8, padding:"8px 0", borderBottom: i < 3 ? "1px solid rgba(255,255,255,0.06)" : "none", opacity: n.read ? 0.5 : 1 }}>
                  <div style={{ width:6, height:6, borderRadius:"50%", background:n.color, flexShrink:0, marginTop:4 }} />
                  <div>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.6)", lineHeight:1.5 }}>{n.text}</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,0.25)", marginTop:2 }}>{n.time}</div>
                  </div>
                </div>
              ))
            }
          </div>

          {/* Quick Actions */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:10 }}>Quick Actions</div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              <button onClick={() => setShowAddIdea(true)} style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", color:"#fff", fontSize:12, fontWeight:500, cursor:"pointer", textAlign:"left" }}>💡 Post New Idea</button>
              <button onClick={() => router.push("/ideas")} style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>📋 Browse All Ideas</button>
              <button onClick={() => router.push("/rules")} style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>📜 Rules & Regulations</button>
              <button onClick={() => router.push("/feedback")} style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>📨 Send Feedback</button>
              <button onClick={handleLogout} style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif", background:"rgba(226,75,74,0.12)", border:"1px solid rgba(226,75,74,0.25)", color:"#f87171", fontSize:12, cursor:"pointer", textAlign:"left" }}>← Log out</button>
            </div>
          </div>
        </div>
      </div>

      {/* Add Idea Modal */}
      {showAddIdea && (
        <div onClick={() => setShowAddIdea(false)} style={{ position:"fixed", inset:0, zIndex:200, background:"rgba(0,0,0,0.6)", backdropFilter:"blur(6px)", display:"flex", alignItems:"center", justifyContent:"center", padding:20 }}>
          <div onClick={e => e.stopPropagation()} style={{ width:"100%", maxWidth:440, background:"#07213d", border:"1px solid rgba(255,255,255,0.14)", borderRadius:20, padding:24, boxShadow:"0 16px 60px rgba(0,0,0,0.7)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
              <div style={{ fontSize:15, fontWeight:600, color:"#fff" }}>Add New Project Idea</div>
              <button onClick={() => setShowAddIdea(false)} style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:8, color:"rgba(255,255,255,0.5)", fontSize:14, padding:"3px 10px", cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>✕</button>
            </div>

            <div style={{ marginBottom:12 }}>
              <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.45)", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.3px" }}>Title *</label>
              <input type="text" value={newIdea.title} onChange={e => setNewIdea(p => ({ ...p, title: e.target.value }))} placeholder="e.g. Smart Water Quality Monitor"
                style={{ width:"100%", padding:"10px 12px", borderRadius:10, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box" }} />
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
              <div>
                <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.45)", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.3px" }}>Category</label>
                <select value={newIdea.cat} onChange={e => setNewIdea(p => ({ ...p, cat: e.target.value }))}
                  style={{ width:"100%", padding:"10px 12px", borderRadius:10, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none" }}>
                  {["ML","IoT","Web Dev","Blockchain","Security","Data Science","Mobile App","NLP"].map(c => <option key={c} value={c} style={{ background:"#07213d" }}>{c}</option>)}
                </select>
              </div>
              <div>
                <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.45)", marginBottom:6, textTransform:"uppercase", letterSpacing:"0.3px" }}>Difficulty</label>
                <select value={newIdea.diff} onChange={e => setNewIdea(p => ({ ...p, diff: e.target.value }))}
                  style={{ width:"100%", padding:"10px 12px", borderRadius:10, background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif", outline:"none" }}>
                  {["Beginner","Medium","Advanced"].map(d => <option key={d} value={d} style={{ background:"#07213d" }}>{d}</option>)}
                </select>
              </div>
            </div>

            <button onClick={handlePostIdea} style={{ width:"100%", padding:"11px", marginTop:4, borderRadius:12, border:"none", background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff", fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
              Post Idea
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)", zIndex:999, padding:"12px 22px", borderRadius:14, background: toast.includes("⚠️") ? "rgba(226,75,74,0.92)" : "rgba(39,80,10,0.92)", border:`1px solid ${toast.includes("⚠️") ? "rgba(226,75,74,0.4)" : "rgba(96,180,80,0.4)"}`, color: toast.includes("⚠️") ? "#f87171" : "#a3e08a", fontSize:13, fontWeight:500, fontFamily:"'Outfit',sans-serif", boxShadow:"0 8px 30px rgba(0,0,0,0.5)", whiteSpace:"nowrap" }}>
          {toast}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}