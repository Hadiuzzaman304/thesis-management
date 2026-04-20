"use client";
import { useState } from "react";

const navItems = [
  { icon:"📊", label:"Dashboard", section:"overview" },
  { icon:"🔔", label:"Notifications", badge:5, section:"overview" },
  { icon:"👤", label:"Students", section:"management" },
  { icon:"👨‍🏫", label:"Supervisors", section:"management" },
  { icon:"💡", label:"Project Ideas", section:"management" },
  { icon:"📋", label:"Title Defense", section:"management" },
  { icon:"📨", label:"Send Mail", section:"system" },
  { icon:"⚙️", label:"Settings", section:"system" },
];

const students = [
  { initials:"RA", name:"Rafiq Ahmed",  id:"221-15-1234", dept:"CSE", supervisor:"Dr. Rahman",  status:"Matched",   grad:"#185FA5,#2a1a6e" },
  { initials:"TI", name:"Tasneem Islam", id:"221-15-5678", dept:"SWE", supervisor:"Prof. Khan",  status:"Matched",   grad:"#0f6e56,#185FA5" },
  { initials:"MK", name:"Mehedi Khan",  id:"221-15-9012", dept:"CSE", supervisor:null,          status:"Pending",   grad:"#3B6D11,#0f6e56" },
  { initials:"SB", name:"Sadia Begum",  id:"221-15-3456", dept:"IT",  supervisor:null,          status:"Reviewing", grad:"#2a1a6e,#a32d2d" },
];

const activity = [
  { color:"#5dca6a", text:"Rafiq Ahmed selected Dr. Rahman as supervisor", time:"2m ago" },
  { color:"#64aaff", text:"New supervisor Dr. F. Karim added to system",   time:"1h ago" },
  { color:"#f5c34a", text:"Title defense window opens Dec 10",             time:"3h ago" },
  { color:"#f87171", text:"271 students yet to select a supervisor",       time:"Today" },
  { color:"#a78bfa", text:"5 new project ideas added by supervisors",      time:"Yesterday" },
];

const depts = [
  { name:"CSE", pct:78, grad:"#185FA5,#5dca6a" },
  { name:"SWE", pct:65, grad:"#185FA5,#5dca6a" },
  { name:"IT",  pct:52, grad:"#ba7517,#f5c34a" },
  { name:"EEE", pct:40, grad:"#ba7517,#e24b4a" },
  { name:"BBA", pct:30, grad:"#a32d2d,#e24b4a" },
];

const glass = { background:"rgba(255,255,255,0.05)", border:"1px solid rgba(255,255,255,0.09)", borderRadius:16, overflow:"hidden" as const, marginBottom:14 };

const statusStyle = (s: string) => ({
  Matched:   { bg:"rgba(39,80,10,0.3)",    color:"#a3e08a" },
  Pending:   { bg:"rgba(226,75,74,0.2)",   color:"#f87171" },
  Reviewing: { bg:"rgba(186,117,23,0.2)",  color:"#f5c34a" },
}[s] ?? { bg:"rgba(255,255,255,0.1)", color:"#fff" });

