"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const categories = ["All","Machine Learning","Web Development","IoT","Cybersecurity","Blockchain","Mobile App","Data Science"];

const ideas = [
  { id:1, cat:"Machine Learning", catColor:"#64aaff", title:"AI-Powered Disease Detection from Medical Images", desc:"Use CNN models to classify chest X-rays and detect pneumonia with high accuracy.", diff:"Advanced", diffColor:"#f87171", diffBg:"rgba(226,75,74,0.2)", supervisor:"Dr. Rahman", duration:"4:32 min", badge:"LIVE", badgeBg:"rgba(226,75,74,0.8)", badgeColor:"#fff", thumb:"linear-gradient(135deg,#0c2a4a,#185FA5)" },
  { id:2, cat:"IoT", catColor:"#5dca6a", title:"Smart Campus Energy Management System", desc:"Monitor and automate power usage across university buildings using IoT sensors.", diff:"Medium", diffColor:"#f5c34a", diffBg:"rgba(186,117,23,0.2)", supervisor:"Dr. Ahmed", duration:"6:15 min", badge:null, thumb:"linear-gradient(135deg,#0a2e1e,#0f6e56)" },
  { id:3, cat:"Blockchain", catColor:"#a78bfa", title:"Decentralized Certificate Verification System", desc:"Issue and verify academic certificates on Ethereum blockchain to prevent forgery.", diff:"Advanced", diffColor:"#f87171", diffBg:"rgba(226,75,74,0.2)", supervisor:"Dr. Hossain", duration:"3:48 min", badge:"NEW", badgeBg:"rgba(39,80,10,0.8)", badgeColor:"#a3e08a", thumb:"linear-gradient(135deg,#1a1040,#4a1a6e)" },
  { id:4, cat:"Web Development", catColor:"#64aaff", title:"Real-time Collaborative Code Editor", desc:"Build a VS Code-like browser editor with WebSocket-based live collaboration.", diff:"Medium", diffColor:"#f5c34a", diffBg:"rgba(186,117,23,0.2)", supervisor:"Prof. Khan", duration:"5:20 min", badge:null, thumb:"linear-gradient(135deg,#0c2233,#185FA5)" },
  { id:5, cat:"Cybersecurity", catColor:"#f87171", title:"Network Intrusion Detection Using ML", desc:"Train anomaly detection models to identify malicious traffic in real time.", diff:"Advanced", diffColor:"#f87171", diffBg:"rgba(226,75,74,0.2)", supervisor:"Dr. Hossain", duration:"7:05 min", badge:"🔥 HOT", badgeBg:"rgba(226,75,74,0.8)", badgeColor:"#fff", thumb:"linear-gradient(135deg,#2a0a0a,#a32d2d)" },
  { id:6, cat:"Data Science", catColor:"#a3e08a", title:"Student Performance Prediction Dashboard", desc:"Predict final grades using attendance, quiz scores and assignment history.", diff:"Beginner", diffColor:"#a3e08a", diffBg:"rgba(39,80,10,0.3)", supervisor:"Dr. Ahmed", duration:"4:55 min", badge:"BEGINNER", badgeBg:"rgba(24,95,165,0.8)", badgeColor:"#fff", thumb:"linear-gradient(135deg,#0a2010,#3B6D11)" },
  { id:7, cat:"Mobile App", catColor:"#f5c34a", title:"Campus Navigation AR App", desc:"Augmented reality mobile app that guides students across the DIU campus in real time.", diff:"Advanced", diffColor:"#f87171", diffBg:"rgba(226,75,74,0.2)", supervisor:"Prof. Khan", duration:"5:10 min", badge:"NEW", badgeBg:"rgba(39,80,10,0.8)", badgeColor:"#a3e08a", thumb:"linear-gradient(135deg,#2a1a00,#ba7517)" },
  { id:8, cat:"Machine Learning", catColor:"#64aaff", title:"Bangla Handwriting Recognition System", desc:"Deep learning model to recognize and digitize handwritten Bangla text from images.", diff:"Medium", diffColor:"#f5c34a", diffBg:"rgba(186,117,23,0.2)", supervisor:"Dr. Rahman", duration:"6:40 min", badge:null, thumb:"linear-gradient(135deg,#04152e,#185FA5,#2a1a6e)" },
  { id:9, cat:"IoT", catColor:"#5dca6a", title:"Smart Attendance System with Face Recognition", desc:"Automate class attendance using a Raspberry Pi camera and face recognition model.", diff:"Medium", diffColor:"#f5c34a", diffBg:"rgba(186,117,23,0.2)", supervisor:"Dr. Ahmed", duration:"4:00 min", badge:null, thumb:"linear-gradient(135deg,#0a2e1e,#27500A)" },
];

const orbs = [
  { w:340,h:340,bg:"#1a4fa0",top:"-60px",right:"-40px" },
  { w:260,h:260,bg:"#0d6e56",bottom:"-40px",left:"-40px" },
  { w:160,h:160,bg:"#4a1a6e",top:"45%",left:"35%" },
];

