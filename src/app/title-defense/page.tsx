"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { ref, push, set, get } from "firebase/database";
import { auth, db } from "@/lib/firebase";

/* ─── Types ─────────────────────────────────────────────── */
interface UserProfile {
  uid: string;
  name: string;
  studentId: string;
  dept: string;
  email: string;
  supervisorId?: string | null;
  supervisorName?: string | null;
  role: string;
}

interface DefenseRegistration {
  id?: string;
  uid: string;
  name: string;
  studentId: string;
  dept: string;
  email: string;
  supervisorName: string;
  title: string;
  coStudent: string;
  date: string;
  slot: string;
  abstract: string;
  keywords: string;
  status: string;
  createdAt: number;
}

/* ─── Helpers ────────────────────────────────────────────── */
const orbs = [
  { w:360, h:360, bg:"#1a4fa0", top:"-80px",   right:"-60px" },
  { w:240, h:240, bg:"#0d6e56", bottom:"-50px", left:"-50px" },
  { w:180, h:180, bg:"#3b1a6e", top:"40%",      left:"35%"   },
];

const glass: React.CSSProperties = {
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 16, padding: 20,
};

const inputStyle: React.CSSProperties = {
  width:"100%", padding:"11px 13px", borderRadius:10, boxSizing:"border-box",
  background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
  color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif", outline:"none",
};

const labelStyle: React.CSSProperties = {
  display:"block", fontSize:11, color:"rgba(255,255,255,0.4)",
  marginBottom:6, textTransform:"uppercase", letterSpacing:"0.3px",
};

const timeslots = ["9:00 AM","10:00 AM","11:00 AM","12:00 PM","2:00 PM","3:00 PM","4:00 PM"];

const statusStyle: Record<string,{bg:string;color:string}> = {
  Pending:   { bg:"rgba(186,117,23,0.25)",  color:"#f5c34a" },
  Scheduled: { bg:"rgba(24,95,165,0.3)",    color:"#64aaff" },
  Approved:  { bg:"rgba(39,80,10,0.3)",     color:"#a3e08a" },
  Rejected:  { bg:"rgba(226,75,74,0.2)",    color:"#f87171" },
};

const previousDefenses = [
  { batch:"211", title:"Smart Health Monitoring System", grade:"A+", color:"#a3e08a" },
  { batch:"211", title:"E-commerce with ML Recommend",   grade:"A",  color:"#a3e08a" },
  { batch:"201", title:"Blockchain Voting System",       grade:"A+", color:"#a3e08a" },
  { batch:"201", title:"AR Campus Navigation App",       grade:"B+", color:"#f5c34a" },
];