export default function AdminPanel() {
  const [active, setActive] = useState("Dashboard");

  return (
    <div style={{ minHeight:"100vh", background:"#04152e", fontFamily:"'Outfit',sans-serif",
      position:"relative", overflow:"hidden", display:"flex" }}>

      {/* Orbs */}
      {[{w:360,h:360,bg:"#1a4fa0",top:"-80px",right:"-60px"},{w:280,h:280,bg:"#0d6e56",bottom:"-50px",left:"-50px"},{w:180,h:180,bg:"#4a1a6e",top:"40%",left:"30%"}]
        .map((o,i) => <div key={i} style={{ position:"absolute", width:o.w, height:o.h, borderRadius:"50%", background:o.bg, top:o.top, left:(o as any).left, right:(o as any).right, bottom:(o as any).bottom, filter:"blur(90px)", opacity:0.35, pointerEvents:"none" }} />)}

      {/* Sidebar */}
      <div style={{ position:"relative", zIndex:10, width:200, flexShrink:0,
        background:"rgba(255,255,255,0.04)", borderRight:"1px solid rgba(255,255,255,0.08)",
        display:"flex", flexDirection:"column", padding:"18px 12px" }}>

        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"0 4px", marginBottom:24 }}>
          <div style={{ width:28, height:28, borderRadius:7, background:"linear-gradient(135deg,#1a7a60,#185FA5)",
            display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:700, color:"#fff" }}>DIU</div>
          <div>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>Admin</div>
            <div style={{ fontSize:9, color:"rgba(255,255,255,0.3)" }}>Control Panel</div>
          </div>
        </div>

        {["overview","management","system"].map(section => (
          <div key={section}>
            <div style={{ fontSize:9, textTransform:"uppercase", letterSpacing:"0.8px",
              color:"rgba(255,255,255,0.25)", padding:"0 8px", margin:"14px 0 6px" }}>{section}</div>
            {navItems.filter(n => n.section === section).map(n => (
              <div key={n.label} onClick={() => setActive(n.label)}
                style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 10px",
                  borderRadius:10, fontSize:12, marginBottom:2, cursor:"pointer",
                  background: active === n.label ? "rgba(24,95,165,0.3)" : "transparent",
                  border: active === n.label ? "1px solid rgba(53,138,221,0.3)" : "1px solid transparent",
                  color: active === n.label ? "#fff" : "rgba(255,255,255,0.45)" }}>
                <span style={{ fontSize:13, width:18, textAlign:"center" }}>{n.icon}</span>
                {n.label}
                {n.badge && <span style={{ marginLeft:"auto", fontSize:9, padding:"2px 6px",
                  borderRadius:20, background:"rgba(226,75,74,0.3)", color:"#f87171" }}>{n.badge}</span>}
              </div>
            ))}
          </div>
        ))}

        <div style={{ marginTop:"auto", borderTop:"1px solid rgba(255,255,255,0.07)", paddingTop:12 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, padding:"8px 6px" }}>
            <div style={{ width:28, height:28, borderRadius:8, background:"linear-gradient(135deg,#185FA5,#0f6e56)",
              display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:600, color:"#fff" }}>AD</div>
            <div>
              <div style={{ fontSize:11, fontWeight:500, color:"#fff" }}>Admin</div>
              <div style={{ fontSize:9, color:"rgba(255,255,255,0.3)" }}>Super Admin</div>
            </div>
          </div>
        </div>
      </div>

      {/* Main */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden" }}>

        {/* Topbar */}
        <div style={{ position:"relative", zIndex:10, display:"flex", alignItems:"center",
          justifyContent:"space-between", padding:"12px 24px",
          borderBottom:"1px solid rgba(255,255,255,0.08)",
          background:"rgba(4,21,46,0.5)", backdropFilter:"blur(16px)" }}>
          <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Dashboard Overview</div>
          <div style={{ display:"flex", gap:8 }}>
            <button style={{ padding:"6px 14px", borderRadius:8, fontSize:11, fontWeight:500,
              fontFamily:"'Outfit',sans-serif", cursor:"pointer",
              background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
              color:"rgba(255,255,255,0.6)" }}>Export CSV</button>
            <button style={{ padding:"6px 14px", borderRadius:8, fontSize:11, fontWeight:500,
              fontFamily:"'Outfit',sans-serif", cursor:"pointer",
              background:"linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", color:"#fff" }}>+ Add User</button>
          </div>
        </div>

        {/* Content */}
        <div style={{ position:"relative", zIndex:10, padding:"16px 24px", overflowY:"auto", flex:1 }}>

          {/* Stat cards */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:10, marginBottom:18 }}>
            {[
              { icon:"👤", val:"842",  lbl:"Total Students",  trend:"+12%", tBg:"rgba(39,80,10,0.3)",   tC:"#a3e08a", iB:"rgba(24,95,165,0.3)" },
              { icon:"👨‍🏫", val:"124",  lbl:"Supervisors",     trend:"+3",   tBg:"rgba(39,80,10,0.3)",   tC:"#a3e08a", iB:"rgba(13,110,86,0.3)" },
              { icon:"🔗", val:"571",  lbl:"Matched Pairs",   trend:"68%",  tBg:"rgba(186,117,23,0.2)", tC:"#f5c34a", iB:"rgba(186,117,23,0.3)" },
              { icon:"⏳", val:"271",  lbl:"Unmatched",       trend:"Pend", tBg:"rgba(226,75,74,0.2)",  tC:"#f87171", iB:"rgba(226,75,74,0.2)" },
            ].map(s => (
              <div key={s.lbl} style={{ background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)", borderRadius:14, padding:14 }}>
                <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:10 }}>
                  <div style={{ width:32, height:32, borderRadius:8, background:s.iB, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14 }}>{s.icon}</div>
                  <span style={{ fontSize:10, padding:"2px 7px", borderRadius:20, background:s.tBg, color:s.tC }}>{s.trend}</span>
                </div>
                <div style={{ fontSize:22, fontWeight:600, color:"#fff", marginBottom:2 }}>{s.val}</div>
                <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>{s.lbl}</div>
              </div>
            ))}
          </div>

          {/* Students table */}
          <div style={glass}>
            <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
              <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>Recent Students</div>
              <div style={{ display:"flex", gap:6 }}>
                {["Filter","See all →"].map(b => (
                  <button key={b} style={{ padding:"5px 10px", borderRadius:7, fontSize:10,
                    fontFamily:"'Outfit',sans-serif", cursor:"pointer",
                    border:"1px solid rgba(255,255,255,0.1)", background:"rgba(255,255,255,0.06)",
                    color:"rgba(255,255,255,0.5)" }}>{b}</button>
                ))}
              </div>
            </div>
            <table style={{ width:"100%", borderCollapse:"collapse" }}>
              <thead>
                <tr>
                  {["Student","ID","Dept","Supervisor","Status","Actions"].map(h => (
                    <th key={h} style={{ fontSize:10, textTransform:"uppercase", letterSpacing:"0.5px",
                      color:"rgba(255,255,255,0.3)", textAlign:"left", padding:"8px 16px",
                      borderBottom:"1px solid rgba(255,255,255,0.07)", fontWeight:500 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((s,i) => {
                  const st = statusStyle(s.status);
                  return (
                    <tr key={i}>
                      <td style={{ fontSize:12, color:"rgba(255,255,255,0.8)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                        <span style={{ width:26, height:26, borderRadius:7, background:`linear-gradient(135deg,${s.grad})`,
                          display:"inline-flex", alignItems:"center", justifyContent:"center",
                          fontSize:9, fontWeight:600, color:"#fff", marginRight:8, verticalAlign:"middle" }}>{s.initials}</span>
                        {s.name}
                      </td>
                      <td style={{ fontSize:12, color:"rgba(255,255,255,0.35)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{s.id}</td>
                      <td style={{ fontSize:12, color:"rgba(255,255,255,0.7)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{s.dept}</td>
                      <td style={{ fontSize:12, color: s.supervisor ? "#64aaff" : "rgba(255,255,255,0.25)", padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>{s.supervisor ?? "—"}</td>
                      <td style={{ fontSize:12, padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                        <span style={{ fontSize:9, padding:"2px 8px", borderRadius:20, background:st.bg, color:st.color }}>{s.status}</span>
                      </td>
                      <td style={{ fontSize:12, padding:"10px 16px", borderBottom:"1px solid rgba(255,255,255,0.05)" }}>
                        <div style={{ display:"flex", gap:5 }}>
                          <button style={{ padding:"3px 9px", borderRadius:6, fontSize:10, fontFamily:"'Outfit',sans-serif", cursor:"pointer", border:"none", background:"rgba(24,95,165,0.25)", color:"#64aaff" }}>View</button>
                          <button style={{ padding:"3px 9px", borderRadius:6, fontSize:10, fontFamily:"'Outfit',sans-serif", cursor:"pointer", border:"none",
                            background: s.supervisor ? "rgba(226,75,74,0.2)" : "rgba(13,110,86,0.25)",
                            color: s.supervisor ? "#f87171" : "#5dca6a" }}>
                            {s.supervisor ? "Remove" : "Assign"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Bottom grid */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:14 }}>

            {/* Activity */}
            <div style={glass}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
                <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>Recent Activity</div>
              </div>
              <div style={{ padding:"14px 16px" }}>
                {activity.map((a,i) => (
                  <div key={i} style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"8px 0",
                    borderBottom: i < activity.length-1 ? "1px solid rgba(255,255,255,0.05)" : "none" }}>
                    <div style={{ width:7, height:7, borderRadius:"50%", background:a.color, flexShrink:0, marginTop:4 }} />
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.55)", flex:1, lineHeight:1.5 }}>{a.text}</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,0.2)", flexShrink:0 }}>{a.time}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dept progress */}
            <div style={glass}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 16px", borderBottom:"1px solid rgba(255,255,255,0.07)" }}>
                <div style={{ fontSize:13, fontWeight:600, color:"#fff" }}>Matching Progress by Dept</div>
              </div>
              <div style={{ padding:"14px 16px" }}>
                {depts.map((d,i) => (
                  <div key={d.name} style={{ marginBottom: i < depts.length-1 ? 12 : 0 }}>
                    <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                      <span style={{ fontSize:11, color:"rgba(255,255,255,0.45)" }}>{d.name}</span>
                      <span style={{ fontSize:11, color:"#fff", fontWeight:500 }}>{d.pct}%</span>
                    </div>
                    <div style={{ height:5, borderRadius:3, background:"rgba(255,255,255,0.08)", overflow:"hidden" }}>
                      <div style={{ height:"100%", borderRadius:3, width:`${d.pct}%`, background:`linear-gradient(90deg,${d.grad})` }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}