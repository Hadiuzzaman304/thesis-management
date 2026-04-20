"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const orbs = [
  { w:340, h:340, bg:"#1a4fa0", top:"-70px",   right:"-50px" },
  { w:220, h:220, bg:"#0d6e56", bottom:"-40px", left:"-40px" },
];

const sections = [
  {
    icon: "📋",
    title: "General Rules",
    color: "#64aaff",
    colorBg: "rgba(24,95,165,0.2)",
    rules: [
      "All final year students must register for their thesis/project in the semester it is offered.",
      "Students must maintain a minimum CGPA of 2.5 to be eligible for the final year project.",
      "Each student or group must select a supervisor from the approved supervisor list.",
      "Students must complete their profile on this portal before selecting a supervisor.",
      "A student can only request one supervisor at a time. Multiple simultaneous requests are not allowed.",
      "The supervisor selection window is open for 2 weeks at the start of the semester.",
    ],
  },
  {
    icon: "👨‍🏫",
    title: "Supervisor Selection",
    color: "#5dca6a",
    colorBg: "rgba(39,80,10,0.25)",
    rules: [
      "Students must research potential supervisors' profiles, publications, and research interests before requesting.",
      "A supervisor can accept a maximum of 5 students per semester.",
      "If a supervisor rejects your request, you may send a new request to a different supervisor.",
      "After acceptance, no change of supervisor is allowed without written permission from the department.",
      "Students are expected to maintain professional communication with their supervisors at all times.",
      "Meeting with your supervisor at least twice per month is mandatory and must be logged.",
    ],
  },
  {
    icon: "📄",
    title: "Title & Proposal Submission",
    color: "#f5c34a",
    colorBg: "rgba(186,117,23,0.2)",
    rules: [
      "Students must submit their proposed thesis title within 4 weeks of supervisor selection.",
      "The title and proposal must be approved by both the supervisor and the department head.",
      "The proposal must include: problem statement, objectives, methodology, timeline, and references.",
      "Plagiarism check is mandatory. Any submission with more than 15% similarity will be rejected.",
      "Changes to the approved title require written justification signed by the supervisor.",
    ],
  },
  {
    icon: "🎤",
    title: "Title Defense",
    color: "#a78bfa",
    colorBg: "rgba(42,26,110,0.3)",
    rules: [
      "Title defense registration must be completed through this portal during the official window.",
      "Students must submit a 3–5 page abstract at least 5 days before their scheduled defense.",
      "Defense presentation must be 15–20 minutes followed by a 10-minute Q&A session.",
      "A minimum of 2 committee members plus the assigned supervisor will evaluate the defense.",
      "Students who fail the title defense may re-sit once in the same semester.",
      "Dress code for defense is formal. Casual clothing is not permitted in the defense room.",
    ],
  },
  {
    icon: "🔬",
    title: "Project Conduct",
    color: "#f87171",
    colorBg: "rgba(226,75,74,0.2)",
    rules: [
      "All project work must be original. Plagiarism or academic dishonesty will result in immediate disqualification.",
      "Students must maintain a project logbook documenting weekly progress.",
      "Source code or design files must be submitted along with the final report.",
      "Ethical guidelines must be followed when working with human subjects, sensitive data, or AI systems.",
      "All external APIs, datasets, and libraries used must be properly cited.",
    ],
  },
  {
    icon: "📊",
    title: "Final Submission & Grading",
    color: "#a3e08a",
    colorBg: "rgba(39,80,10,0.3)",
    rules: [
      "Final report must be submitted in both hard copy and soft copy by the deadline.",
      "Grading breakdown: Supervisor assessment (40%), Final presentation (30%), Report quality (30%).",
      "Students must achieve at least a C grade to receive credit for the final year project.",
      "All submitted reports become the intellectual property of Daffodil International University.",
      "Outstanding projects may be nominated for publication or industry showcase.",
    ],
  },
];