/* ─── Component ──────────────────────────────────────────── */
export default function TitleDefensePage() {
  const router = useRouter();

  const [user, setUser]             = useState<UserProfile | null>(null);
  const [loading, setLoading]       = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [existing, setExisting]     = useState<DefenseRegistration | null>(null);
  const [step, setStep]             = useState(1);
  const [toast, setToast]           = useState<{ msg:string; ok:boolean } | null>(null);

  const [form, setForm] = useState({
    title:     "",
    coStudent: "",
    date:      "",
    slot:      "",
    abstract:  "",
    keywords:  "",
  });

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 4000);
  };

  /* ── Auth guard + load user + check existing registration ── */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        router.replace("/");
        return;
      }

      try {
        // Load user profile
        const snap = await get(ref(db, `users/${firebaseUser.uid}`));
        if (!snap.exists() || snap.val().role !== "student") {
          router.replace("/");
          return;
        }

        const profile = { uid: firebaseUser.uid, ...snap.val() } as UserProfile;
        setUser(profile);

        // Check if student already has a registration (one-time fetch, no listener)
        const defSnap = await get(ref(db, "titleDefense"));
        if (defSnap.exists()) {
          const all = Object.entries(defSnap.val()).map(
            ([id, v]: any) => ({ id, ...v })
          ) as DefenseRegistration[];
          const mine = all.find((d) => d.uid === firebaseUser.uid);
          if (mine) {
            setExisting(mine);
            setStep(3);
          }
        }
      } catch (err) {
        console.error("TitleDefensePage init error:", err);
      } finally {
        // Always unblock the loading screen
        setLoading(false);
      }
    });

    return () => unsub();
  }, [router]);

  /* ── Submit ── */
  const handleSubmit = async () => {
    if (!user) return;

    if (!form.title.trim()) { showToast("⚠️ Please enter your thesis title.", false); return; }
    if (!form.date)          { showToast("⚠️ Please select a preferred date.", false); return; }
    if (!form.slot)          { showToast("⚠️ Please select a time slot.", false); return; }

    setSubmitting(true);
    try {
      const payload: Omit<DefenseRegistration, "id"> = {
        uid:            user.uid,
        name:           user.name,
        studentId:      user.studentId,
        dept:           user.dept,
        email:          user.email,
        supervisorName: user.supervisorName ?? "Not assigned",
        title:          form.title.trim(),
        coStudent:      form.coStudent.trim(),
        date:           form.date,
        slot:           form.slot,
        abstract:       form.abstract.trim(),
        keywords:       form.keywords.trim(),
        status:         "Pending",
        createdAt:      Date.now(),
      };

      const newRef = push(ref(db, "titleDefense"));
      await set(newRef, payload);

      // Push notification
      const nRef = push(ref(db, "notifications"));
      await set(nRef, {
        color:     "#64aaff",
        text:      `${user.name} registered for Title Defense: "${form.title.trim()}"`,
        time:      "Just now",
        read:      false,
        createdAt: Date.now(),
      });

      setExisting({ id: newRef.key!, ...payload });
      setStep(3);
      showToast("✓ Title defense registered successfully!");
    } catch {
      showToast("⚠️ Submission failed. Please try again.", false);
    }
    setSubmitting(false);
  };

  /* ── Loading ── */
  if (loading) return (
    <div style={{ minHeight:"100vh", background:"#04152e", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Outfit',sans-serif" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ width:36, height:36, border:"3px solid rgba(255,255,255,0.1)", borderTopColor:"#64aaff", borderRadius:"50%", animation:"spin 0.8s linear infinite", margin:"0 auto 16px" }} />
        <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)" }}>Loading...</div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  const supervisorLabel = user?.supervisorName ?? "Not assigned";
  const hasSupervisor   = !!user?.supervisorId;

  return (
    <div style={{ minHeight:"100vh", background:"#04152e", fontFamily:"'Outfit',sans-serif", position:"relative", overflow:"hidden" }}>

      {orbs.map((o, i) => (
        <div key={i} style={{
          position:"absolute", width:o.w, height:o.h, borderRadius:"50%",
          background:o.bg, top:o.top, left:(o as any).left, right:(o as any).right,
          filter:"blur(90px)", opacity:0.4, pointerEvents:"none",
        }} />
      ))}

      {/* Topbar */}
      <div style={{
        position:"relative", zIndex:10, display:"flex", alignItems:"center",
        justifyContent:"space-between", padding:"13px 24px",
        borderBottom:"1px solid rgba(255,255,255,0.08)",
        background:"rgba(4,21,46,0.6)", backdropFilter:"blur(20px)",
      }}>
        <button onClick={() => router.back()} style={{
          display:"flex", alignItems:"center", gap:6,
          fontSize:12, color:"rgba(255,255,255,0.5)", cursor:"pointer",
          background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)",
          borderRadius:8, padding:"5px 10px", fontFamily:"'Outfit',sans-serif",
        }}>← Back</button>
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Title Defense Registration</div>
        <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)" }}>Window: Dec 10–20</div>
      </div>

      <div style={{ position:"relative", zIndex:10, padding:20, display:"grid", gridTemplateColumns:"1fr 320px", gap:16 }}>

        {/* ── Left: Form / Confirmation ── */}
        <div>

          {/* Stepper */}
          <div style={{ display:"flex", alignItems:"center", gap:0, marginBottom:24 }}>
            {["Project Details","Schedule & Abstract","Confirmation"].map((s, i) => (
              <div key={s} style={{ display:"flex", alignItems:"center", flex: i < 2 ? 1 : 0 }}>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
                  <div style={{
                    width:28, height:28, borderRadius:"50%",
                    background: step > i+1 ? "rgba(93,202,106,0.3)" : step === i+1 ? "rgba(24,95,165,0.5)" : "rgba(255,255,255,0.07)",
                    border: step > i+1 ? "2px solid #5dca6a" : step === i+1 ? "2px solid #64aaff" : "2px solid rgba(255,255,255,0.15)",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:11, fontWeight:600,
                    color: step > i+1 ? "#5dca6a" : step === i+1 ? "#64aaff" : "rgba(255,255,255,0.3)",
                  }}>
                    {step > i+1 ? "✓" : i+1}
                  </div>
                  <div style={{ fontSize:9, marginTop:4, color: step === i+1 ? "#fff" : "rgba(255,255,255,0.3)", textAlign:"center", width:80 }}>{s}</div>
                </div>
                {i < 2 && <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.1)", margin:"0 8px", marginBottom:16 }} />}
              </div>
            ))}
          </div>

          {/* ── No supervisor warning ── */}
          {!hasSupervisor && step < 3 && (
            <div style={{
              marginBottom:16, padding:"12px 16px", borderRadius:12,
              background:"rgba(226,75,74,0.1)", border:"1px solid rgba(226,75,74,0.25)",
              display:"flex", gap:10, alignItems:"flex-start",
            }}>
              <span style={{ fontSize:16, flexShrink:0 }}>⚠️</span>
              <div>
                <div style={{ fontSize:12, fontWeight:600, color:"#f87171", marginBottom:3 }}>No Supervisor Assigned</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.45)", lineHeight:1.6 }}>
                  You need an approved supervisor before registering for a title defense.{" "}
                  <span onClick={() => router.push("/supervisors")} style={{ color:"#64aaff", cursor:"pointer", textDecoration:"underline" }}>
                    Select a supervisor →
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* ── Step 3: Confirmation / Existing registration ── */}
          {step === 3 && existing ? (
            <div style={{ ...glass, textAlign:"center", padding:36 }}>
              <div style={{ fontSize:44, marginBottom:14 }}>🎉</div>
              <div style={{ fontSize:19, fontWeight:700, color:"#fff", marginBottom:6 }}>Registration Successful!</div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.45)", marginBottom:20 }}>
                Your title defense has been scheduled. A confirmation will be sent to your email.
              </div>

              {/* Status badge */}
              {(() => {
                const st = statusStyle[existing.status] ?? statusStyle.Pending;
                return (
                  <div style={{ display:"inline-flex", alignItems:"center", gap:6, padding:"5px 14px", borderRadius:20, background:st.bg, border:`1px solid ${st.color}44`, marginBottom:20 }}>
                    <span style={{ width:6, height:6, borderRadius:"50%", background:st.color, display:"inline-block" }} />
                    <span style={{ fontSize:12, color:st.color, fontWeight:600 }}>Status: {existing.status}</span>
                  </div>
                );
              })()}

              {/* Summary card */}
              <div style={{ background:"rgba(39,80,10,0.15)", border:"1px solid rgba(96,180,80,0.2)", borderRadius:14, padding:18, marginBottom:20, textAlign:"left" }}>
                <div style={{ fontSize:12, fontWeight:600, color:"#a3e08a", marginBottom:12 }}>Registration Summary</div>
                {[
                  ["Thesis Title",   existing.title],
                  ["Supervisor",     existing.supervisorName],
                  ["Preferred Date", existing.date],
                  ["Time Slot",      existing.slot],
                  ["Department",     existing.dept],
                  ["Student ID",     existing.studentId],
                  ...(existing.coStudent ? [["Co-Student", existing.coStudent]] : []),
                ].map(([k, v]) => (
                  <div key={k} style={{ display:"flex", justifyContent:"space-between", padding:"6px 0", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                    <span style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>{k}</span>
                    <span style={{ fontSize:11, color:"#fff", fontWeight:500, maxWidth:260, textAlign:"right" }}>{v}</span>
                  </div>
                ))}
              </div>

              {existing.status === "Rejected" && (
                <div style={{ marginBottom:16, padding:"10px 14px", borderRadius:10, background:"rgba(226,75,74,0.1)", border:"1px solid rgba(226,75,74,0.25)", color:"#f87171", fontSize:12 }}>
                  Your registration was rejected. Please contact your supervisor or admin for details.
                </div>
              )}

              <button onClick={() => router.push("/dashboard")} style={{
                padding:"11px 28px", borderRadius:12, border:"none",
                background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
                fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif",
              }}>Back to Dashboard</button>
            </div>

          ) : step === 1 ? (
            /* ── Step 1: Project Details ── */
            <div style={glass}>
              <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:18 }}>Project Details</div>

              <div style={{ marginBottom:14 }}>
                <label style={labelStyle}>Thesis Title *</label>
                <input
                  type="text" value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="Enter your full thesis / project title"
                  style={inputStyle}
                />
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
                <div>
                  <label style={labelStyle}>Co-Student (optional)</label>
                  <input
                    type="text" value={form.coStudent}
                    onChange={e => setForm(p => ({ ...p, coStudent: e.target.value }))}
                    placeholder="Student ID (e.g. 221-15-1234)"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Supervisor</label>
                  <input
                    type="text" value={supervisorLabel} disabled
                    style={{ ...inputStyle, background:"rgba(255,255,255,0.04)", color:"rgba(255,255,255,0.4)", border:"1px solid rgba(255,255,255,0.08)" }}
                  />
                </div>
              </div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:18 }}>
                <div>
                  <label style={labelStyle}>Student Name</label>
                  <input type="text" value={user?.name ?? ""} disabled style={{ ...inputStyle, background:"rgba(255,255,255,0.04)", color:"rgba(255,255,255,0.4)", border:"1px solid rgba(255,255,255,0.08)" }} />
                </div>
                <div>
                  <label style={labelStyle}>Department</label>
                  <input type="text" value={user?.dept ?? ""} disabled style={{ ...inputStyle, background:"rgba(255,255,255,0.04)", color:"rgba(255,255,255,0.4)", border:"1px solid rgba(255,255,255,0.08)" }} />
                </div>
              </div>

              <button
                onClick={() => {
                  if (!form.title.trim()) { showToast("⚠️ Please enter your thesis title.", false); return; }
                  setStep(2);
                }}
                style={{
                  width:"100%", padding:"12px", borderRadius:12, border:"none",
                  background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
                  fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif",
                }}
              >Next: Schedule →</button>
            </div>

          ) : (
            /* ── Step 2: Schedule & Abstract ── */
            <div style={glass}>
              <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:18 }}>Schedule & Abstract</div>

              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
                <div>
                  <label style={labelStyle}>Preferred Date *</label>
                  <input
                    type="date" value={form.date}
                    onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
                    style={{ ...inputStyle, colorScheme:"dark" }}
                  />
                </div>
                <div>
                  <label style={labelStyle}>Time Slot *</label>
                  <select
                    value={form.slot}
                    onChange={e => setForm(p => ({ ...p, slot: e.target.value }))}
                    style={{ ...inputStyle, cursor:"pointer" }}
                  >
                    <option value="" style={{ background:"#07213d" }}>Select a slot</option>
                    {timeslots.map(t => <option key={t} value={t} style={{ background:"#07213d" }}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div style={{ marginBottom:14 }}>
                <label style={labelStyle}>Abstract <span style={{ textTransform:"none", letterSpacing:0, color:"rgba(255,255,255,0.25)" }}>(recommended — max 500 words)</span></label>
                <textarea
                  rows={5} value={form.abstract}
                  onChange={e => setForm(p => ({ ...p, abstract: e.target.value }))}
                  placeholder="Briefly describe your project: problem, approach, expected outcomes..."
                  style={{ ...inputStyle, resize:"vertical", lineHeight:1.7 }}
                />
                <div style={{ textAlign:"right", fontSize:10, color:"rgba(255,255,255,0.2)", marginTop:3 }}>
                  {form.abstract.split(/\s+/).filter(Boolean).length} / 500 words
                </div>
              </div>

              <div style={{ marginBottom:20 }}>
                <label style={labelStyle}>Keywords <span style={{ textTransform:"none", letterSpacing:0, color:"rgba(255,255,255,0.25)" }}>(comma-separated)</span></label>
                <input
                  type="text" value={form.keywords}
                  onChange={e => setForm(p => ({ ...p, keywords: e.target.value }))}
                  placeholder="e.g. Machine Learning, IoT, Deep Learning"
                  style={inputStyle}
                />
              </div>

              <div style={{ display:"flex", gap:10 }}>
                <button onClick={() => setStep(1)} style={{
                  padding:"12px 20px", borderRadius:12,
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.6)", fontSize:13, cursor:"pointer", fontFamily:"'Outfit',sans-serif",
                }}>← Back</button>
                <button
                  onClick={handleSubmit}
                  disabled={submitting}
                  style={{
                    flex:1, padding:"12px", borderRadius:12, border:"none",
                    background: submitting ? "rgba(24,95,165,0.4)" : "linear-gradient(135deg,#185FA5,#0f6e56)",
                    color:"#fff", fontSize:13, fontWeight:600,
                    cursor: submitting ? "not-allowed" : "pointer",
                    fontFamily:"'Outfit',sans-serif",
                    display:"flex", alignItems:"center", justifyContent:"center", gap:8,
                  }}
                >
                  {submitting ? (
                    <><span style={{ width:13, height:13, border:"2px solid rgba(255,255,255,0.3)", borderTopColor:"#fff", borderRadius:"50%", display:"inline-block", animation:"spin 0.7s linear infinite" }} />Submitting...</>
                  ) : "Submit Registration"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* ── Right sidebar ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Student info card */}
          {user && (
            <div style={glass}>
              <div style={{ fontSize:12, fontWeight:600, color:"#fff", marginBottom:12 }}>Registering As</div>
              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                <div style={{
                  width:38, height:38, borderRadius:10, flexShrink:0,
                  background:"linear-gradient(135deg,#185FA5,#0f6e56)",
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:13, fontWeight:700, color:"#fff",
                }}>
                  {user.name.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>{user.name}</div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginTop:1 }}>{user.studentId} · {user.dept}</div>
                </div>
              </div>
              <div style={{ fontSize:11, color: hasSupervisor ? "#a3e08a" : "#f5c34a" }}>
                {hasSupervisor ? `✓ Supervisor: ${user.supervisorName}` : "⚠ No supervisor assigned"}
              </div>
            </div>
          )}

          {/* Important dates */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>Important Dates</div>
            {[
              { icon:"📅", label:"Registration Opens",   date:"Dec 10, 2024", color:"#5dca6a" },
              { icon:"⏳", label:"Registration Deadline", date:"Dec 20, 2024", color:"#f5c34a" },
              { icon:"🎤", label:"Defense Period",        date:"Dec 22–30",    color:"#64aaff" },
              { icon:"📋", label:"Results Published",     date:"Jan 5, 2025",  color:"#a78bfa" },
            ].map(d => (
              <div key={d.label} style={{ display:"flex", alignItems:"center", gap:10, padding:"8px 0", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
                <span style={{ fontSize:16 }}>{d.icon}</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.45)" }}>{d.label}</div>
                  <div style={{ fontSize:12, fontWeight:500, color:d.color }}>{d.date}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Requirements */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>Requirements</div>
            {[
              { text:"Supervisor must be assigned",          met: hasSupervisor },
              { text:"CGPA ≥ 2.5 required",                 met: true           },
              { text:"Complete profile before registering",  met: true           },
              { text:"Thesis title must be approved",        met: !!form.title   },
              { text:"Submit at least 3 days before defense",met: false          },
            ].map((r, i) => (
              <div key={i} style={{ display:"flex", gap:8, alignItems:"flex-start", padding:"6px 0", borderBottom: i < 4 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <span style={{ color: r.met ? "#5dca6a" : "rgba(255,255,255,0.2)", fontSize:11, marginTop:1, flexShrink:0 }}>{r.met ? "✓" : "○"}</span>
                <span style={{ fontSize:11, color: r.met ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.35)", lineHeight:1.5 }}>{r.text}</span>
              </div>
            ))}
          </div>

          {/* Previous batch results */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>Previous Results</div>
            {previousDefenses.map((d, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:10, padding:"7px 0", borderBottom: i < previousDefenses.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <span style={{ fontSize:9, padding:"2px 6px", borderRadius:20, background:"rgba(24,95,165,0.2)", color:"#64aaff", flexShrink:0 }}>Batch {d.batch}</span>
                <div style={{ flex:1, fontSize:11, color:"rgba(255,255,255,0.5)", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{d.title}</div>
                <span style={{ fontSize:10, fontWeight:600, color:d.color, flexShrink:0 }}>{d.grade}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)",
          zIndex:999, padding:"12px 22px", borderRadius:14,
          background: toast.ok ? "rgba(39,80,10,0.92)" : "rgba(226,75,74,0.92)",
          border:`1px solid ${toast.ok ? "rgba(96,180,80,0.4)" : "rgba(226,75,74,0.4)"}`,
          color: toast.ok ? "#a3e08a" : "#f87171",
          fontSize:13, fontWeight:500, fontFamily:"'Outfit',sans-serif",
          boxShadow:"0 8px 30px rgba(0,0,0,0.5)", whiteSpace:"nowrap",
        }}>
          {toast.msg}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}