"use client";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ref, onValue, push, set } from "firebase/database";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";

/* ─── Types ─────────────────────────────────────────────── */
interface Idea {
  id: string;
  title: string;
  desc: string;
  cat: string;
  diff: string;
  supervisor: string;
  status: string;
  postedBy?: string;
  postedByName?: string;
  isStatic?: boolean;
  createdAt?: number;
}

/* ─── Static seed ideas (always shown) ─────────────────── */
const STATIC_IDEAS: Omit<Idea, "id">[] = [
  {
    title: "AI-Powered Disease Detection from Medical Images",
    desc: "Use CNN models to classify chest X-rays and detect pneumonia, tuberculosis, and other lung conditions with high accuracy using transfer learning on pre-trained models like ResNet or VGG.",
    cat: "Machine Learning", diff: "Advanced",
    supervisor: "Dr. Rahman", status: "Active", isStatic: true,
  },
  {
    title: "Smart Campus Energy Management System",
    desc: "Monitor and automate power usage across university buildings using IoT sensors, MQTT protocol, and a real-time dashboard. Includes anomaly detection to flag unusual consumption.",
    cat: "IoT", diff: "Medium",
    supervisor: "Dr. Ahmed", status: "Active", isStatic: true,
  },
  {
    title: "Decentralized Certificate Verification System",
    desc: "Issue and verify academic certificates on the Ethereum blockchain using smart contracts and IPFS storage to prevent forgery and enable instant verification by employers.",
    cat: "Blockchain", diff: "Advanced",
    supervisor: "Dr. Hossain", status: "Active", isStatic: true,
  },
  {
    title: "Real-time Collaborative Code Editor",
    desc: "Build a VS Code-like browser editor with WebSocket-based live collaboration, syntax highlighting, and multi-cursor support — similar to how Google Docs works but for code.",
    cat: "Web Development", diff: "Medium",
    supervisor: "Prof. Khan", status: "Active", isStatic: true,
  },
  {
    title: "Network Intrusion Detection Using ML",
    desc: "Train anomaly detection models on the NSL-KDD dataset to identify malicious network traffic in real time. Implement a dashboard showing live alerts and attack classification.",
    cat: "Cybersecurity", diff: "Advanced",
    supervisor: "Dr. Hossain", status: "Active", isStatic: true,
  },
  {
    title: "Student Performance Prediction Dashboard",
    desc: "Predict final grades using attendance records, quiz scores, and assignment history. Use regression and ensemble models, then visualize insights for advisors on a web dashboard.",
    cat: "Data Science", diff: "Beginner",
    supervisor: "Dr. Ahmed", status: "Active", isStatic: true,
  },
  {
    title: "Campus Navigation AR App",
    desc: "Augmented reality mobile app that overlays directional arrows and building info on the camera feed to guide students across the DIU campus in real time using ARCore/ARKit.",
    cat: "Mobile App", diff: "Advanced",
    supervisor: "Prof. Khan", status: "Active", isStatic: true,
  },
  {
    title: "Bangla Handwriting Recognition System",
    desc: "Deep learning model to recognize and digitize handwritten Bangla text from scanned images using CNN + LSTM architecture. Includes a web interface for uploading and converting documents.",
    cat: "Machine Learning", diff: "Medium",
    supervisor: "Dr. Rahman", status: "Active", isStatic: true,
  },
  {
    title: "Smart Attendance System with Face Recognition",
    desc: "Automate class attendance using a Raspberry Pi camera and a face recognition model built with OpenCV and dlib. Attendance logs are stored in Firebase and accessible by faculty.",
    cat: "IoT", diff: "Medium",
    supervisor: "Dr. Ahmed", status: "Active", isStatic: true,
  },
];

/* ─── Helpers ────────────────────────────────────────────── */
const categories = ["All","Machine Learning","Web Development","IoT","Cybersecurity","Blockchain","Mobile App","Data Science"];
const difficulties = ["All", "Beginner", "Medium", "Advanced"];