export default function RulesPage() {
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(0);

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
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Rules & Regulations</div>
        <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)" }}>Updated: Dec 2024</div>
      </div>

      <div style={{ position:"relative", zIndex:10, maxWidth:900, margin:"0 auto", padding:24 }}>
        {/* Header */}
        <div style={{ textAlign:"center", marginBottom:30 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:6,
            background:"rgba(24,95,165,0.2)", border:"1px solid rgba(24,95,165,0.3)",
            borderRadius:20, padding:"5px 14px", fontSize:11, color:"#64aaff", marginBottom:14 }}>
            <span style={{ width:5, height:5, borderRadius:"50%", background:"#64aaff", display:"inline-block" }} />
            DIU Final Year Project / Thesis Management
          </div>
          <h1 style={{ fontSize:26, fontWeight:700, color:"#fff", marginBottom:8 }}>
            Rules & Regulations
          </h1>
          <p style={{ fontSize:13, color:"rgba(255,255,255,0.4)", maxWidth:500, margin:"0 auto" }}>
            All students and supervisors using this portal are required to follow these guidelines. 
            Non-compliance may result in disqualification.
          </p>
        </div>

        {/* Quick Stats */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:24 }}>
          {[
            { val:"6", lbl:"Sections", color:"#64aaff" },
            { val:"32", lbl:"Total Rules", color:"#5dca6a" },
            { val:"2.5", lbl:"Min CGPA", color:"#f5c34a" },
            { val:"5", lbl:"Max Students/Supervisor", color:"#a78bfa" },
          ].map(s => (
            <div key={s.lbl} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)",
              borderRadius:12, padding:14, textAlign:"center" }}>
              <div style={{ fontSize:22, fontWeight:700, color:s.color }}>{s.val}</div>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginTop:3 }}>{s.lbl}</div>
            </div>
          ))}
        </div>

        {/* Accordion */}
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          {sections.map((s, i) => (
            <div key={i} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.09)",
              borderRadius:14, overflow:"hidden" }}>
              <div onClick={() => setOpen(open === i ? null : i)}
                style={{ display:"flex", alignItems:"center", gap:12, padding:"14px 18px", cursor:"pointer",
                  background: open === i ? "rgba(255,255,255,0.04)" : "transparent" }}>
                <div style={{ width:34, height:34, borderRadius:9, background:s.colorBg,
                  display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>
                  {s.icon}
                </div>
                <div style={{ flex:1, fontSize:14, fontWeight:600, color:"#fff" }}>{s.title}</div>
                <span style={{ fontSize:10, padding:"2px 8px", borderRadius:20,
                  background:s.colorBg, color:s.color, marginRight:8 }}>
                  {s.rules.length} rules
                </span>
                <div style={{ fontSize:12, color:"rgba(255,255,255,0.3)", transition:"transform 0.2s",
                  transform: open === i ? "rotate(180deg)" : "rotate(0deg)" }}>▼</div>
              </div>

              {open === i && (
                <div style={{ padding:"0 18px 16px" }}>
                  <div style={{ borderTop:"1px solid rgba(255,255,255,0.07)", paddingTop:14 }}>
                    {s.rules.map((rule, j) => (
                      <div key={j} style={{ display:"flex", gap:10, alignItems:"flex-start",
                        padding:"8px 0", borderBottom: j < s.rules.length - 1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                        <div style={{ width:20, height:20, borderRadius:6, background:s.colorBg,
                          display:"flex", alignItems:"center", justifyContent:"center",
                          fontSize:9, fontWeight:700, color:s.color, flexShrink:0, marginTop:1 }}>
                          {j + 1}
                        </div>
                        <p style={{ fontSize:12, color:"rgba(255,255,255,0.6)", lineHeight:1.7, margin:0 }}>
                          {rule}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer note */}
        <div style={{ marginTop:24, background:"rgba(24,95,165,0.12)", border:"1px solid rgba(24,95,165,0.25)",
          borderRadius:12, padding:16, display:"flex", gap:12 }}>
          <span style={{ fontSize:18, flexShrink:0 }}>ℹ️</span>
          <div>
            <div style={{ fontSize:12, fontWeight:600, color:"#64aaff", marginBottom:4 }}>
              Questions or Disputes?
            </div>
            <div style={{ fontSize:11, color:"rgba(255,255,255,0.45)", lineHeight:1.7 }}>
              For any concerns regarding these rules, contact the Department of CSE/SWE/IT at DIU or use 
              the Feedback option in the portal to send a message to the admin.
            </div>
            <button onClick={() => router.push("/feedback")}
              style={{ marginTop:10, padding:"6px 16px", borderRadius:8, border:"none",
                background:"rgba(24,95,165,0.3)", color:"#64aaff", fontSize:11,
                cursor:"pointer", fontFamily:"'Outfit',sans-serif" }}>
              Contact Admin →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}