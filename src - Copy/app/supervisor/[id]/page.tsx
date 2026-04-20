"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

// ─── Data (swap with Firestore fetch later) ───────────────────────────────────
const supervisors: Record<string, SupervisorData> = {
  "1": {
    initials: "MR", grad: "#185FA5,#0f6e56",
    name: "Dr. Mahbubur Rahman",
    title: "Associate Professor · CSE",
    email: "mahbub@diu.edu.bd",
    phone: "+880 1711-000001",
    room: "AB5, Room 412",
    experience: "12 Years",
    projects: "40+",
    filled: 2, total: 5,
    status: "open",
    about: "Dr. Rahman is an Associate Professor in the CSE department at DIU with over 12 years of research and teaching experience. His work focuses on applied machine learning, IoT systems, and intelligent transportation. He has supervised 40+ final year projects.",
    tags: ["Machine Learning", "IoT", "Deep Learning", "Computer Vision"],
    publications: [
      { title: "Smart Traffic Control Using Deep Reinforcement Learning", venue: "IEEE Access · 2023" },
      { title: "IoT-based Health Monitoring System for Rural Bangladesh",  venue: "Springer · 2022" },
      { title: "Federated Learning on Edge Devices: A Survey",            venue: "ACM Computing Surveys · 2021" },
    ],
    students: [
      { initials: "RA", name: "Rafiq Ahmed",   id: "221-15-1234" },
      { initials: "TI", name: "Tasneem Islam", id: "221-15-5678" },
    ],
  },
  "2": {
    initials: "SK", grad: "#0f6e56,#185FA5",
    name: "Prof. Sabbir Khan",
    title: "Professor · SWE",
    email: "sabbir@diu.edu.bd",
    phone: "+880 1711-000002",
    room: "AB5, Room 308",
    experience: "18 Years",
    projects: "60+",
    filled: 4, total: 5,
    status: "almost",
    about: "Prof. Khan leads the Software Engineering research group at DIU. He specialises in web systems, AI-driven UX, and scalable backend architecture. He has published extensively and mentored many successful industry professionals.",
    tags: ["Web Development", "AI", "System Design", "Cloud"],
    publications: [
      { title: "Scalable Microservices for EdTech Platforms", venue: "IEEE Software · 2023" },
      { title: "AI-Assisted Code Review: A Study",           venue: "ACM ICSE · 2022" },
    ],
    students: [
      { initials: "MK", name: "Mehedi Khan",  id: "221-15-9012" },
      { initials: "SB", name: "Sadia Begum",  id: "221-15-3456" },
      { initials: "AR", name: "Arif Rahman",  id: "221-15-7890" },
      { initials: "NI", name: "Nadia Islam",  id: "221-15-2345" },
    ],
  },
  "3": {
    initials: "NA", grad: "#3B6D11,#0f6e56",
    name: "Dr. Nusrat Ahmed",
    title: "Assistant Professor · CSE",
    email: "nusrat@diu.edu.bd",
    phone: "+880 1711-000003",
    room: "AB4, Room 210",
    experience: "7 Years",
    projects: "20+",
    filled: 1, total: 5,
    status: "open",
    about: "Dr. Ahmed is a blockchain researcher and assistant professor with a focus on decentralised systems, smart contracts, and fintech applications. She actively collaborates with industry partners on applied research.",
    tags: ["Blockchain", "Smart Contracts", "Fintech", "Distributed Systems"],
    publications: [
      { title: "Decentralised Identity on Ethereum for Academic Records", venue: "Springer LNCS · 2023" },
      { title: "Smart Contract Vulnerability Analysis",                   venue: "IEEE Blockchain · 2022" },
    ],
    students: [
      { initials: "JH", name: "Jahed Hossain", id: "221-15-6789" },
    ],
  },
  "4": {
    initials: "FH", grad: "#2a1a6e,#a32d2d",
    name: "Dr. Faruque Hossain",
    title: "Associate Professor · IT",
    email: "faruque@diu.edu.bd",
    phone: "+880 1711-000004",
    room: "AB3, Room 501",
    experience: "10 Years",
    projects: "35+",
    filled: 3, total: 5,
    status: "open",
    about: "Dr. Hossain specialises in network security, cloud infrastructure, and ethical hacking. His research has been adopted by national cybersecurity agencies. He runs an active security lab at DIU.",
    tags: ["Cybersecurity", "Cloud", "Network Security", "Ethical Hacking"],
    publications: [
      { title: "Zero-Trust Architecture for University Networks",       venue: "IEEE Access · 2023" },
      { title: "Cloud-Native Security Patterns: A Practitioner Survey", venue: "ACM CCS · 2021" },
    ],
    students: [
      { initials: "RA", name: "Rafi Alam",    id: "221-15-1111" },
      { initials: "TK", name: "Tanvir Khan",  id: "221-15-2222" },
      { initials: "SP", name: "Sumaiya Popy", id: "221-15-3333" },
    ],
  },
};