const catColors: Record<string, string> = {
  "Machine Learning": "#64aaff", "Web Development": "#64aaff",
  "IoT": "#5dca6a", "Cybersecurity": "#f87171",
  "Blockchain": "#a78bfa", "Mobile App": "#f5c34a",
  "Data Science": "#a3e08a",
};

const diffColors: Record<string, { color: string; bg: string }> = {
  Beginner: { color:"#a3e08a", bg:"rgba(39,80,10,0.3)"      },
  Medium:   { color:"#f5c34a", bg:"rgba(186,117,23,0.2)"    },
  Advanced: { color:"#f87171", bg:"rgba(226,75,74,0.2)"     },
};

const thumbGrads: Record<string, string> = {
  "Machine Learning": "linear-gradient(135deg,#0c2a4a,#185FA5)",
  "Web Development":  "linear-gradient(135deg,#0c2233,#185FA5)",
  "IoT":              "linear-gradient(135deg,#0a2e1e,#0f6e56)",
  "Cybersecurity":    "linear-gradient(135deg,#2a0a0a,#a32d2d)",
  "Blockchain":       "linear-gradient(135deg,#1a1040,#4a1a6e)",
  "Mobile App":       "linear-gradient(135deg,#2a1a00,#ba7517)",
  "Data Science":     "linear-gradient(135deg,#0a2010,#3B6D11)",
};

const orbs = [
  { w:340, h:340, bg:"#1a4fa0", top:"-60px",   right:"-40px" },
  { w:260, h:260, bg:"#0d6e56", bottom:"-40px", left:"-40px" },
  { w:160, h:160, bg:"#4a1a6e", top:"45%",      left:"35%"   },
];

const inputStyle: React.CSSProperties = {
  width:"100%", padding:"10px 12px", borderRadius:10, boxSizing:"border-box",
  background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
  color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif", outline:"none",
};

