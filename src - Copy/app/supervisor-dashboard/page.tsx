"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const requests = [
  { initials: "RA", name: "Rafiq Ahmed",   id: "221-15-1234", dept: "CSE", topic: "AI-based Traffic Control System",          status: "pending",  grad: "#185FA5,#2a1a6e", time: "2 hours ago" },
  { initials: "TI", name: "Tasneem Islam", id: "221-15-5678", dept: "SWE", topic: "Blockchain-based Certificate Verification", status: "pending",  grad: "#0f6e56,#185FA5", time: "5 hours ago" },
  { initials: "MK", name: "Mehedi Khan",   id: "221-15-9012", dept: "CSE", topic: "Smart Campus IoT System",                  status: "accepted", grad: "#3B6D11,#0f6e56", time: "Yesterday"  },
  { initials: "SB", name: "Sadia Begum",   id: "221-15-3456", dept: "IT",  topic: "E-commerce Recommendation Engine",         status: "rejected", grad: "#2a1a6e,#a32d2d", time: "2 days ago" },
];

const schedule = [
  { day: "Mon", date: "Dec 9",  time: "10:00 AM", student: "Mehedi Khan",  topic: "Progress Review #1",  color: "#64aaff" },
  { day: "Wed", date: "Dec 11", time: "2:00 PM",  student: "Rafiq Ahmed",  topic: "Proposal Discussion",  color: "#5dca6a" },
  { day: "Fri", date: "Dec 13", time: "11:00 AM", student: "Tasneem Islam", topic: "Literature Review",   color: "#f5c34a" },
];

const myIdeas = [
  { title: "Federated Learning for Edge Devices", cat: "Machine Learning", students: 12, color: "#64aaff" },
  { title: "Smart Water Quality Monitor IoT",      cat: "IoT",             students: 8,  color: "#5dca6a" },
  { title: "NLP-based Legal Document Summarizer", cat: "NLP",             students: 5,  color: "#a78bfa" },
];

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

type ReqStatus = "pending" | "accepted" | "rejected";