type SupervisorData = {
  initials: string; grad: string; name: string; title: string;
  email: string; phone: string; room: string;
  experience: string; projects: string;
  filled: number; total: number; status: "open" | "almost" | "full";
  about: string; tags: string[];
  publications: { title: string; venue: string }[];
  students: { initials: string; name: string; id: string }[];
};

const orbs = [
  { w:380, h:380, bg:"#1a4fa0", top:"-80px",   left:"-60px"  },
  { w:260, h:260, bg:"#0d6e56", bottom:"-40px", right:"-40px" },
  { w:180, h:180, bg:"#2a1a6e", top:"50%",      right:"25%"   },
];

const glass: React.CSSProperties = {
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 18, padding: 18,
};

// ─── Toast ────────────────────────────────────────────────────────────────────
function Toast({ msg, type }: { msg: string; type: "success" | "info" }) {
  return (
    <div style={{
      position: "fixed", bottom: 28, left: "50%", transform: "translateX(-50%)",
      zIndex: 999, padding: "12px 22px", borderRadius: 14,
      background: type === "success" ? "rgba(39,80,10,0.92)" : "rgba(24,95,165,0.92)",
      border: `1px solid ${type === "success" ? "rgba(96,180,80,0.4)" : "rgba(53,138,221,0.4)"}`,
      color: type === "success" ? "#a3e08a" : "#64aaff",
      fontSize: 13, fontWeight: 500, fontFamily: "'Outfit',sans-serif",
      boxShadow: "0 8px 30px rgba(0,0,0,0.5)",
      whiteSpace: "nowrap",
    }}>
      {type === "success" ? "✓ " : "ℹ "}{msg}
    </div>
  );
}