/* ─── Detail Modal ───────────────────────────────────────── */
function IdeaModal({ idea, onClose }: { idea: Idea; onClose: () => void }) {
  const catColor = catColors[idea.cat] ?? "#64aaff";
  const diff     = diffColors[idea.diff] ?? diffColors.Medium;
  const thumb    = thumbGrads[idea.cat]  ?? "linear-gradient(135deg,#0c2a4a,#185FA5)";

  return (
    <div
      onClick={onClose}
      style={{
        position:"fixed", inset:0, zIndex:300,
        background:"rgba(0,0,0,0.7)", backdropFilter:"blur(8px)",
        display:"flex", alignItems:"center", justifyContent:"center", padding:20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width:"100%", maxWidth:560,
          background:"#07213d", border:"1px solid rgba(255,255,255,0.14)",
          borderRadius:22, overflow:"hidden",
          boxShadow:"0 20px 80px rgba(0,0,0,0.8)",
        }}
      >
        {/* Thumbnail */}
        <div style={{
          height:120, background:thumb,
          display:"flex", alignItems:"center", justifyContent:"center",
          position:"relative",
        }}>
          <div style={{
            width:48, height:48, borderRadius:"50%",
            background:"rgba(255,255,255,0.15)", backdropFilter:"blur(8px)",
            border:"1px solid rgba(255,255,255,0.3)",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:22,
          }}>💡</div>
          <button
            onClick={onClose}
            style={{
              position:"absolute", top:12, right:12,
              background:"rgba(0,0,0,0.4)", border:"1px solid rgba(255,255,255,0.15)",
              borderRadius:8, color:"rgba(255,255,255,0.7)", fontSize:13,
              padding:"3px 10px", cursor:"pointer", fontFamily:"'Outfit',sans-serif",
            }}
          >✕</button>
          {idea.isStatic && (
            <div style={{
              position:"absolute", top:12, left:12, fontSize:9, padding:"2px 8px",
              borderRadius:20, background:"rgba(24,95,165,0.8)", color:"#fff", fontWeight:600,
            }}>EXAMPLE</div>
          )}
          {!idea.isStatic && (
            <div style={{
              position:"absolute", top:12, left:12, fontSize:9, padding:"2px 8px",
              borderRadius:20, background:"rgba(39,80,10,0.85)", color:"#a3e08a", fontWeight:600,
            }}>COMMUNITY</div>
          )}
        </div>

        {/* Body */}
        <div style={{ padding:24 }}>
          <div style={{ display:"flex", gap:6, marginBottom:10 }}>
            <span style={{ fontSize:9, padding:"2px 8px", borderRadius:20, background:`${catColor}22`, color:catColor, fontWeight:600, textTransform:"uppercase", letterSpacing:"0.5px" }}>{idea.cat}</span>
            <span style={{ fontSize:9, padding:"2px 8px", borderRadius:20, background:diff.bg, color:diff.color }}>{idea.diff}</span>
          </div>

          <h2 style={{ fontSize:18, fontWeight:700, color:"#fff", lineHeight:1.4, marginBottom:12 }}>{idea.title}</h2>

          <p style={{ fontSize:13, color:"rgba(255,255,255,0.55)", lineHeight:1.8, marginBottom:18 }}>{idea.desc}</p>

          <div style={{
            display:"grid", gridTemplateColumns:"1fr 1fr", gap:10,
            padding:14, borderRadius:12, background:"rgba(255,255,255,0.04)",
            border:"1px solid rgba(255,255,255,0.07)", marginBottom:18,
          }}>
            {[
              ["👨‍🏫", "Supervisor", idea.supervisor],
              ["📊", "Difficulty",  idea.diff],
              ["🏷",  "Category",   idea.cat],
              ["✅", "Status",      idea.status],
              ...(idea.postedByName ? [["👤", "Posted by", idea.postedByName]] : []),
            ].map(([icon, label, val]) => (
              <div key={label as string}>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.3)", marginBottom:3 }}>{icon} {label}</div>
                <div style={{ fontSize:13, fontWeight:500, color:"#fff" }}>{val}</div>
              </div>
            ))}
          </div>

          <button
            onClick={onClose}
            style={{
              width:"100%", padding:"11px", borderRadius:12, border:"none",
              background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
              fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif",
            }}
          >Close</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Submit Modal ───────────────────────────────────────── */
function SubmitModal({
  onClose, onSubmit, userName,
}: { onClose: () => void; onSubmit: (data: Omit<Idea,"id"|"postedBy"|"postedByName"|"isStatic"|"createdAt">) => Promise<void>; userName: string }) {
  const [form, setForm] = useState({
    title:"", desc:"", cat:"Machine Learning", diff:"Medium", supervisor:"",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    if (!form.title.trim() || !form.desc.trim() || !form.supervisor.trim()) {
      setError("Please fill in all fields."); return;
    }
    setSubmitting(true);
    await onSubmit({ ...form, status:"Active" });
    setSubmitting(false);
  };

  return (
    <div
      onClick={onClose}
      style={{
        position:"fixed", inset:0, zIndex:300,
        background:"rgba(0,0,0,0.7)", backdropFilter:"blur(8px)",
        display:"flex", alignItems:"center", justifyContent:"center", padding:20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width:"100%", maxWidth:500,
          background:"#07213d", border:"1px solid rgba(255,255,255,0.14)",
          borderRadius:22, padding:24,
          boxShadow:"0 20px 80px rgba(0,0,0,0.8)",
        }}
      >
        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:20 }}>
          <div>
            <div style={{ fontSize:16, fontWeight:700, color:"#fff" }}>Submit a Project Idea</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginTop:2 }}>Posting as {userName}</div>
          </div>
          <button onClick={onClose} style={{ background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)", borderRadius:8, color:"rgba(255,255,255,0.5)", fontSize:14, padding:"3px 10px", cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>✕</button>
        </div>

        <div style={{ marginBottom:12 }}>
          <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5, textTransform:"uppercase", letterSpacing:"0.3px" }}>Title *</label>
          <input value={form.title} onChange={e => setForm(p=>({...p,title:e.target.value}))} placeholder="e.g. Smart Water Quality Monitor Using IoT" style={inputStyle} />
        </div>

        <div style={{ marginBottom:12 }}>
          <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5, textTransform:"uppercase", letterSpacing:"0.3px" }}>Description *</label>
          <textarea rows={4} value={form.desc} onChange={e => setForm(p=>({...p,desc:e.target.value}))} placeholder="Describe the idea, problem it solves, and technologies involved..." style={{ ...inputStyle, resize:"vertical", lineHeight:1.6 }} />
        </div>

        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12, marginBottom:12 }}>
          <div>
            <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5, textTransform:"uppercase", letterSpacing:"0.3px" }}>Category</label>
            <select value={form.cat} onChange={e => setForm(p=>({...p,cat:e.target.value}))} style={{ ...inputStyle, cursor:"pointer" }}>
              {["Machine Learning","Web Development","IoT","Cybersecurity","Blockchain","Mobile App","Data Science"].map(c=>(
                <option key={c} value={c} style={{background:"#07213d"}}>{c}</option>
              ))}
            </select>
          </div>
          <div>
            <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5, textTransform:"uppercase", letterSpacing:"0.3px" }}>Difficulty</label>
            <select value={form.diff} onChange={e => setForm(p=>({...p,diff:e.target.value}))} style={{ ...inputStyle, cursor:"pointer" }}>
              {["Beginner","Medium","Advanced"].map(d=>(
                <option key={d} value={d} style={{background:"#07213d"}}>{d}</option>
              ))}
            </select>
          </div>
        </div>

        <div style={{ marginBottom:16 }}>
          <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.4)", marginBottom:5, textTransform:"uppercase", letterSpacing:"0.3px" }}>Suggested Supervisor *</label>
          <input value={form.supervisor} onChange={e => setForm(p=>({...p,supervisor:e.target.value}))} placeholder="e.g. Dr. Rahman" style={inputStyle} />
        </div>

        {error && (
          <div style={{ marginBottom:12, padding:"9px 12px", borderRadius:9, background:"rgba(226,75,74,0.15)", border:"1px solid rgba(226,75,74,0.3)", color:"#f87171", fontSize:12 }}>
            ⚠️ {error}
          </div>
        )}

        <div style={{ display:"flex", gap:10 }}>
          <button
            onClick={handleSubmit}
            disabled={submitting}
            style={{
              flex:1, padding:"11px", borderRadius:12, border:"none",
              background: submitting ? "rgba(24,95,165,0.4)" : "linear-gradient(135deg,#185FA5,#0f6e56)",
              color:"#fff", fontSize:13, fontWeight:600, cursor: submitting ? "not-allowed" : "pointer",
              fontFamily:"'Outfit',sans-serif",
              display:"flex", alignItems:"center", justifyContent:"center", gap:8,
            }}
          >
            {submitting ? (
              <><span style={{ width:13, height:13, border:"2px solid rgba(255,255,255,0.3)", borderTopColor:"#fff", borderRadius:"50%", display:"inline-block", animation:"spin 0.7s linear infinite" }} />Submitting...</>
            ) : "Submit Idea"}
          </button>
          <button onClick={onClose} style={{ padding:"11px 18px", borderRadius:12, background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", color:"rgba(255,255,255,0.6)", fontSize:13, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>Cancel</button>
        </div>
      </div>
    </div>
  );
}