export default function IdeasPage() {
  const router = useRouter();
  const [activeCat, setActiveCat] = useState("All");
  const [search, setSearch] = useState("");

  const filtered = ideas.filter(i =>
    (activeCat === "All" || i.cat === activeCat) &&
    (i.title.toLowerCase().includes(search.toLowerCase()) ||
     i.desc.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ minHeight:"100vh", background:"#04152e",
      fontFamily:"'Outfit',sans-serif", position:"relative", overflow:"hidden" }}>

      {orbs.map((o,i) => (
        <div key={i} style={{ position:"absolute", width:o.w, height:o.h,
          borderRadius:"50%", background:o.bg, top:o.top,
          left:(o as any).left, right:(o as any).right,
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
          borderRadius:8, padding:"5px 10px", fontFamily:"'Outfit',sans-serif" }}>
          ← Back
        </button>
        <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Project Ideas</div>
        <div style={{ fontSize:11, color:"rgba(255,255,255,0.35)" }}>{filtered.length} ideas</div>
      </div>

      <div style={{ position:"relative", zIndex:10, padding:20 }}>

        {/* Stats strip */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:18 }}>
          {[["💡","50+","Total Ideas"],["🎬","32","With Videos"],["🏷","8","Categories"],["🔥","12","Trending"]].map(([icon,val,lbl]) => (
            <div key={lbl} style={{ background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.08)",
              borderRadius:12, padding:"10px 14px", display:"flex", alignItems:"center", gap:10 }}>
              <span style={{ fontSize:18 }}>{icon}</span>
              <div>
                <div style={{ fontSize:16, fontWeight:600, color:"#fff" }}>{val}</div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{lbl}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div style={{ display:"flex", gap:10, marginBottom:16 }}>
          <div style={{ flex:1, display:"flex", alignItems:"center", gap:8,
            background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
            borderRadius:12, padding:"10px 14px" }}>
            <span style={{ fontSize:13, color:"rgba(255,255,255,0.3)" }}>🔍</span>
            <input value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search project ideas, topics, technologies..."
              style={{ background:"transparent", border:"none", outline:"none",
                color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif", flex:1 }} />
          </div>
        </div>

        {/* Category pills */}
        <div style={{ display:"flex", gap:8, flexWrap:"wrap", marginBottom:18 }}>
          {categories.map(c => (
            <button key={c} onClick={() => setActiveCat(c)} style={{
              padding:"6px 14px", borderRadius:20, fontSize:11, fontWeight:500,
              fontFamily:"'Outfit',sans-serif", cursor:"pointer", transition:"all 0.2s",
              border: activeCat === c ? "1px solid rgba(53,138,221,0.6)" : "1px solid rgba(255,255,255,0.1)",
              background: activeCat === c ? "rgba(24,95,165,0.35)" : "rgba(255,255,255,0.05)",
              color: activeCat === c ? "#fff" : "rgba(255,255,255,0.45)",
            }}>{c}</button>
          ))}
        </div>

        {/* Cards grid */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14 }}>
          {filtered.map(idea => (
            <div key={idea.id} onClick={() => router.push(`/ideas/${idea.id}`)}
              style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                borderRadius:18, overflow:"hidden", cursor:"pointer" }}>

              {/* Thumbnail */}
              <div style={{ height:110, background:idea.thumb, position:"relative",
                display:"flex", alignItems:"center", justifyContent:"center" }}>
                <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:6 }}>
                  <div style={{ width:36, height:36, borderRadius:"50%",
                    background:"rgba(255,255,255,0.2)", backdropFilter:"blur(8px)",
                    border:"1px solid rgba(255,255,255,0.3)",
                    display:"flex", alignItems:"center", justifyContent:"center", fontSize:13 }}>▶</div>
                  <span style={{ fontSize:9, color:"rgba(255,255,255,0.5)" }}>{idea.duration}</span>
                </div>
                {idea.badge && (
                  <div style={{ position:"absolute", top:8,
                    ...(idea.id % 2 === 0 ? { left:8 } : { right:8 }),
                    background:idea.badgeBg, borderRadius:4, padding:"2px 6px",
                    fontSize:9, color:idea.badgeColor, fontWeight:600 }}>
                    {idea.badge}
                  </div>
                )}
              </div>

              {/* Body */}
              <div style={{ padding:12 }}>
                <div style={{ fontSize:9, textTransform:"uppercase", letterSpacing:"0.5px",
                  fontWeight:600, color:idea.catColor, marginBottom:6 }}>{idea.cat}</div>
                <div style={{ fontSize:13, fontWeight:600, color:"#fff",
                  lineHeight:1.4, marginBottom:6 }}>{idea.title}</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)",
                  lineHeight:1.6, marginBottom:10 }}>{idea.desc}</div>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                  <span style={{ fontSize:9, padding:"3px 8px", borderRadius:20,
                    background:idea.diffBg, color:idea.diffColor }}>{idea.diff}</span>
                  <span style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{idea.supervisor}</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign:"center", padding:"3rem", color:"rgba(255,255,255,0.3)", fontSize:14 }}>
            No ideas found for &quot;{search}&quot;
          </div>
        )}
      </div>
    </div>
  );
}