export default function SupervisorDashboard() {
  const router = useRouter();
  const [statuses, setStatuses] = useState<Record<string, ReqStatus>>(() =>
    Object.fromEntries(requests.map(r => [r.id, r.status as ReqStatus]))
  );
  const [toast, setToast] = useState<string | null>(null);
  const [showAddIdea, setShowAddIdea] = useState(false);
  const [newIdea, setNewIdea] = useState({ title: "", cat: "", desc: "" });
  const [notifOpen, setNotifOpen] = useState(false);

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleAction = (id: string, action: "accepted" | "rejected") => {
    setStatuses(prev => ({ ...prev, [id]: action }));
    const student = requests.find(r => r.id === id);
    showToastMsg(action === "accepted"
      ? `✓ Accepted ${student?.name} — notification sent`
      : `Rejected ${student?.name}'s request`);
  };

  const statusStyle: Record<ReqStatus, { bg: string; color: string; label: string }> = {
    pending:  { bg: "rgba(186,117,23,0.25)",  color: "#f5c34a", label: "Pending"  },
    accepted: { bg: "rgba(39,80,10,0.35)",    color: "#a3e08a", label: "Accepted" },
    rejected: { bg: "rgba(226,75,74,0.2)",    color: "#f87171", label: "Rejected" },
  };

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
        <div onClick={() => router.push("/")} style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }}>
          <div style={{ width:30, height:30, borderRadius:8,
            background:"linear-gradient(135deg,#1a7a60,#185FA5)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:10, fontWeight:600, color:"#fff" }}>DIU</div>
          <div>
            <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Supervisor Portal</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>Daffodil International University</div>
          </div>
        </div>

        <div style={{ display:"flex", alignItems:"center", gap:10, position:"relative" }}>
          <div onClick={() => setNotifOpen(v => !v)} style={{
            width:32, height:32, borderRadius:10, background:"rgba(255,255,255,0.07)",
            border:"1px solid rgba(255,255,255,0.12)", display:"flex",
            alignItems:"center", justifyContent:"center", position:"relative", cursor:"pointer" }}>
            🔔
            <div style={{ position:"absolute", top:6, right:6, width:7, height:7,
              borderRadius:"50%", background:"#f87171", border:"1.5px solid #04152e" }} />
          </div>
          {notifOpen && (
            <div style={{ position:"absolute", top:42, right:36, width:270,
              background:"rgba(4,21,46,0.97)", border:"1px solid rgba(255,255,255,0.12)",
              borderRadius:14, padding:14, zIndex:100, backdropFilter:"blur(20px)",
              boxShadow:"0 8px 40px rgba(0,0,0,0.6)" }}>
              <div style={{ fontSize:12, fontWeight:600, color:"#fff", marginBottom:10 }}>Notifications</div>
              {["Rafiq Ahmed sent a supervisor request", "Tasneem Islam sent a supervisor request", "Title defense window opens Dec 10", "New project idea trending: Federated ML"].map((n, i) => (
                <div key={i} style={{ display:"flex", gap:8, padding:"8px 0", borderBottom: i < 3 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                  <div style={{ width:6, height:6, borderRadius:"50%", background:i < 2 ? "#f87171" : "#f5c34a", flexShrink:0, marginTop:4 }} />
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.6)", lineHeight:1.5 }}>{n}</div>
                </div>
              ))}
            </div>
          )}
          <div style={{ width:32, height:32, borderRadius:10,
            background:"linear-gradient(135deg,#185FA5,#0f6e56)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:11, fontWeight:600, color:"#fff" }}>MR</div>
          <div>
            <div style={{ fontSize:13, fontWeight:500, color:"#fff" }}>Dr. M. Rahman</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>Associate Professor</div>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{ position:"relative", zIndex:10, display:"grid",
        gridTemplateColumns:"1fr 300px", gap:16, padding:20 }}>

        {/* LEFT */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Stats */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
            {[
              { icon:"👤", val:"2",  lbl:"Active Students",  badge:"Filled",    bg:"rgba(24,95,165,0.3)",   tc:"#64aaff" },
              { icon:"📬", val:"2",  lbl:"Pending Requests", badge:"Review",    bg:"rgba(186,117,23,0.25)", tc:"#f5c34a" },
              { icon:"✅", val:"3",  lbl:"Slots Open",        badge:"Available", bg:"rgba(39,80,10,0.3)",    tc:"#a3e08a" },
              { icon:"💡", val:"3",  lbl:"Ideas Posted",      badge:"Manage",   bg:"rgba(42,26,110,0.4)",   tc:"#a78bfa" },
            ].map(s => (
              <div key={s.lbl} style={{ ...glass, cursor:"default" }}>
                <div style={{ width:32, height:32, borderRadius:8, background:s.bg,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  marginBottom:10, fontSize:14 }}>{s.icon}</div>
                <div style={{ fontSize:22, fontWeight:600, color:"#fff" }}>{s.val}</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:2 }}>{s.lbl}</div>
                <span style={{ display:"inline-block", fontSize:10, padding:"2px 8px",
                  borderRadius:20, marginTop:6, background:`${s.bg}`, color:s.tc }}>{s.badge}</span>
              </div>
            ))}
          </div>

          {/* Incoming Requests */}
          <div style={glass}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>
                Student Requests
                <span style={{ marginLeft:8, fontSize:10, padding:"2px 7px", borderRadius:20,
                  background:"rgba(226,75,74,0.2)", color:"#f87171" }}>
                  {Object.values(statuses).filter(s => s === "pending").length} pending
                </span>
              </div>
            </div>

            {requests.map((r, i) => {
              const st = statusStyle[statuses[r.id]];
              return (
                <div key={r.id} style={{ display:"flex", alignItems:"center", gap:12,
                  padding:"12px 0", borderBottom: i < requests.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                  <div style={{ width:38, height:38, borderRadius:10, flexShrink:0,
                    background:`linear-gradient(135deg,${r.grad})`,
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:12, fontWeight:600, color:"#fff" }}>{r.initials}</div>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex", alignItems:"center", gap:6, marginBottom:2 }}>
                      <span style={{ fontSize:13, fontWeight:500, color:"#fff" }}>{r.name}</span>
                      <span style={{ fontSize:9, color:"rgba(255,255,255,0.3)" }}>{r.id}</span>
                      <span style={{ fontSize:9, padding:"1px 6px", borderRadius:20,
                        background:"rgba(24,95,165,0.2)", color:"#64aaff" }}>{r.dept}</span>
                    </div>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>
                      Topic: {r.topic}
                    </div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,0.2)", marginTop:2 }}>{r.time}</div>
                  </div>

                  <div style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <span style={{ fontSize:9, padding:"2px 8px", borderRadius:20,
                      background:st.bg, color:st.color }}>{st.label}</span>
                    {statuses[r.id] === "pending" && (
                      <>
                        <button onClick={() => handleAction(r.id, "accepted")}
                          style={{ padding:"5px 10px", borderRadius:8, border:"none", fontSize:11, cursor:"pointer",
                            background:"rgba(39,80,10,0.4)", color:"#a3e08a", fontFamily:"'Outfit',sans-serif" }}>
                          Accept
                        </button>
                        <button onClick={() => handleAction(r.id, "rejected")}
                          style={{ padding:"5px 10px", borderRadius:8, border:"none", fontSize:11, cursor:"pointer",
                            background:"rgba(226,75,74,0.2)", color:"#f87171", fontFamily:"'Outfit',sans-serif" }}>
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* My Posted Ideas */}
          <div style={glass}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:14 }}>
              <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>My Project Ideas</div>
              <button onClick={() => setShowAddIdea(true)}
                style={{ padding:"5px 12px", borderRadius:8, border:"none", fontSize:11, cursor:"pointer",
                  background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
                  fontFamily:"'Outfit',sans-serif" }}>
                + Add Idea
              </button>
            </div>
            {myIdeas.map((idea, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:12,
                padding:"10px 0", borderBottom: i < myIdeas.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <div style={{ width:34, height:34, borderRadius:9, flexShrink:0,
                  background:"rgba(255,255,255,0.07)",
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>💡</div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:12, fontWeight:500, color:"#fff", marginBottom:2 }}>{idea.title}</div>
                  <span style={{ fontSize:9, padding:"1px 7px", borderRadius:20,
                    background:"rgba(24,95,165,0.2)", color:idea.color }}>{idea.cat}</span>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>{idea.students}</div>
                  <div style={{ fontSize:9, color:"rgba(255,255,255,0.3)" }}>interested</div>
                </div>
              </div>
            ))}
          </div>

          {/* Feedback / Suggestions area */}
          <div style={glass}>
            <div style={{ fontSize:14, fontWeight:600, color:"#fff", marginBottom:12 }}>
              Send Suggestions to Students
            </div>
            <SuggestionBox onSend={showToastMsg} />
          </div>
        </div>

        {/* RIGHT */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* My Profile Card */}
          <div style={{ ...glass, textAlign:"center" }}>
            <div style={{ width:56, height:56, borderRadius:14, margin:"0 auto 10px",
              background:"linear-gradient(135deg,#185FA5,#0f6e56)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:20, fontWeight:600, color:"#fff" }}>MR</div>
            <div style={{ fontSize:15, fontWeight:600, color:"#fff" }}>Dr. M. Rahman</div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:2, marginBottom:10 }}>
              Associate Professor · CSE
            </div>
            <button onClick={() => router.push("/supervisor/1")}
              style={{ width:"100%", padding:"8px", borderRadius:10, border:"none",
                background:"rgba(24,95,165,0.25)", color:"#64aaff", fontSize:11,
                cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
              View Public Profile →
            </button>
          </div>

          {/* Upcoming Schedule */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>
              Upcoming Meetings
            </div>
            {schedule.map((s, i) => (
              <div key={i} style={{ display:"flex", gap:10, padding:"8px 0",
                borderBottom: i < schedule.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <div style={{ width:38, textAlign:"center", flexShrink:0 }}>
                  <div style={{ fontSize:9, color:"rgba(255,255,255,0.3)", textTransform:"uppercase" }}>{s.day}</div>
                  <div style={{ fontSize:14, fontWeight:600, color:s.color }}>{s.date.split(" ")[1]}</div>
                </div>
                <div>
                  <div style={{ fontSize:11, fontWeight:500, color:"#fff", lineHeight:1.4 }}>{s.topic}</div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{s.student} · {s.time}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:10 }}>Quick Actions</div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
              <button onClick={() => router.push("/feedback")}
                style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>
                📨 Send Feedback to Students
              </button>
              <button onClick={() => router.push("/ideas")}
                style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>
                💡 Browse All Ideas
              </button>
              <button onClick={() => router.push("/rules")}
                style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left" }}>
                📋 Rules & Regulations
              </button>
              <button onClick={() => router.push("/")}
                style={{ padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(226,75,74,0.12)", border:"1px solid rgba(226,75,74,0.25)",
                  color:"#f87171", fontSize:12, cursor:"pointer", textAlign:"left" }}>
                ← Log out
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Add Idea Modal */}
      {showAddIdea && (
        <div onClick={() => setShowAddIdea(false)} style={{
          position:"fixed", inset:0, zIndex:200, background:"rgba(0,0,0,0.6)",
          backdropFilter:"blur(6px)", display:"flex", alignItems:"center",
          justifyContent:"center", padding:20 }}>
          <div onClick={e => e.stopPropagation()} style={{
            width:"100%", maxWidth:440, background:"#07213d",
            border:"1px solid rgba(255,255,255,0.14)", borderRadius:20, padding:24,
            boxShadow:"0 16px 60px rgba(0,0,0,0.7)" }}>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:18 }}>
              <div style={{ fontSize:15, fontWeight:600, color:"#fff" }}>Add New Project Idea</div>
              <button onClick={() => setShowAddIdea(false)} style={{
                background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
                borderRadius:8, color:"rgba(255,255,255,0.5)", fontSize:14,
                padding:"3px 10px", cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>✕</button>
            </div>
            {["Title", "Category", "Description"].map(field => (
              <div key={field} style={{ marginBottom:12 }}>
                <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.45)",
                  marginBottom:6, textTransform:"uppercase", letterSpacing:"0.3px" }}>{field}</label>
                {field === "Description" ? (
                  <textarea rows={4} value={newIdea.desc}
                    onChange={e => setNewIdea(p => ({ ...p, desc: e.target.value }))}
                    placeholder="Describe this project idea..."
                    style={{ width:"100%", padding:"10px 12px", borderRadius:10,
                      background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
                      color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif",
                      resize:"vertical", outline:"none", boxSizing:"border-box" }} />
                ) : (
                  <input type="text" value={field === "Title" ? newIdea.title : newIdea.cat}
                    onChange={e => setNewIdea(p => field === "Title" ? { ...p, title: e.target.value } : { ...p, cat: e.target.value })}
                    placeholder={field === "Title" ? "e.g. Smart Water Quality Monitor" : "e.g. IoT, Machine Learning"}
                    style={{ width:"100%", padding:"10px 12px", borderRadius:10,
                      background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
                      color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif",
                      outline:"none", boxSizing:"border-box" }} />
                )}
              </div>
            ))}
            <button onClick={() => {
              setShowAddIdea(false);
              setNewIdea({ title:"", cat:"", desc:"" });
              showToastMsg("✓ Project idea posted successfully!");
            }} style={{ width:"100%", padding:"11px", marginTop:4, borderRadius:12, border:"none",
              background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
              fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
              Post Idea
            </button>
          </div>
        </div>
      )}

      {/* Toast */}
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

function SuggestionBox({ onSend }: { onSend: (msg: string) => void }) {
  const [student, setStudent] = useState("221-15-1234");
  const [msg, setMsg] = useState("");
  const students = [
    { id: "221-15-1234", name: "Rafiq Ahmed" },
    { id: "221-15-5678", name: "Tasneem Islam" },
    { id: "221-15-9012", name: "Mehedi Khan" },
  ];
  return (
    <div>
      <select value={student} onChange={e => setStudent(e.target.value)}
        style={{ width:"100%", padding:"10px 12px", marginBottom:10, borderRadius:10,
          background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
          color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif",
          outline:"none", boxSizing:"border-box" as const }}>
        {students.map(s => <option key={s.id} value={s.id} style={{ background:"#07213d" }}>{s.name} ({s.id})</option>)}
      </select>
      <textarea rows={3} value={msg} onChange={e => setMsg(e.target.value)}
        placeholder="Write your suggestion or feedback here..."
        style={{ width:"100%", padding:"10px 12px", borderRadius:10,
          background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
          color:"#fff", fontSize:12, fontFamily:"'Outfit',sans-serif",
          resize:"vertical", outline:"none", boxSizing:"border-box" as const, marginBottom:8 }} />
      <button onClick={() => { if (!msg.trim()) return; setMsg(""); onSend("Suggestion sent to student!"); }}
        style={{ width:"100%", padding:"9px", borderRadius:10, border:"none",
          background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
          fontSize:12, fontWeight:500, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
        Send Suggestion
      </button>
    </div>
  );
}