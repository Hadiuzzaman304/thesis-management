"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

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

export default function ProfilePage() {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [profile, setProfile] = useState({
    name:      "Rahul Hasan",
    id:        "221-15-5678",
    email:     "rahul@diu.edu.bd",
    phone:     "+880 1700-000099",
    dept:      "Computer Science & Engineering",
    semester:  "8th",
    cgpa:      "3.72",
    batch:     "221",
    section:   "A",
    shift:     "Day",
    topicIdea: "AI-based Traffic Management using Deep Reinforcement Learning",
    skills:    "Python, TensorFlow, React, Node.js, MySQL",
    github:    "github.com/rahulhasan",
    linkedin:  "linkedin.com/in/rahulhasan",
  });
  const [draft, setDraft] = useState({ ...profile });

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = () => {
    setProfile({ ...draft });
    setEditing(false);
    showToastMsg("✓ Profile updated successfully");
  };

  const field = (label: string, key: keyof typeof profile, placeholder = "") => (
    <div style={{ marginBottom: 12 }}>
      <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.4)",
        marginBottom:5, textTransform:"uppercase", letterSpacing:"0.3px" }}>{label}</label>
      <input type="text" value={draft[key]}
        onChange={e => setDraft(p => ({ ...p, [key]: e.target.value }))}
        disabled={!editing}
        placeholder={placeholder}
        style={{ width:"100%", padding:"10px 12px", borderRadius:10, boxSizing:"border-box",
          background: editing ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.04)",
          border: editing ? "1px solid rgba(53,138,221,0.4)" : "1px solid rgba(255,255,255,0.08)",
          color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif", outline:"none" }} />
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
        justifyContent:"space-between", padding:"13px 24px",
        borderBottom:"1px solid rgba(255,255,255,0.08)",
        background:"rgba(4,21,46,0.6)", backdropFilter:"blur(20px)" }}>
        <button onClick={() => router.back()} style={{ display:"flex", alignItems:"center", gap:6,
          fontSize:12, color:"rgba(255,255,255,0.5)", cursor:"pointer",
          background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)",
          borderRadius:8, padding:"5px 10px", fontFamily:"'Outfit',sans-serif" }}>← Back</button>
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>My Profile</div>
        <button onClick={() => editing ? handleSave() : setEditing(true)}
          style={{ padding:"6px 14px", borderRadius:8, border:"none", fontSize:12, fontWeight:500,
            fontFamily:"'Outfit',sans-serif", cursor:"pointer",
            background: editing ? "linear-gradient(135deg,#185FA5,#0f6e56)" : "rgba(255,255,255,0.09)",
            color:"#fff" }}>
          {editing ? "Save Changes" : "Edit Profile"}
        </button>
      </div>

      <div style={{ position:"relative", zIndex:10, padding:20,
        display:"grid", gridTemplateColumns:"260px 1fr", gap:16 }}>

        {/* Left: Avatar + status */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          <div style={{ ...glass, textAlign:"center" }}>
            <div style={{ width:72, height:72, borderRadius:18, margin:"0 auto 12px",
              background:"linear-gradient(135deg,#185FA5,#2a1a6e)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:26, fontWeight:600, color:"#fff",
              boxShadow:"0 0 30px rgba(24,95,165,0.4)" }}>
              {profile.name.split(" ").map(n => n[0]).join("")}
            </div>
            <div style={{ fontSize:16, fontWeight:600, color:"#fff" }}>{profile.name}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:3 }}>{profile.id}</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>{profile.dept}</div>
            <div style={{ marginTop:12, display:"inline-flex", alignItems:"center", gap:5,
              background:"rgba(186,117,23,0.25)", border:"1px solid rgba(186,117,23,0.35)",
              borderRadius:20, padding:"4px 12px", fontSize:11, color:"#f5c34a" }}>
              <span style={{ width:5, height:5, borderRadius:"50%", background:"#f5c34a", display:"inline-block" }} />
              No Supervisor Yet
            </div>
          </div>

          {/* Progress */}
          <div style={glass}>
            <div style={{ fontSize:12, fontWeight:600, color:"#fff", marginBottom:12 }}>My Progress</div>
            {[
              { lbl:"Profile Complete",    val:80, grad:"#185FA5,#5dca6a" },
              { lbl:"Supervisor Selected", val:0,  grad:"#ba7517,#e24b4a" },
              { lbl:"Title Submitted",     val:0,  grad:"#ba7517,#e24b4a" },
              { lbl:"Defense Registered",  val:0,  grad:"#ba7517,#e24b4a" },
            ].map(p => (
              <div key={p.lbl} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:10, color:"rgba(255,255,255,0.45)" }}>{p.lbl}</span>
                  <span style={{ fontSize:10, color:"#fff", fontWeight:500 }}>{p.val}%</span>
                </div>
                <div style={{ height:4, borderRadius:2, background:"rgba(255,255,255,0.08)", overflow:"hidden" }}>
                  <div style={{ height:"100%", borderRadius:2, width:`${p.val}%`,
                    background:`linear-gradient(90deg,${p.grad})` }} />
                </div>
              </div>
            ))}
          </div>

          {/* Quick links */}
          <div style={glass}>
            <div style={{ fontSize:12, fontWeight:600, color:"#fff", marginBottom:10 }}>Quick Links</div>
            {[
              { icon:"👨‍🏫", label:"Select Supervisor",  route:"/supervisor/1" },
              { icon:"💡", label:"Browse Ideas",         route:"/ideas"        },
              { icon:"📋", label:"Register Defense",     route:"/title-defense"},
              { icon:"📜", label:"Rules & Regulations",  route:"/rules"        },
              { icon:"📨", label:"Send Feedback",        route:"/feedback"     },
            ].map(l => (
              <button key={l.label} onClick={() => router.push(l.route)}
                style={{ display:"block", width:"100%", padding:"8px 10px", marginBottom:5,
                  borderRadius:9, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(255,255,255,0.04)", border:"1px solid rgba(255,255,255,0.08)",
                  color:"rgba(255,255,255,0.6)", fontSize:11, cursor:"pointer", textAlign:"left" }}>
                {l.icon} {l.label}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Editable fields */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Personal Info */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>Personal Information</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 16px" }}>
              {field("Full Name",   "name")}
              {field("Student ID",  "id")}
              {field("Email",       "email")}
              {field("Phone",       "phone")}
            </div>
          </div>

          {/* Academic Info */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>Academic Information</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0 16px" }}>
              {field("Department",  "dept")}
              {field("Semester",    "semester")}
              {field("CGPA",        "cgpa")}
              {field("Batch",       "batch")}
              {field("Section",     "section")}
              {field("Shift",       "shift")}
            </div>
          </div>

          {/* Thesis Info */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>Thesis & Skills</div>
            <div style={{ marginBottom:12 }}>
              <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.4)",
                marginBottom:5, textTransform:"uppercase", letterSpacing:"0.3px" }}>Thesis Topic Idea</label>
              <textarea rows={3} value={draft.topicIdea} disabled={!editing}
                onChange={e => setDraft(p => ({ ...p, topicIdea: e.target.value }))}
                style={{ width:"100%", padding:"10px 12px", borderRadius:10, boxSizing:"border-box",
                  background: editing ? "rgba(255,255,255,0.09)" : "rgba(255,255,255,0.04)",
                  border: editing ? "1px solid rgba(53,138,221,0.4)" : "1px solid rgba(255,255,255,0.08)",
                  color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif",
                  outline:"none", resize:"vertical" }} />
            </div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr 1fr", gap:"0 16px" }}>
              {field("Skills",   "skills")}
              {field("GitHub",   "github")}
              {field("LinkedIn", "linkedin")}
            </div>
          </div>

          {editing && (
            <div style={{ display:"flex", gap:10 }}>
              <button onClick={handleSave}
                style={{ flex:1, padding:"12px", borderRadius:12, border:"none",
                  background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
                  fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
                Save Changes
              </button>
              <button onClick={() => { setDraft({ ...profile }); setEditing(false); }}
                style={{ padding:"12px 20px", borderRadius:12,
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.6)", fontSize:13, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {toast && (
        <div style={{ position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)",
          zIndex:999, padding:"12px 22px", borderRadius:14,
          background:"rgba(39,80,10,0.92)", border:"1px solid rgba(96,180,80,0.4)",
          color:"#a3e08a", fontSize:13, fontWeight:500, fontFamily:"'Outfit',sans-serif",
          boxShadow:"0 8px 30px rgba(0,0,0,0.5)", whiteSpace:"nowrap" }}>
          {toast}
        </div>
      )}
    </div>
  );
}