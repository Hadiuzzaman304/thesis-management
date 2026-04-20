"use client";
import { useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { ref, onValue, update } from "firebase/database";
import { auth, db } from "@/lib/firebase";

/* ─── Types ─────────────────────────────────────────────── */
interface Profile {
  uid: string;
  name: string;
  studentId: string;
  email: string;
  dept: string;
  batch?: string;
  phone?: string;
  semester?: string;
  cgpa?: string;
  section?: string;
  shift?: string;
  topicIdea?: string;
  skills?: string;
  github?: string;
  linkedin?: string;
  supervisorId?: string | null;
  supervisorName?: string | null;
  status?: string;
}

/* ─── Helpers ────────────────────────────────────────────── */
const orbs = [
  { w:360, h:360, bg:"#1a4fa0", top:"-80px",   right:"-60px"  },
  { w:260, h:260, bg:"#0d6e56", bottom:"-50px", left:"-50px"  },
  { w:180, h:180, bg:"#2a1a6e", top:"50%",      left:"40%"    },
];

const glass: React.CSSProperties = {
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 16, padding: 16,
};

/* ─── Component ──────────────────────────────────────────── */
export default function ProfilePage() {
  const router = useRouter();

  const [profile, setProfile]   = useState<Profile | null>(null);
  const [draft, setDraft]       = useState<Profile | null>(null);
  const [loading, setLoading]   = useState(true);
  const [editing, setEditing]   = useState(false);
  const [saving, setSaving]     = useState(false);
  const [toast, setToast]       = useState<{ msg: string; ok: boolean } | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3000);
  };

  /* ── Auth guard + load profile ── */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!user) { router.replace("/"); return; }

      onValue(ref(db, `users/${user.uid}`), (snap) => {
        if (!snap.exists()) { signOut(auth); router.replace("/"); return; }
        const data = snap.val() as Profile;
        setProfile(data);
        setDraft(data);
        setLoading(false);
      });
    });
    return () => unsub();
  }, [router]);

  /* ── Save editable fields back to Firebase ── */
  const handleSave = async () => {
    if (!profile || !draft) return;
    setSaving(true);
    try {
      const editable = {
        phone:     draft.phone     ?? "",
        semester:  draft.semester  ?? "",
        cgpa:      draft.cgpa      ?? "",
        section:   draft.section   ?? "",
        shift:     draft.shift     ?? "",
        topicIdea: draft.topicIdea ?? "",
        skills:    draft.skills    ?? "",
        github:    draft.github    ?? "",
        linkedin:  draft.linkedin  ?? "",
        batch:     draft.batch     ?? "",
      };
      await update(ref(db, `users/${profile.uid}`),    editable);
      await update(ref(db, `students/${profile.uid}`), editable);
      setEditing(false);
      showToast("✓ Profile updated successfully");
    } catch {
      showToast("⚠️ Failed to save. Try again.", false);
    }
    setSaving(false);
  };

  /* ── Progress ── */
  const progressItems = profile ? [
    {
      lbl: "Profile Complete",
      val: (() => {
        const fields = [profile.phone, profile.semester, profile.cgpa, profile.topicIdea, profile.skills, profile.github];
        const filled = fields.filter(Boolean).length;
        return Math.round((filled / fields.length) * 80) + 20; // base 20%
      })(),
      grad: "#185FA5,#5dca6a",
    },
    {
      lbl: "Supervisor Selected",
      val: profile.supervisorId ? 100 : 0,
      grad: profile.supervisorId ? "#185FA5,#5dca6a" : "#ba7517,#e24b4a",
    },
    {
      lbl: "Title Submitted",
      val: profile.topicIdea ? 50 : 0,
      grad: "#ba7517,#e24b4a",
    },
    {
      lbl: "Defense Registered",
      val: 0,
      grad: "#ba7517,#e24b4a",
    },
  ] : [];

  /* ── Field renderer ── */
  const field = (label: string, key: keyof Profile, placeholder = "", disabled = false) => (
    <div style={{ marginBottom: 12 }}>
      <label style={{
        display:"block", fontSize:11, color:"rgba(255,255,255,0.4)",
        marginBottom:5, textTransform:"uppercase", letterSpacing:"0.3px",
      }}>{label}</label>
      <input
        type="text"
        value={(draft?.[key] as string) ?? ""}
        onChange={e => setDraft(p => p ? { ...p, [key]: e.target.value } : p)}
        disabled={!editing || disabled}
        placeholder={placeholder}
        style={{
          width:"100%", padding:"10px 12px", borderRadius:10, boxSizing:"border-box",
          background: (!editing || disabled) ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.09)",
          border: (!editing || disabled) ? "1px solid rgba(255,255,255,0.08)" : "1px solid rgba(53,138,221,0.4)",
          color: disabled ? "rgba(255,255,255,0.35)" : "#fff",
          fontSize:13, fontFamily:"'Outfit',sans-serif", outline:"none",
        }}
      />
    </div>
  );

  /* ── Loading ── */
  if (loading) return (
    <div style={{ minHeight:"100vh", background:"#04152e", display:"flex", alignItems:"center", justifyContent:"center", fontFamily:"'Outfit',sans-serif" }}>
      <div style={{ textAlign:"center" }}>
        <div style={{ width:36, height:36, border:"3px solid rgba(255,255,255,0.1)", borderTopColor:"#64aaff", borderRadius:"50%", animation:"spin 0.8s linear infinite", margin:"0 auto 16px" }} />
        <div style={{ fontSize:13, color:"rgba(255,255,255,0.4)" }}>Loading profile...</div>
      </div>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );

  if (!profile || !draft) return null;

  const avatarLetters = profile.name.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase();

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

        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>My Profile</div>

        <button
          onClick={() => {
            if (editing) handleSave();
            else setEditing(true);
          }}
          disabled={saving}
          style={{
            padding:"6px 14px", borderRadius:8, border:"none", fontSize:12, fontWeight:500,
            fontFamily:"'Outfit',sans-serif", cursor: saving ? "not-allowed" : "pointer",
            background: editing ? "linear-gradient(135deg,#185FA5,#0f6e56)" : "rgba(255,255,255,0.09)",
            color:"#fff", opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? "Saving..." : editing ? "Save Changes" : "Edit Profile"}
        </button>
      </div>

      <div style={{
        position:"relative", zIndex:10, padding:20,
        display:"grid", gridTemplateColumns:"260px 1fr", gap:16,
      }}>

        {/* ── Left column ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Avatar + identity */}
          <div style={{ ...glass, textAlign:"center" }}>
            <div style={{
              width:72, height:72, borderRadius:18, margin:"0 auto 12px",
              background:"linear-gradient(135deg,#185FA5,#2a1a6e)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:26, fontWeight:600, color:"#fff",
              boxShadow:"0 0 30px rgba(24,95,165,0.4)",
            }}>
              {avatarLetters}
            </div>
            <div style={{ fontSize:16, fontWeight:600, color:"#fff" }}>{profile.name}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:3 }}>{profile.studentId}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>{profile.dept}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginTop:2 }}>{profile.email}</div>

            {/* Supervisor status badge */}
            {profile.supervisorId ? (
              <div style={{
                marginTop:12, display:"inline-flex", alignItems:"center", gap:5,
                background:"rgba(39,80,10,0.3)", border:"1px solid rgba(96,180,80,0.3)",
                borderRadius:20, padding:"4px 12px", fontSize:11, color:"#a3e08a",
              }}>
                <span style={{ width:5, height:5, borderRadius:"50%", background:"#5dca6a", display:"inline-block" }} />
                {profile.supervisorName}
              </div>
            ) : (
              <div style={{
                marginTop:12, display:"inline-flex", alignItems:"center", gap:5,
                background:"rgba(186,117,23,0.25)", border:"1px solid rgba(186,117,23,0.35)",
                borderRadius:20, padding:"4px 12px", fontSize:11, color:"#f5c34a",
              }}>
                <span style={{ width:5, height:5, borderRadius:"50%", background:"#f5c34a", display:"inline-block" }} />
                No Supervisor Yet
              </div>
            )}
          </div>

          {/* Progress */}
          <div style={glass}>
            <div style={{ fontSize:12, fontWeight:600, color:"#fff", marginBottom:12 }}>My Progress</div>
            {progressItems.map(p => (
              <div key={p.lbl} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:10, color:"rgba(255,255,255,0.45)" }}>{p.lbl}</span>
                  <span style={{ fontSize:10, color:"#fff", fontWeight:500 }}>{p.val}%</span>
                </div>
                <div style={{ height:4, borderRadius:2, background:"rgba(255,255,255,0.08)", overflow:"hidden" }}>
                  <div style={{
                    height:"100%", borderRadius:2, width:`${p.val}%`,
                    background:`linear-gradient(90deg,${p.grad})`,
                    transition:"width 0.6s ease",
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Quick links */}
          <div style={glass}>
            <div style={{ fontSize:12, fontWeight:600, color:"#fff", marginBottom:10 }}>Quick Links</div>
            {[
              { icon:"👨‍🏫", label:"Select Supervisor",  route:"/supervisors"  },
              { icon:"💡", label:"Browse Ideas",         route:"/ideas"        },
              { icon:"📋", label:"Register Defense",     route:"/title-defense"},
              { icon:"📜", label:"Rules & Regulations",  route:"/rules"        },
              { icon:"📨", label:"Send Feedback",        route:"/feedback"     },
            ].map(l => (
              <button key={l.label} onClick={() => router.push(l.route)}
                style={{
                  display:"block", width:"100%", padding:"8px 10px", marginBottom:5,
                  borderRadius:9, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)",
                  color:"rgba(255,255,255,0.6)", fontSize:11, cursor:"pointer", textAlign:"left",
                }}>
                {l.icon} {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* ── Right column ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Personal Info — read-only (set at registration) */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>Personal Information</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
              {field("Full Name",   "name",      "", true)}
              {field("Student ID",  "studentId", "", true)}
              {field("Email",       "email",     "", true)}
              {field("Phone",       "phone",     "+880 1700-000000")}
            </div>
          </div>

          {/* Academic Info */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>Academic Information</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0 16px" }}>
              {field("Department",  "dept",     "", true)}
              {field("Batch",       "batch",    "e.g. 56")}
              {field("Semester",    "semester", "e.g. 8th")}
              {field("CGPA",        "cgpa",     "e.g. 3.75")}
              {field("Section",     "section",  "e.g. A")}
              {field("Shift",       "shift",    "Day / Evening")}
            </div>
          </div>

          {/* Thesis & Skills */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>Thesis & Skills</div>

            <div style={{ marginBottom:12 }}>
              <label style={{
                display:"block", fontSize:11, color:"rgba(255,255,255,0.4)",
                marginBottom:5, textTransform:"uppercase", letterSpacing:"0.3px",
              }}>Thesis Topic Idea</label>
              <textarea
                rows={3}
                value={draft.topicIdea ?? ""}
                disabled={!editing}
                onChange={e => setDraft(p => p ? { ...p, topicIdea: e.target.value } : p)}
                style={{
                  width:"100%", padding:"10px 12px", borderRadius:10, boxSizing:"border-box",
                  background: editing ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.04)",
                  border: editing ? "1px solid rgba(53,138,221,0.4)" : "1px solid rgba(255,255,255,0.08)",
                  color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif",
                  outline:"none", resize:"vertical",
                }}
              />
            </div>

            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0 16px" }}>
              {field("Skills",   "skills",   "Python, React, ...")}
              {field("GitHub",   "github",   "github.com/username")}
              {field("LinkedIn", "linkedin", "linkedin.com/in/...")}
            </div>
          </div>

          {/* Edit action buttons */}
          {editing && (
            <div style={{ display:"flex", gap:10 }}>
              <button
                onClick={handleSave}
                disabled={saving}
                style={{
                  flex:1, padding:"12px", borderRadius:12, border:"none",
                  background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
                  fontSize:13, fontWeight:600, cursor: saving ? "not-allowed" : "pointer",
                  fontFamily:"'Outfit',sans-serif", opacity: saving ? 0.7 : 1,
                }}
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
              <button
                onClick={() => { setDraft({ ...profile }); setEditing(false); }}
                style={{
                  padding:"12px 20px", borderRadius:12,
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.6)", fontSize:13, cursor:"pointer",
                  fontFamily:"'Outfit',sans-serif",
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)",
          zIndex:999, padding:"12px 22px", borderRadius:14,
          background: toast.ok ? "rgba(39,80,10,0.92)" : "rgba(226,75,74,0.92)",
          border: `1px solid ${toast.ok ? "rgba(96,180,80,0.4)" : "rgba(226,75,74,0.4)"}`,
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