// ─── Modal ────────────────────────────────────────────────────────────────────
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div
      onClick={onClose}
      style={{
        position: "fixed", inset: 0, zIndex: 200,
        background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: "100%", maxWidth: 420,
          background: "#07213d", border: "1px solid rgba(255,255,255,0.14)",
          borderRadius: 20, padding: 24,
          boxShadow: "0 16px 60px rgba(0,0,0,0.7)",
        }}
      >
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
          <div style={{ fontSize: 15, fontWeight: 600, color: "#fff" }}>{title}</div>
          <button onClick={onClose} style={{
            background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)",
            borderRadius: 8, color: "rgba(255,255,255,0.5)", fontSize: 14,
            padding: "3px 10px", cursor: "pointer", fontFamily: "'Outfit',sans-serif",
          }}>✕</button>
        </div>
        {children}
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────
export default function SupervisorProfile({ params }: { params: { id: string } }) {
  const router  = useRouter();
  const sv      = supervisors[params.id] ?? supervisors["1"];
  const pct     = (sv.filled / sv.total) * 100;
  const isFull  = sv.filled >= sv.total;

  const [requested,    setRequested]    = useState(false);
  const [toast,        setToast]        = useState<{ msg: string; type: "success" | "info" } | null>(null);
  const [showEmail,    setShowEmail]    = useState(false);
  const [showContact,  setShowContact]  = useState(false);
  const [emailBody,    setEmailBody]    = useState("");
  const [emailSent,    setEmailSent]    = useState(false);

  const showToast = (msg: string, type: "success" | "info" = "success") => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleRequest = () => {
    if (isFull)      return showToast("This supervisor has no open slots.", "info");
    if (requested)   return showToast("You already sent a request.", "info");
    setRequested(true);
    showToast("Request sent to " + sv.name + "!");
  };

  const handleSendEmail = () => {
    if (!emailBody.trim()) return;
    setEmailSent(true);
    setTimeout(() => {
      setShowEmail(false);
      setEmailSent(false);
      setEmailBody("");
      showToast("Email sent to " + sv.email);
    }, 900);
  };

  const statusBadge = isFull
    ? { bg: "rgba(226,75,74,0.25)", border: "rgba(226,75,74,0.35)", dot: "#f87171", text: "Full — No Slots", color: "#f87171" }
    : sv.status === "almost"
    ? { bg: "rgba(186,117,23,0.25)", border: "rgba(186,117,23,0.35)", dot: "#f5c34a", text: "Almost Full",      color: "#f5c34a" }
    : { bg: "rgba(39,80,10,0.4)",    border: "rgba(96,180,80,0.3)",   dot: "#5dca6a", text: "Accepting Students", color: "#a3e08a" };

  return (
    <div style={{ minHeight:"100vh", background:"#04152e", fontFamily:"'Outfit',sans-serif", position:"relative", overflow:"hidden" }}>

      {orbs.map((o, i) => (
        <div key={i} style={{
          position:"absolute", width:o.w, height:o.h, borderRadius:"50%", background:o.bg,
          top:o.top, left:(o as any).left, right:(o as any).right, bottom:(o as any).bottom,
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
          display:"flex", alignItems:"center", gap:6, fontSize:12,
          color:"rgba(255,255,255,0.5)", cursor:"pointer",
          background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.1)",
          borderRadius:8, padding:"5px 10px", fontFamily:"'Outfit',sans-serif",
        }}>← Back</button>

        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Supervisor Profile</div>

        {/* Navigation between supervisors */}
        <div style={{ display:"flex", gap:6 }}>
          {["1","2","3","4"].map(id => (
            <button
              key={id}
              onClick={() => router.push(`/supervisor/${id}`)}
              style={{
                width:28, height:28, borderRadius:8, fontSize:11, fontWeight:600,
                fontFamily:"'Outfit',sans-serif", cursor:"pointer",
                background: params.id === id ? "rgba(24,95,165,0.5)" : "rgba(255,255,255,0.07)",
                border: params.id === id ? "1px solid rgba(53,138,221,0.5)" : "1px solid rgba(255,255,255,0.1)",
                color: params.id === id ? "#fff" : "rgba(255,255,255,0.4)",
              }}
            >{id}</button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div style={{ position:"relative", zIndex:10, padding:20, display:"grid", gridTemplateColumns:"300px 1fr", gap:16 }}>

        {/* ── Left card ── */}
        <div style={{
          background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.13)",
          borderRadius:20, padding:22,
          display:"flex", flexDirection:"column", alignItems:"center", textAlign:"center",
        }}>
          <div style={{
            width:80, height:80, borderRadius:22,
            background:`linear-gradient(135deg,${sv.grad})`,
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:26, fontWeight:600, color:"#fff", marginBottom:14,
            boxShadow:"0 0 30px rgba(24,95,165,0.4)",
          }}>{sv.initials}</div>

          <div style={{ fontSize:18, fontWeight:600, color:"#fff", marginBottom:3 }}>{sv.name}</div>
          <div style={{ fontSize:12, color:"rgba(255,255,255,0.4)", marginBottom:14 }}>{sv.title}</div>

          {/* Status badge */}
          <div style={{
            display:"inline-flex", alignItems:"center", gap:5,
            background: statusBadge.bg, border: `1px solid ${statusBadge.border}`,
            borderRadius:20, padding:"4px 12px", fontSize:11, color: statusBadge.color, marginBottom:18,
          }}>
            <span style={{ width:5, height:5, borderRadius:"50%", background: statusBadge.dot, display:"inline-block" }} />
            {statusBadge.text}
          </div>

          {/* Slot bar */}
          <div style={{ width:"100%", background:"rgba(255,255,255,0.05)", borderRadius:12, padding:12, marginBottom:14 }}>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", textTransform:"uppercase", letterSpacing:"0.5px", marginBottom:8 }}>
              Slot Availability
            </div>
            <div style={{ height:6, borderRadius:3, background:"rgba(255,255,255,0.1)", overflow:"hidden", marginBottom:6 }}>
              <div style={{
                height:"100%", borderRadius:3, width:`${pct}%`,
                background: isFull ? "linear-gradient(90deg,#a32d2d,#e24b4a)"
                  : pct >= 60 ? "linear-gradient(90deg,#ba7517,#e24b4a)"
                  : "linear-gradient(90deg,#185FA5,#5dca6a)",
                transition: "width 0.6s ease",
              }} />
            </div>
            <div style={{ display:"flex", justifyContent:"space-between", fontSize:11, color:"rgba(255,255,255,0.4)" }}>
              <span><b style={{ color:"#fff" }}>{sv.filled}</b> filled</span>
              <span><b style={{ color:"#fff" }}>{sv.total - sv.filled}</b> open</span>
            </div>
          </div>

          {/* Request button */}
          <button
            onClick={handleRequest}
            disabled={isFull}
            style={{
              width:"100%", padding:12, borderRadius:12, border:"none",
              fontSize:13, fontWeight:600, fontFamily:"'Outfit',sans-serif",
              cursor: isFull ? "not-allowed" : "pointer", marginBottom:8,
              background: requested
                ? "rgba(39,80,10,0.5)"
                : isFull
                ? "rgba(255,255,255,0.06)"
                : "linear-gradient(135deg,#185FA5,#0f6e56)",
              color: requested ? "#a3e08a" : isFull ? "rgba(255,255,255,0.3)" : "#fff",
              border: requested ? "1px solid rgba(96,180,80,0.3)" : "none",
              transition:"all 0.3s",
            }}
          >
            {requested ? "✓ Request Sent" : isFull ? "No Slots Available" : "✓ Request as Supervisor"}
          </button>

          {/* Email button */}
          <button
            onClick={() => setShowEmail(true)}
            style={{
              width:"100%", padding:10, borderRadius:12,
              background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)",
              color:"rgba(255,255,255,0.6)", fontSize:12,
              fontFamily:"'Outfit',sans-serif", cursor:"pointer", marginBottom:8,
            }}
          >✉ Send Email</button>

          {/* Contact button */}
          <button
            onClick={() => setShowContact(true)}
            style={{
              width:"100%", padding:10, borderRadius:12,
              background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.12)",
              color:"rgba(255,255,255,0.6)", fontSize:12,
              fontFamily:"'Outfit',sans-serif", cursor:"pointer",
            }}
          >📞 View Contact</button>

          {/* Tags */}
          <div style={{ display:"flex", flexWrap:"wrap", gap:5, justifyContent:"center", marginTop:16 }}>
            {sv.tags.map(t => (
              <span key={t} style={{
                fontSize:10, padding:"3px 9px", borderRadius:20,
                background:"rgba(24,95,165,0.25)", color:"#64aaff",
              }}>{t}</span>
            ))}
          </div>
        </div>

        {/* ── Right column ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* About */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:10 }}>About</div>
            <p style={{ fontSize:12, color:"rgba(255,255,255,0.5)", lineHeight:1.7, margin:0 }}>{sv.about}</p>
          </div>

          {/* Details */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>Details</div>
            {[
              ["Department",         sv.title.split("·")[1]?.trim() === "CSE" ? "Computer Science & Engineering" : sv.title.split("·")[1]?.trim() === "SWE" ? "Software Engineering" : "Information Technology"],
              ["Designation",        sv.title.split("·")[0]?.trim()],
              ["Experience",         sv.experience],
              ["Projects Supervised",sv.projects],
              ["Office",             sv.room],
              ["Email",              sv.email],
            ].map(([l, v]) => (
              <div key={l} style={{
                display:"flex", justifyContent:"space-between", alignItems:"center",
                padding:"8px 0", borderBottom:"1px solid rgba(255,255,255,0.06)",
              }}>
                <span style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>{l}</span>
                <span style={{
                  fontSize:12, fontWeight:500,
                  color: l === "Email" ? "#64aaff" : "#fff",
                  cursor: l === "Email" ? "pointer" : "default",
                }}
                  onClick={() => l === "Email" && setShowEmail(true)}
                >{v}</span>
              </div>
            ))}
          </div>

          {/* Publications */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:10 }}>Recent Publications</div>
            {sv.publications.map((p, i) => (
              <div key={i} style={{
                display:"flex", gap:10, padding:"9px 0",
                borderBottom: i < sv.publications.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
              }}>
                <div style={{
                  width:28, height:28, borderRadius:7, background:"rgba(24,95,165,0.25)",
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, flexShrink:0,
                }}>📄</div>
                <div>
                  <div style={{ fontSize:12, color:"#fff", fontWeight:500, lineHeight:1.4, marginBottom:2 }}>{p.title}</div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{p.venue}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Current students */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:10 }}>
              Current Students
              <span style={{
                marginLeft:8, fontSize:10, padding:"2px 8px", borderRadius:20,
                background:"rgba(24,95,165,0.25)", color:"#64aaff",
              }}>{sv.students.length} / {sv.total}</span>
            </div>
            {sv.students.map((s, i) => (
              <div key={i} style={{
                display:"flex", alignItems:"center", gap:10, padding:"7px 0",
                borderBottom: i < sv.students.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
              }}>
                <div style={{
                  width:28, height:28, borderRadius:8,
                  background:`linear-gradient(135deg,${sv.grad})`,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  fontSize:10, fontWeight:600, color:"#fff", flexShrink:0,
                }}>{s.initials}</div>
                <div>
                  <div style={{ fontSize:12, color:"#fff", fontWeight:500 }}>{s.name}</div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginTop:1 }}>{s.id}</div>
                </div>
                <span style={{
                  marginLeft:"auto", fontSize:9, padding:"2px 7px", borderRadius:20,
                  background:"rgba(39,80,10,0.3)", color:"#a3e08a",
                }}>Active</span>
              </div>
            ))}
          </div>

        </div>
      </div>

      {/* ── Email modal ── */}
      {showEmail && (
        <Modal title={`Email ${sv.name}`} onClose={() => { setShowEmail(false); setEmailBody(""); setEmailSent(false); }}>
          <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)", marginBottom:14 }}>To: {sv.email}</div>
          <textarea
            value={emailBody}
            onChange={e => setEmailBody(e.target.value)}
            placeholder={`Dear ${sv.name},\n\nI am a final year student interested in working under your supervision for my thesis project on...\n\nThank you.`}
            rows={7}
            style={{
              width:"100%", padding:"12px 14px", borderRadius:12,
              background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
              color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif",
              resize:"vertical", outline:"none", boxSizing:"border-box", lineHeight:1.6,
            }}
          />
          <button
            onClick={handleSendEmail}
            disabled={emailSent || !emailBody.trim()}
            style={{
              marginTop:12, width:"100%", padding:"11px",
              borderRadius:12, border:"none", fontFamily:"'Outfit',sans-serif",
              fontSize:13, fontWeight:600, cursor: emailSent ? "not-allowed" : "pointer",
              background: emailSent ? "rgba(39,80,10,0.5)" : "linear-gradient(135deg,#185FA5,#0f6e56)",
              color: emailSent ? "#a3e08a" : "#fff",
            }}
          >{emailSent ? "✓ Sending..." : "Send Email"}</button>
        </Modal>
      )}

      {/* ── Contact modal ── */}
      {showContact && (
        <Modal title="Contact Details" onClose={() => setShowContact(false)}>
          {[
            { icon:"✉", label:"Email",  value: sv.email },
            { icon:"📞", label:"Phone",  value: sv.phone },
            { icon:"🏢", label:"Office", value: sv.room  },
          ].map(row => (
            <div key={row.label} style={{
              display:"flex", alignItems:"center", gap:12, padding:"12px 0",
              borderBottom:"1px solid rgba(255,255,255,0.07)",
            }}>
              <div style={{
                width:34, height:34, borderRadius:9, background:"rgba(24,95,165,0.2)",
                display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, flexShrink:0,
              }}>{row.icon}</div>
              <div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:2, textTransform:"uppercase", letterSpacing:"0.4px" }}>{row.label}</div>
                <div style={{ fontSize:13, color:"#fff", fontWeight:500 }}>{row.value}</div>
              </div>
            </div>
          ))}
          <button
            onClick={() => { setShowContact(false); setShowEmail(true); }}
            style={{
              marginTop:14, width:"100%", padding:"10px",
              borderRadius:12, border:"none", fontFamily:"'Outfit',sans-serif",
              fontSize:12, fontWeight:500, cursor:"pointer",
              background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
            }}
          >✉ Send Email Instead</button>
        </Modal>
      )}

      {/* Toast */}
      {toast && <Toast msg={toast.msg} type={toast.type} />}

    </div>
  );
}