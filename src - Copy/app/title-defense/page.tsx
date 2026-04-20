"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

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

const timeslots = ["9:00 AM","10:00 AM","11:00 AM","12:00 PM","2:00 PM","3:00 PM","4:00 PM"];

const previousDefenses = [
  { batch:"211", title:"Smart Health Monitoring System", status:"Passed",  grade:"A+",   color:"#a3e08a" },
  { batch:"211", title:"E-commerce with ML Recommend",  status:"Passed",  grade:"A",    color:"#a3e08a" },
  { batch:"201", title:"Blockchain Voting System",       status:"Passed",  grade:"A+",   color:"#a3e08a" },
  { batch:"201", title:"AR Campus Navigation App",       status:"Revised", grade:"B+",   color:"#f5c34a" },
];

export default function TitleDefensePage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [toast, setToast] = useState<string | null>(null);
  const [form, setForm] = useState({
    title:    "",
    coStudent:"",
    supervisor:"Dr. M. Rahman",
    dept:     "CSE",
    slot:     "",
    date:     "",
    abstract: "",
    keywords: "",
  });

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleSubmit = () => {
    if (!form.title || !form.slot || !form.date) {
      showToastMsg("⚠️ Please fill all required fields");
      return;
    }
    setStep(3);
    showToastMsg("✓ Title Defense Registered! Confirmation sent to your email.");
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
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Title Defense Registration</div>
        <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)" }}>Window: Dec 10–20</div>
      </div>

      <div style={{ position:"relative", zIndex:10, padding:20,
        display:"grid", gridTemplateColumns:"1fr 320px", gap:16 }}>

        {/* Left: Form / Success */}
        <div>
          {/* Stepper */}
          <div style={{ display:"flex", alignItems:"center", gap:0, marginBottom:24 }}>
            {["Project Details", "Schedule & Abstract", "Confirmation"].map((s, i) => (
              <div key={s} style={{ display:"flex", alignItems:"center", flex: i < 2 ? 1 : 0 }}>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center" }}>
                  <div style={{ width:28, height:28, borderRadius:"50%",
                    background: step > i + 1 ? "rgba(93,202,106,0.3)" : step === i + 1 ? "rgba(24,95,165,0.5)" : "rgba(255,255,255,0.07)",
                    border: step > i + 1 ? "2px solid #5dca6a" : step === i + 1 ? "2px solid #64aaff" : "2px solid rgba(255,255,255,0.15)",
                    display:"flex", alignItems:"center", justifyContent:"center",
                    fontSize:11, fontWeight:600, color: step > i + 1 ? "#5dca6a" : step === i + 1 ? "#64aaff" : "rgba(255,255,255,0.3)" }}>
                    {step > i + 1 ? "✓" : i + 1}
                  </div>
                  <div style={{ fontSize:9, marginTop:4, color: step === i + 1 ? "#fff" : "rgba(255,255,255,0.3)",
                    textAlign:"center", width:80 }}>{s}</div>
                </div>
                {i < 2 && <div style={{ flex:1, height:1, background:"rgba(255,255,255,0.1)", margin:"0 8px", marginBottom:16 }} />}
              </div>
            ))}
          </div>

          {step === 3 ? (
            <div style={{ ...glass, textAlign:"center", padding:40 }}>
              <div style={{ fontSize:48, marginBottom:16 }}>🎉</div>
              <div style={{ fontSize:20, fontWeight:600, color:"#fff", marginBottom:8 }}>Registration Successful!</div>
              <div style={{ fontSize:13, color:"rgba(255,255,255,0.45)", marginBottom:20 }}>
                Your title defense has been scheduled. A confirmation email has been sent.
              </div>
              <div style={{ background:"rgba(39,80,10,0.25)", border:"1px solid rgba(96,180,80,0.3)",
                borderRadius:12, padding:16, marginBottom:20, textAlign:"left" }}>
                <div style={{ fontSize:12, fontWeight:600, color:"#a3e08a", marginBottom:10 }}>Registration Summary</div>
                {[
                  ["Title", form.title],
                  ["Supervisor", form.supervisor],
                  ["Date", form.date],
                  ["Time Slot", form.slot],
                  ["Department", form.dept],
                ].map(([k, v]) => (
                  <div key={k} style={{ display:"flex", justifyContent:"space-between",
                    padding:"5px 0", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
                    <span style={{ fontSize:11, color:"rgba(255,255,255,0.4)" }}>{k}</span>
                    <span style={{ fontSize:11, color:"#fff", fontWeight:500 }}>{v}</span>
                  </div>
                ))}
              </div>
              <button onClick={() => router.push("/dashboard")}
                style={{ padding:"11px 28px", borderRadius:12, border:"none",
                  background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
                  fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
                Back to Dashboard
              </button>
            </div>
          ) : step === 1 ? (
            <div style={glass}>
              <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:16 }}>Project Details</div>
              <div style={{ marginBottom:14 }}>
                <label style={labelStyle}>Thesis Title *</label>
                <input type="text" value={form.title}
                  onChange={e => setForm(p => ({ ...p, title: e.target.value }))}
                  placeholder="Enter your thesis/project title"
                  style={inputStyle} />
              </div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
                <div>
                  <label style={labelStyle}>Co-Student (if group)</label>
                  <input type="text" value={form.coStudent}
                    onChange={e => setForm(p => ({ ...p, coStudent: e.target.value }))}
                    placeholder="Student ID (e.g. 221-15-1234)"
                    style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Supervisor *</label>
                  <select value={form.supervisor}
                    onChange={e => setForm(p => ({ ...p, supervisor: e.target.value }))}
                    style={{ ...inputStyle, cursor:"pointer" }}>
                    <option style={{ background:"#07213d" }}>Dr. M. Rahman</option>
                    <option style={{ background:"#07213d" }}>Prof. S. Khan</option>
                    <option style={{ background:"#07213d" }}>Dr. N. Ahmed</option>
                    <option style={{ background:"#07213d" }}>Dr. F. Hossain</option>
                  </select>
                </div>
              </div>
              <div style={{ marginBottom:14 }}>
                <label style={labelStyle}>Department *</label>
                <select value={form.dept} onChange={e => setForm(p => ({ ...p, dept: e.target.value }))}
                  style={{ ...inputStyle, cursor:"pointer" }}>
                  {["CSE","SWE","IT","EEE","BBA"].map(d => (
                    <option key={d} style={{ background:"#07213d" }}>{d}</option>
                  ))}
                </select>
              </div>
              <button onClick={() => setStep(2)}
                style={{ width:"100%", padding:"12px", borderRadius:12, border:"none",
                  background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
                  fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
                Next: Schedule →
              </button>
            </div>
          ) : (
            <div style={glass}>
              <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:16 }}>Schedule & Abstract</div>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:14 }}>
                <div>
                  <label style={labelStyle}>Preferred Date *</label>
                  <input type="date" value={form.date}
                    onChange={e => setForm(p => ({ ...p, date: e.target.value }))}
                    style={{ ...inputStyle, colorScheme:"dark" }} />
                </div>
                <div>
                  <label style={labelStyle}>Time Slot *</label>
                  <select value={form.slot} onChange={e => setForm(p => ({ ...p, slot: e.target.value }))}
                    style={{ ...inputStyle, cursor:"pointer" }}>
                    <option value="" style={{ background:"#07213d" }}>Select a slot</option>
                    {timeslots.map(t => <option key={t} value={t} style={{ background:"#07213d" }}>{t}</option>)}
                  </select>
                </div>
              </div>
              <div style={{ marginBottom:14 }}>
                <label style={labelStyle}>Abstract (optional)</label>
                <textarea rows={4} value={form.abstract}
                  onChange={e => setForm(p => ({ ...p, abstract: e.target.value }))}
                  placeholder="Brief description of your project..."
                  style={{ ...inputStyle, resize:"vertical" }} />
              </div>
              <div style={{ marginBottom:16 }}>
                <label style={labelStyle}>Keywords (comma-separated)</label>
                <input type="text" value={form.keywords}
                  onChange={e => setForm(p => ({ ...p, keywords: e.target.value }))}
                  placeholder="e.g. Machine Learning, IoT, Deep Learning"
                  style={inputStyle} />
              </div>
              <div style={{ display:"flex", gap:10 }}>
                <button onClick={() => setStep(1)}
                  style={{ padding:"12px 20px", borderRadius:12,
                    background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                    color:"rgba(255,255,255,0.6)", fontSize:13, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
                  ← Back
                </button>
                <button onClick={handleSubmit}
                  style={{ flex:1, padding:"12px", borderRadius:12, border:"none",
                    background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
                    fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
                  Submit Registration
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Right */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {/* Important Dates */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>Important Dates</div>
            {[
              { icon:"📅", label:"Registration Opens",   date:"Dec 10, 2024", color:"#5dca6a" },
              { icon:"⏳", label:"Registration Deadline", date:"Dec 20, 2024", color:"#f5c34a" },
              { icon:"🎤", label:"Defense Period",        date:"Dec 22–30",    color:"#64aaff" },
              { icon:"📋", label:"Results Published",     date:"Jan 5, 2025",  color:"#a78bfa" },
            ].map(d => (
              <div key={d.label} style={{ display:"flex", alignItems:"center", gap:10,
                padding:"8px 0", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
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
              "Supervisor must be assigned",
              "CGPA ≥ 2.5 required",
              "Complete profile before registering",
              "Thesis title must be approved",
              "Submit at least 3 days before defense",
            ].map((r, i) => (
              <div key={i} style={{ display:"flex", gap:8, alignItems:"flex-start",
                padding:"6px 0", borderBottom: i < 4 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <span style={{ color:"#5dca6a", fontSize:11, marginTop:1, flexShrink:0 }}>✓</span>
                <span style={{ fontSize:11, color:"rgba(255,255,255,0.5)", lineHeight:1.5 }}>{r}</span>
              </div>
            ))}
          </div>

          {/* Previous batch results */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>Previous Results</div>
            {previousDefenses.map((d, i) => (
              <div key={i} style={{ display:"flex", alignItems:"center", gap:10,
                padding:"7px 0", borderBottom: i < previousDefenses.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <span style={{ fontSize:9, padding:"2px 6px", borderRadius:20,
                  background:"rgba(24,95,165,0.2)", color:"#64aaff", flexShrink:0 }}>
                  Batch {d.batch}
                </span>
                <div style={{ flex:1, fontSize:11, color:"rgba(255,255,255,0.5)",
                  overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }}>{d.title}</div>
                <span style={{ fontSize:10, fontWeight:600, color:d.color, flexShrink:0 }}>{d.grade}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {toast && (
        <div style={{ position:"fixed", bottom:28, left:"50%", transform:"translateX(-50%)",
          zIndex:999, padding:"12px 22px", borderRadius:14,
          background: toast.includes("⚠️") ? "rgba(226,75,74,0.92)" : "rgba(39,80,10,0.92)",
          border: `1px solid ${toast.includes("⚠️") ? "rgba(226,75,74,0.4)" : "rgba(96,180,80,0.4)"}`,
          color: toast.includes("⚠️") ? "#f87171" : "#a3e08a",
          fontSize:13, fontWeight:500, fontFamily:"'Outfit',sans-serif",
          boxShadow:"0 8px 30px rgba(0,0,0,0.5)", whiteSpace:"nowrap" }}>
          {toast}
        </div>
      )}
    </div>
  );
}