/* ─── Page ───────────────────────────────────────────────── */
export default function IdeasPage() {
  const router = useRouter();

  const [firebaseIdeas, setFirebaseIdeas] = useState<Idea[]>([]);
  const [activeCat, setActiveCat]         = useState("All");
  const [activeDiff, setActiveDiff]       = useState("All");
  const [search, setSearch]               = useState("");
  const [showSubmit, setShowSubmit]       = useState(false);
  const [selectedIdea, setSelectedIdea]   = useState<Idea | null>(null);
  const [currentUser, setCurrentUser]     = useState<{ uid: string; name: string } | null>(null);
  const [toast, setToast]                 = useState<string | null>(null);
  const [tab, setTab]                     = useState<"all" | "community">("all");

  const showToast = (msg: string) => { setToast(msg); setTimeout(() => setToast(null), 3000); };

  /* ── Auth (non-blocking — works for guests too) ── */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (user) {
        const { get, ref: dbRef } = await import("firebase/database");
        const snap = await get(dbRef(db, `users/${user.uid}`));
        if (snap.exists()) setCurrentUser({ uid: user.uid, name: snap.val().name ?? "Student" });
      }
    });
    return () => unsub();
  }, []);

  /* ── Load firebase ideas realtime ── */
  useEffect(() => {
    const unsub = onValue(ref(db, "ideas"), (snap) => {
      if (snap.exists()) {
        const list = Object.entries(snap.val())
          .map(([id, v]: any) => ({ id, ...v }))
          .filter((i: Idea) => i.status === "Active")
          .sort((a: Idea, b: Idea) => (b.createdAt ?? 0) - (a.createdAt ?? 0));
        setFirebaseIdeas(list);
      } else setFirebaseIdeas([]);
    });
    return () => unsub();
  }, []);

  /* ── Merge static + firebase ── */
  const staticWithIds: Idea[] = STATIC_IDEAS.map((s, i) => ({ ...s, id: `static-${i}` }));
  const allIdeas = tab === "community"
    ? firebaseIdeas
    : [...staticWithIds, ...firebaseIdeas];

  /* ── Filter ── */
  const filtered = allIdeas.filter(i =>
    (activeCat  === "All" || i.cat  === activeCat)  &&
    (activeDiff === "All" || i.diff === activeDiff) &&
    (i.title.toLowerCase().includes(search.toLowerCase()) ||
     i.desc.toLowerCase().includes(search.toLowerCase()) ||
     i.supervisor.toLowerCase().includes(search.toLowerCase()))
  );

  /* ── Submit idea to Firebase ── */
  const handleSubmitIdea = async (data: Omit<Idea,"id"|"postedBy"|"postedByName"|"isStatic"|"createdAt">) => {
    if (!currentUser) { showToast("⚠️ Please log in to submit an idea."); return; }
    const newRef = push(ref(db, "ideas"));
    await set(newRef, {
      ...data,
      postedBy:     currentUser.uid,
      postedByName: currentUser.name,
      isStatic:     false,
      createdAt:    Date.now(),
    });
    setShowSubmit(false);
    showToast("✓ Your idea has been submitted!");
  };

  const communityCount = firebaseIdeas.length;

  return (
    <div style={{ minHeight:"100vh", background:"#04152e", fontFamily:"'Outfit',sans-serif", position:"relative", overflow:"hidden" }}>

      {orbs.map((o, i) => (
        <div key={i} style={{
          position:"absolute", width:o.w, height:o.h, borderRadius:"50%",
          background:o.bg, top:o.top,
          left:(o as any).left, right:(o as any).right, bottom:(o as any).bottom,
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

        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Project Ideas</div>

        <button
          onClick={() => currentUser ? setShowSubmit(true) : showToast("⚠️ Please log in to submit an idea.")}
          style={{
            padding:"6px 14px", borderRadius:8, border:"none", fontSize:12, fontWeight:500,
            fontFamily:"'Outfit',sans-serif", cursor:"pointer",
            background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
          }}
        >+ Submit Idea</button>
      </div>

      <div style={{ position:"relative", zIndex:10, padding:20 }}>

        {/* Stats strip */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:18 }}>
          {[
            ["💡", `${staticWithIds.length + communityCount}+`, "Total Ideas"  ],
            ["🌐", `${communityCount}`,                         "Community"    ],
            ["🏷", `${categories.length - 1}`,                 "Categories"   ],
            ["📊", `${filtered.length}`,                       "Showing Now"  ],
          ].map(([icon, val, lbl]) => (
            <div key={lbl as string} style={{
              background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)",
              borderRadius:12, padding:"10px 14px", display:"flex", alignItems:"center", gap:10,
            }}>
              <span style={{ fontSize:18 }}>{icon}</span>
              <div>
                <div style={{ fontSize:16, fontWeight:600, color:"#fff" }}>{val}</div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{lbl}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", gap:8, marginBottom:16 }}>
          {(["all","community"] as const).map(t => (
            <button key={t} onClick={() => setTab(t)} style={{
              padding:"7px 16px", borderRadius:20, fontSize:12, fontWeight:500,
              fontFamily:"'Outfit',sans-serif", cursor:"pointer",
              border: tab === t ? "1px solid rgba(53,138,221,0.6)" : "1px solid rgba(255,255,255,0.1)",
              background: tab === t ? "rgba(24,95,165,0.35)" : "rgba(255,255,255,0.05)",
              color: tab === t ? "#fff" : "rgba(255,255,255,0.45)",
            }}>
              {t === "all" ? `All Ideas` : `Community (${communityCount})`}
            </button>
          ))}
        </div>

        {/* Search */}
        <div style={{ display:"flex", gap:10, marginBottom:14 }}>
          <div style={{
            flex:1, display:"flex", alignItems:"center", gap:8,
            background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
            borderRadius:12, padding:"10px 14px",
          }}>
            <span style={{ fontSize:13, color:"rgba(255,255,255,0.3)" }}>🔍</span>
            <input
              value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search ideas, topics, supervisors..."
              style={{ background:"transparent", border:"none", outline:"none", color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif", flex:1 }}
            />
            {search && <span onClick={() => setSearch("")} style={{ color:"rgba(255,255,255,0.3)", cursor:"pointer", fontSize:13 }}>✕</span>}
          </div>
        </div>

        {/* Category pills */}
        <div style={{ display:"flex", gap:7, flexWrap:"wrap", marginBottom:10 }}>
          {categories.map(c => (
            <button key={c} onClick={() => setActiveCat(c)} style={{
              padding:"5px 13px", borderRadius:20, fontSize:11, fontWeight:500,
              fontFamily:"'Outfit',sans-serif", cursor:"pointer",
              border: activeCat === c ? "1px solid rgba(53,138,221,0.6)" : "1px solid rgba(255,255,255,0.1)",
              background: activeCat === c ? "rgba(24,95,165,0.35)" : "rgba(255,255,255,0.05)",
              color: activeCat === c ? "#fff" : "rgba(255,255,255,0.45)",
            }}>{c}</button>
          ))}
        </div>

        {/* Difficulty pills */}
        <div style={{ display:"flex", gap:7, flexWrap:"wrap", marginBottom:18 }}>
          {difficulties.map(d => {
            const dc = d !== "All" ? diffColors[d] : null;
            return (
              <button key={d} onClick={() => setActiveDiff(d)} style={{
                padding:"5px 13px", borderRadius:20, fontSize:11, fontWeight:500,
                fontFamily:"'Outfit',sans-serif", cursor:"pointer",
                border: activeDiff === d ? `1px solid ${dc?.color ?? "rgba(53,138,221,0.6)"}` : "1px solid rgba(255,255,255,0.1)",
                background: activeDiff === d ? (dc ? `${dc.bg}` : "rgba(24,95,165,0.35)") : "rgba(255,255,255,0.05)",
                color: activeDiff === d ? (dc?.color ?? "#fff") : "rgba(255,255,255,0.45)",
              }}>{d}</button>
            );
          })}
        </div>

        {/* Cards grid */}
        {filtered.length === 0 ? (
          <div style={{ textAlign:"center", padding:"3rem", color:"rgba(255,255,255,0.3)", fontSize:14 }}>
            {tab === "community" && communityCount === 0
              ? "No community ideas yet. Be the first to submit one! ✨"
              : `No ideas found for "${search}"`}
          </div>
        ) : (
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
            {filtered.map(idea => {
              const catColor = catColors[idea.cat] ?? "#64aaff";
              const diff     = diffColors[idea.diff] ?? diffColors.Medium;
              const thumb    = thumbGrads[idea.cat]  ?? "linear-gradient(135deg,#0c2a4a,#185FA5)";

              return (
                <div
                  key={idea.id}
                  onClick={() => setSelectedIdea(idea)}
                  style={{
                    background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                    borderRadius:18, overflow:"hidden", cursor:"pointer",
                    transition:"border-color 0.2s, transform 0.15s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.28)"; e.currentTarget.style.transform="translateY(-2px)"; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor="rgba(255,255,255,0.1)";  e.currentTarget.style.transform="translateY(0)"; }}
                >
                  {/* Thumbnail */}
                  <div style={{ height:100, background:thumb, position:"relative", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    <div style={{
                      width:36, height:36, borderRadius:"50%",
                      background:"rgba(255,255,255,0.2)", backdropFilter:"blur(8px)",
                      border:"1px solid rgba(255,255,255,0.3)",
                      display:"flex", alignItems:"center", justifyContent:"center", fontSize:16,
                    }}>💡</div>

                    {/* Source badge */}
                    <div style={{
                      position:"absolute", top:8, right:8, fontSize:8, padding:"2px 7px",
                      borderRadius:20, fontWeight:600,
                      background: idea.isStatic ? "rgba(24,95,165,0.85)" : "rgba(39,80,10,0.85)",
                      color: idea.isStatic ? "#fff" : "#a3e08a",
                    }}>
                      {idea.isStatic ? "EXAMPLE" : "COMMUNITY"}
                    </div>
                  </div>

                  {/* Body */}
                  <div style={{ padding:14 }}>
                    <div style={{ fontSize:9, textTransform:"uppercase", letterSpacing:"0.5px", fontWeight:600, color:catColor, marginBottom:6 }}>{idea.cat}</div>
                    <div style={{ fontSize:13, fontWeight:600, color:"#fff", lineHeight:1.4, marginBottom:6, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>{idea.title}</div>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", lineHeight:1.6, marginBottom:10, display:"-webkit-box", WebkitLineClamp:2, WebkitBoxOrient:"vertical", overflow:"hidden" }}>{idea.desc}</div>
                    <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                      <span style={{ fontSize:9, padding:"3px 8px", borderRadius:20, background:diff.bg, color:diff.color }}>{idea.diff}</span>
                      <span style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{idea.supervisor}</span>
                    </div>
                    {idea.postedByName && (
                      <div style={{ fontSize:10, color:"rgba(255,255,255,0.25)", marginTop:6 }}>
                        by {idea.postedByName}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modals */}
      {selectedIdea && <IdeaModal idea={selectedIdea} onClose={() => setSelectedIdea(null)} />}
      {showSubmit && currentUser && (
        <SubmitModal
          onClose={() => setShowSubmit(false)}
          onSubmit={handleSubmitIdea}
          userName={currentUser.name}
        />
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)",
          zIndex:999, padding:"12px 22px", borderRadius:14,
          background: toast.includes("⚠️") ? "rgba(226,75,74,0.92)" : "rgba(39,80,10,0.92)",
          border:`1px solid ${toast.includes("⚠️") ? "rgba(226,75,74,0.4)" : "rgba(96,180,80,0.4)"}`,
          color: toast.includes("⚠️") ? "#f87171" : "#a3e08a",
          fontSize:13, fontWeight:500, fontFamily:"'Outfit',sans-serif",
          boxShadow:"0 8px 30px rgba(0,0,0,0.5)", whiteSpace:"nowrap",
        }}>
          {toast}
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}