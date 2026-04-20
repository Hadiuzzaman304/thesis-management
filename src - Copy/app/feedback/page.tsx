"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const orbs = [
  { w:360, h:360, bg:"#1a4fa0", top:"-80px",   right:"-60px" },
  { w:240, h:240, bg:"#0d6e56", bottom:"-50px", left:"-50px" },
  { w:180, h:180, bg:"#3b1a6e", top:"40%",      left:"30%"   },
];

const glass: React.CSSProperties = {
  background: "rgba(255,255,255,0.06)",
  border: "1px solid rgba(255,255,255,0.1)",
  borderRadius: 16, padding: 18,
};

const faqItems = [
  { q: "How do I change my supervisor?",          a: "Supervisor changes require written permission from your department head. Contact admin through this feedback form." },
  { q: "What if my supervisor hasn't responded?", a: "If there is no response within 72 hours, please use this form to notify the admin who will follow up." },
  { q: "Can I submit my title defense alone?",    a: "Yes, individual submissions are allowed. Group projects may have up to 2 members unless approved otherwise." },
  { q: "How do I report a technical issue?",      a: "Use this feedback form with type 'Technical Issue' and describe the problem with screenshots if possible." },
];

export default function FeedbackPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    type: "General Inquiry",
    subject: "",
    message: "",
    anonymous: false,
  });
  const [submitted, setSubmitted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const showToastMsg = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleSubmit = () => {
    if (!form.subject || !form.message) {
      showToastMsg("⚠️ Please fill in the subject and message");
      return;
    }
    setSubmitted(true);
    showToastMsg("✓ Feedback submitted! Admin will respond within 24 hours.");
  };

  const types = ["General Inquiry", "Technical Issue", "Supervisor Complaint", "Portal Bug", "Suggestion", "Other"];

  const inputStyle: React.CSSProperties = {
    width:"100%", padding:"11px 13px", borderRadius:10, boxSizing:"border-box",
    background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
    color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif", outline:"none",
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
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Feedback & Support</div>
        <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)" }}>Response within 24hrs</div>
      </div>

      <div style={{ position:"relative", zIndex:10, maxWidth:1000, margin:"0 auto",
        padding:24, display:"grid", gridTemplateColumns:"1fr 320px", gap:20 }}>

        {/* Left: Form */}
        <div>
          {submitted ? (
            <div style={{ ...glass, textAlign:"center", padding:40 }}>
              <div style={{ fontSize:48, marginBottom:16 }}>✅</div>
              <div style={{ fontSize:20, fontWeight:600, color:"#fff", marginBottom:8 }}>Feedback Sent!</div>
              <div style={{ fontSize:13, color:"rgba(255,255,255,0.45)", marginBottom:6 }}>
                Your message has been received by the admin team.
              </div>
              <div style={{ fontSize:12, color:"rgba(255,255,255,0.3)", marginBottom:24 }}>
                Ticket ID: <span style={{ color:"#64aaff", fontWeight:600 }}>
                  #DIU-{Math.floor(Math.random() * 90000) + 10000}
                </span>
              </div>
              <div style={{ display:"flex", gap:10, justifyContent:"center" }}>
                <button onClick={() => { setSubmitted(false); setForm({ type:"General Inquiry", subject:"", message:"", anonymous:false }); }}
                  style={{ padding:"10px 20px", borderRadius:10, border:"1px solid rgba(255,255,255,0.1)",
                    background:"rgba(255,255,255,0.06)", color:"rgba(255,255,255,0.6)",
                    fontSize:12, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
                  Send Another
                </button>
                <button onClick={() => router.push("/dashboard")}
                  style={{ padding:"10px 24px", borderRadius:10, border:"none",
                    background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
                    fontSize:12, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
                  Back to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <div style={glass}>
              <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:18 }}>
                Send Feedback / Contact Admin
              </div>

              {/* Type selector */}
              <div style={{ marginBottom:16 }}>
                <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.4)",
                  marginBottom:8, textTransform:"uppercase", letterSpacing:"0.3px" }}>Feedback Type</label>
                <div style={{ display:"flex", flexWrap:"wrap", gap:7 }}>
                  {types.map(t => (
                    <button key={t} onClick={() => setForm(p => ({ ...p, type: t }))}
                      style={{ padding:"6px 13px", borderRadius:20, fontSize:11, fontWeight:500,
                        fontFamily:"'Outfit',sans-serif", cursor:"pointer", transition:"all 0.2s",
                        border: form.type === t ? "1px solid rgba(53,138,221,0.6)" : "1px solid rgba(255,255,255,0.1)",
                        background: form.type === t ? "rgba(24,95,165,0.35)" : "rgba(255,255,255,0.05)",
                        color: form.type === t ? "#fff" : "rgba(255,255,255,0.45)" }}>
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ marginBottom:14 }}>
                <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.4)",
                  marginBottom:6, textTransform:"uppercase", letterSpacing:"0.3px" }}>Subject *</label>
                <input type="text" value={form.subject}
                  onChange={e => setForm(p => ({ ...p, subject: e.target.value }))}
                  placeholder="Brief subject of your feedback"
                  style={inputStyle} />
              </div>

              <div style={{ marginBottom:14 }}>
                <label style={{ display:"block", fontSize:11, color:"rgba(255,255,255,0.4)",
                  marginBottom:6, textTransform:"uppercase", letterSpacing:"0.3px" }}>Message *</label>
                <textarea rows={6} value={form.message}
                  onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  placeholder="Describe your issue or feedback in detail..."
                  style={{ ...inputStyle, resize:"vertical" }} />
                <div style={{ textAlign:"right", fontSize:10, color:"rgba(255,255,255,0.2)", marginTop:4 }}>
                  {form.message.length}/1000
                </div>
              </div>

              <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:18,
                padding:"12px", borderRadius:10, background:"rgba(255,255,255,0.04)",
                border:"1px solid rgba(255,255,255,0.07)", cursor:"pointer" }}
                onClick={() => setForm(p => ({ ...p, anonymous: !p.anonymous }))}>
                <div style={{ width:20, height:20, borderRadius:6, flexShrink:0,
                  background: form.anonymous ? "rgba(24,95,165,0.5)" : "rgba(255,255,255,0.08)",
                  border: form.anonymous ? "1px solid rgba(53,138,221,0.5)" : "1px solid rgba(255,255,255,0.15)",
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:10 }}>
                  {form.anonymous ? "✓" : ""}
                </div>
                <div>
                  <div style={{ fontSize:12, fontWeight:500, color:"rgba(255,255,255,0.7)" }}>
                    Submit anonymously
                  </div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.3)" }}>
                    Your identity will not be shared with supervisors
                  </div>
                </div>
              </div>

              <button onClick={handleSubmit}
                style={{ width:"100%", padding:"12px", borderRadius:12, border:"none",
                  background:"linear-gradient(135deg,#185FA5,#0f6e56)", color:"#fff",
                  fontSize:13, fontWeight:600, cursor:"pointer", fontFamily:"'Outfit',sans-serif",
                  display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
                📨 Submit Feedback
              </button>
            </div>
          )}

          {/* FAQ */}
          <div style={{ ...glass, marginTop:14 }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>
              Frequently Asked Questions
            </div>
            {faqItems.map((f, i) => (
              <div key={i} style={{ borderBottom: i < faqItems.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <div onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  style={{ display:"flex", justifyContent:"space-between", alignItems:"center",
                    padding:"12px 0", cursor:"pointer" }}>
                  <span style={{ fontSize:12, fontWeight:500, color:"rgba(255,255,255,0.75)" }}>{f.q}</span>
                  <span style={{ fontSize:11, color:"rgba(255,255,255,0.3)", flexShrink:0, marginLeft:10,
                    transition:"transform 0.2s", transform: openFaq === i ? "rotate(180deg)" : "none" }}>▼</span>
                </div>
                {openFaq === i && (
                  <p style={{ fontSize:12, color:"rgba(255,255,255,0.45)", lineHeight:1.7,
                    margin:"0 0 12px", paddingLeft:0 }}>{f.a}</p>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Right sidebar */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
          {/* Direct contact */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>Direct Contact</div>
            {[
              { icon:"📧", label:"Admin Email",   value:"admin@diu.edu.bd",     color:"#64aaff" },
              { icon:"📞", label:"Helpline",       value:"+880 2-222264171",      color:"#5dca6a" },
              { icon:"🏢", label:"Office",          value:"AB5, Room 101, DIU",   color:"rgba(255,255,255,0.5)" },
              { icon:"🕐", label:"Office Hours",    value:"Sun–Thu  9AM – 5PM",   color:"rgba(255,255,255,0.5)" },
            ].map(c => (
              <div key={c.label} style={{ display:"flex", gap:10, padding:"9px 0",
                borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
                <span style={{ fontSize:15, flexShrink:0 }}>{c.icon}</span>
                <div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.3)", marginBottom:1,
                    textTransform:"uppercase", letterSpacing:"0.3px" }}>{c.label}</div>
                  <div style={{ fontSize:12, color:c.color, fontWeight:500 }}>{c.value}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Response time */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>Response Times</div>
            {[
              { type:"General Inquiry",      time:"24 hours",  color:"#5dca6a" },
              { type:"Technical Issue",       time:"4–8 hours", color:"#64aaff" },
              { type:"Supervisor Complaint",  time:"48 hours",  color:"#f5c34a" },
              { type:"Portal Bug",            time:"2–4 hours", color:"#a78bfa" },
            ].map(r => (
              <div key={r.type} style={{ display:"flex", justifyContent:"space-between",
                padding:"7px 0", borderBottom:"1px solid rgba(255,255,255,0.06)" }}>
                <span style={{ fontSize:11, color:"rgba(255,255,255,0.45)" }}>{r.type}</span>
                <span style={{ fontSize:10, padding:"2px 8px", borderRadius:20,
                  background:"rgba(24,95,165,0.2)", color:r.color }}>{r.time}</span>
              </div>
            ))}
          </div>

          {/* Recent tickets */}
          <div style={glass}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:12 }}>
              My Recent Tickets
            </div>
            {[
              { id:"#DIU-28741", subject:"Supervisor not responding",  status:"Resolved", color:"#5dca6a" },
              { id:"#DIU-27312", subject:"Profile update not saving",  status:"Resolved", color:"#5dca6a" },
            ].map((t, i) => (
              <div key={i} style={{ padding:"9px 0",
                borderBottom: i === 0 ? "1px solid rgba(255,255,255,0.06)" : "none" }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:3 }}>
                  <span style={{ fontSize:10, color:"#64aaff", fontWeight:600 }}>{t.id}</span>
                  <span style={{ fontSize:9, padding:"1px 7px", borderRadius:20,
                    background:"rgba(39,80,10,0.3)", color:t.color }}>{t.status}</span>
                </div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.5)" }}>{t.subject}</div>
              </div>
            ))}
            {!submitted && (
              <div style={{ fontSize:11, color:"rgba(255,255,255,0.2)", textAlign:"center", marginTop:8 }}>
                No new tickets
              </div>
            )}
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