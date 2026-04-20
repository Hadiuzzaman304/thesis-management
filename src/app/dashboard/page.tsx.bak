"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

const supervisors = [
  { id:1, initials:"MR", name:"Dr. M. Rahman", dept:"CSE Department", filled:2, total:5, tags:["ML","IoT"],        grad:"#185FA5,#2a1a6e" },
  { id:2, initials:"SK", name:"Prof. S. Khan",  dept:"SWE Department", filled:4, total:5, tags:["Web","AI"],       grad:"#0f6e56,#185FA5" },
  { id:3, initials:"NA", name:"Dr. N. Ahmed",   dept:"CSE Department", filled:1, total:5, tags:["Blockchain"],     grad:"#3B6D11,#0f6e56" },
  { id:4, initials:"FH", name:"Dr. F. Hossain", dept:"IT Department",  filled:3, total:5, tags:["Security","Cloud"], grad:"#2a1a6e,#a32d2d" },
];

const notifications = [
  { color:"#5dca6a", text:"Supervisor selection window is now open", time:"2 hours ago" },
  { color:"#f5c34a", text:"Title defense deadline: Dec 15",          time:"Yesterday"  },
  { color:"#64aaff", text:"Dr. Rahman uploaded new project ideas",   time:"2 days ago" },
  { color:"#f87171", text:"Complete your profile before selecting",  time:"3 days ago" },
];

const orbs = [
  { w:400, h:400, bg:"#1a4fa0", top:"-100px", right:"-80px" },
  { w:300, h:300, bg:"#0d6e56", bottom:"-60px", left:"-60px" },
  { w:200, h:200, bg:"#2a1a6e", top:"45%",     left:"40%"   },
];

export default function Dashboard() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [notifOpen, setNotifOpen] = useState(false);

  const filteredSupervisors = supervisors.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.dept.toLowerCase().includes(search.toLowerCase()) ||
    s.tags.some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div style={{ minHeight:"100vh", background:"#04152e", fontFamily:"'Outfit',sans-serif", position:"relative", overflow:"hidden" }}>

      {/* Orbs */}
      {orbs.map((o, i) => (
        <div key={i} style={{
          position:"absolute", width:o.w, height:o.h, borderRadius:"50%",
          background:o.bg, top:o.top,
          left:(o as any).left, right:(o as any).right, bottom:(o as any).bottom,
          filter:"blur(90px)", opacity:0.45, pointerEvents:"none",
        }} />
      ))}

      {/* Topbar */}
      <div style={{
        position:"relative", zIndex:10, display:"flex", alignItems:"center",
        justifyContent:"space-between", padding:"14px 24px",
        borderBottom:"1px solid rgba(255,255,255,0.08)",
        background:"rgba(4,21,46,0.6)", backdropFilter:"blur(20px)",
      }}>
        {/* Logo — clicking goes back to login */}
        <div
          onClick={() => router.push("/")}
          style={{ display:"flex", alignItems:"center", gap:10, cursor:"pointer" }}
        >
          <div style={{
            width:30, height:30, borderRadius:8,
            background:"linear-gradient(135deg,#1a7a60,#185FA5)",
            display:"flex", alignItems:"center", justifyContent:"center",
            fontSize:10, fontWeight:600, color:"#fff",
          }}>DIU</div>
          <div>
            <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Thesis Portal</div>
            <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)" }}>Daffodil International University</div>
          </div>
        </div>

        {/* Right side of topbar */}
        <div style={{ display:"flex", alignItems:"center", gap:10, position:"relative" }}>

          {/* Notification bell */}
          <div
            onClick={() => setNotifOpen(v => !v)}
            style={{
              width:32, height:32, borderRadius:10,
              background:"rgba(255,255,255,0.07)",
              border:"1px solid rgba(255,255,255,0.12)",
              display:"flex", alignItems:"center", justifyContent:"center",
              position:"relative", cursor:"pointer",
            }}
          >
            🔔
            <div style={{
              position:"absolute", top:6, right:6, width:6, height:6,
              borderRadius:"50%", background:"#5dca6a", border:"1.5px solid #04152e",
            }} />
          </div>

          {/* Notification dropdown */}
          {notifOpen && (
            <div style={{
              position:"absolute", top:42, right:40,
              width:280, background:"rgba(4,21,46,0.97)",
              border:"1px solid rgba(255,255,255,0.12)", borderRadius:14,
              padding:14, zIndex:100, backdropFilter:"blur(20px)",
              boxShadow:"0 8px 40px rgba(0,0,0,0.6)",
            }}>
              <div style={{ fontSize:12, fontWeight:600, color:"#fff", marginBottom:10 }}>Notifications</div>
              {notifications.map((n, i) => (
                <div key={i} style={{
                  display:"flex", gap:8, padding:"8px 0",
                  borderBottom: i < notifications.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
                }}>
                  <div style={{ width:7, height:7, borderRadius:"50%", background:n.color, flexShrink:0, marginTop:4 }} />
                  <div>
                    <div style={{ fontSize:11, color:"rgba(255,255,255,0.7)", lineHeight:1.5 }}>{n.text}</div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,0.25)", marginTop:2 }}>{n.time}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Avatar — clicking goes to admin panel (for now) */}
          <div
            onClick={() => router.push("/admin")}
            title="Admin Panel"
            style={{
              width:32, height:32, borderRadius:10,
              background:"linear-gradient(135deg,#185FA5,#0f6e56)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:11, fontWeight:600, color:"#fff", cursor:"pointer",
            }}
          >RH</div>
        </div>
      </div>

      {/* Main Grid */}
      <div style={{
        position:"relative", zIndex:10, display:"grid",
        gridTemplateColumns:"1fr 280px", gap:16, padding:20,
      }}>

        {/* ── LEFT ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Welcome + Search */}
          <div>
            <div style={{ fontSize:20, fontWeight:600, color:"#fff", marginBottom:3 }}>Good morning, Rahul 👋</div>
            <div style={{ fontSize:12, color:"rgba(255,255,255,0.35)", marginBottom:14 }}>
              You haven&apos;t selected a supervisor yet.
            </div>
            <div style={{
              display:"flex", alignItems:"center", gap:8,
              background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
              borderRadius:12, padding:"10px 14px",
            }}>
              <span style={{ color:"rgba(255,255,255,0.3)", fontSize:13 }}>🔍</span>
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search supervisors, topics, project ideas..."
                style={{
                  background:"transparent", border:"none", outline:"none",
                  color:"#fff", fontSize:13, fontFamily:"'Outfit',sans-serif", flex:1,
                }}
              />
              {search && (
                <span
                  onClick={() => setSearch("")}
                  style={{ color:"rgba(255,255,255,0.3)", cursor:"pointer", fontSize:13 }}
                >✕</span>
              )}
            </div>
          </div>

          {/* Stats */}
          <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12 }}>
            {[
              { icon:"👨‍🏫", val:"120",  lbl:"Supervisors",   badge:"View all", bc:"rgba(24,95,165,0.25)",  tc:"#64aaff", ic:"rgba(24,95,165,0.3)",   onClick:() => router.push("/supervisor/1") },
              { icon:"✅",   val:"84",   lbl:"Slots Open",    badge:"Available", bc:"rgba(39,80,10,0.3)",   tc:"#a3e08a", ic:"rgba(13,110,86,0.3)",   onClick:() => router.push("/supervisor/1") },
              { icon:"💡",   val:"50+",  lbl:"Project Ideas", badge:"Explore",  bc:"rgba(186,117,23,0.25)", tc:"#f5c34a", ic:"rgba(186,117,23,0.3)",  onClick:() => router.push("/ideas") },
            ].map(s => (
              <div
                key={s.lbl}
                onClick={s.onClick}
                style={{
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  borderRadius:16, padding:16, cursor:"pointer",
                  transition:"border-color 0.2s",
                }}
                onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)")}
                onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
              >
                <div style={{
                  width:32, height:32, borderRadius:8, background:s.ic,
                  display:"flex", alignItems:"center", justifyContent:"center",
                  marginBottom:10, fontSize:14,
                }}>{s.icon}</div>
                <div style={{ fontSize:22, fontWeight:600, color:"#fff" }}>{s.val}</div>
                <div style={{ fontSize:11, color:"rgba(255,255,255,0.4)", marginTop:2 }}>{s.lbl}</div>
                <span style={{
                  display:"inline-block", fontSize:10, padding:"2px 8px",
                  borderRadius:20, marginTop:6, background:s.bc, color:s.tc,
                }}>{s.badge}</span>
              </div>
            ))}
          </div>

          {/* Supervisors */}
          <div>
            <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:10 }}>
              <div style={{ fontSize:14, fontWeight:600, color:"#fff" }}>Available Supervisors</div>
              {/* "See all" navigates to a future /supervisors list page; for now goes to first profile */}
              <div
                onClick={() => router.push("/supervisor/1")}
                style={{ fontSize:11, color:"rgba(100,170,255,0.7)", cursor:"pointer" }}
              >See all →</div>
            </div>

            {filteredSupervisors.length === 0 ? (
              <div style={{ textAlign:"center", padding:"2rem", color:"rgba(255,255,255,0.3)", fontSize:13 }}>
                No supervisors match &quot;{search}&quot;
              </div>
            ) : (
              <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:12 }}>
                {filteredSupervisors.map(s => (
                  <div
                    key={s.initials}
                    onClick={() => router.push(`/supervisor/${s.id}`)}
                    style={{
                      background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                      borderRadius:16, padding:14, cursor:"pointer", transition:"border-color 0.2s",
                    }}
                    onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.25)")}
                    onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(255,255,255,0.1)")}
                  >
                    <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:10 }}>
                      <div style={{
                        width:38, height:38, borderRadius:10,
                        background:`linear-gradient(135deg,${s.grad})`,
                        display:"flex", alignItems:"center", justifyContent:"center",
                        fontSize:12, fontWeight:600, color:"#fff", flexShrink:0,
                      }}>{s.initials}</div>
                      <div>
                        <div style={{ fontSize:13, fontWeight:500, color:"#fff" }}>{s.name}</div>
                        <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginTop:1 }}>{s.dept}</div>
                      </div>
                    </div>

                    {/* Slot progress bar */}
                    <div style={{ height:4, borderRadius:2, background:"rgba(255,255,255,0.1)", marginBottom:6, overflow:"hidden" }}>
                      <div style={{
                        height:"100%", borderRadius:2,
                        width:`${(s.filled / s.total) * 100}%`,
                        background: s.filled / s.total > 0.6
                          ? "linear-gradient(90deg,#ba7517,#e24b4a)"
                          : "linear-gradient(90deg,#185FA5,#5dca6a)",
                      }} />
                    </div>
                    <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginBottom:6 }}>
                      {s.filled} / {s.total} slots filled
                    </div>

                    <div>
                      {s.tags.map(t => (
                        <span key={t} style={{
                          display:"inline-block", fontSize:9, padding:"2px 7px",
                          borderRadius:20, marginRight:3,
                          background:"rgba(24,95,165,0.25)", color:"#64aaff",
                        }}>{t}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── RIGHT ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:14 }}>

          {/* Progress */}
          <div style={{
            background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
            borderRadius:16, padding:16,
          }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:14 }}>My Progress</div>
            {[
              { lbl:"Profile Complete",    val:80, grad:"#185FA5,#5dca6a" },
              { lbl:"Supervisor Selected", val:0,  grad:"#ba7517,#e24b4a" },
              { lbl:"Title Submitted",     val:0,  grad:"#ba7517,#e24b4a" },
            ].map(p => (
              <div key={p.lbl} style={{ marginBottom:10 }}>
                <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                  <span style={{ fontSize:11, color:"rgba(255,255,255,0.5)" }}>{p.lbl}</span>
                  <span style={{ fontSize:11, color:"#fff", fontWeight:500 }}>{p.val}%</span>
                </div>
                <div style={{ height:5, borderRadius:3, background:"rgba(255,255,255,0.08)", overflow:"hidden" }}>
                  <div style={{
                    height:"100%", borderRadius:3,
                    width:`${p.val}%`,
                    background:`linear-gradient(90deg,${p.grad})`,
                  }} />
                </div>
              </div>
            ))}
          </div>

          {/* Notifications */}
          <div style={{
            background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
            borderRadius:16, padding:16,
          }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:10 }}>Notifications</div>
            {notifications.map((n, i) => (
              <div key={i} style={{
                display:"flex", gap:8, padding:"8px 0",
                borderBottom: i < notifications.length - 1 ? "1px solid rgba(255,255,255,0.06)" : "none",
              }}>
                <div style={{ width:7, height:7, borderRadius:"50%", background:n.color, flexShrink:0, marginTop:4 }} />
                <div>
                  <div style={{ fontSize:11, color:"rgba(255,255,255,0.6)", lineHeight:1.5 }}>{n.text}</div>
                  <div style={{ fontSize:10, color:"rgba(255,255,255,0.25)", marginTop:2 }}>{n.time}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Quick Actions */}
          <div style={{
            background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
            borderRadius:16, padding:16,
          }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#fff", marginBottom:10 }}>Quick Actions</div>
            <div style={{ display:"flex", flexDirection:"column", gap:8 }}>

              <button
                onClick={() => router.push("/supervisor/1")}
                style={{
                  padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
                  background:"linear-gradient(135deg,#185FA5,#0f6e56)", border:"none",
                  color:"#fff", fontSize:12, fontWeight:500, cursor:"pointer", textAlign:"left",
                }}
              >
                → Select a Supervisor
              </button>

              <button
                onClick={() => router.push("/ideas")}
                style={{
                  padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left",
                }}
              >
                💡 Browse Project Ideas
              </button>

              <button
                onClick={() => router.push("/title-defense")}
                style={{
                  padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left",
                }}
              >
                📋 Register Title Defense
              </button>

              <button
                onClick={() => router.push("/profile")}
                style={{
                  padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left",
                }}
              >
                👤 My Profile
              </button>

              <button
                onClick={() => router.push("/rules")}
                style={{
                  padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left",
                }}
              >
                📜 Rules & Regulations
              </button>

              <button
                onClick={() => router.push("/feedback")}
                style={{
                  padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
                  background:"rgba(255,255,255,0.06)", border:"1px solid rgba(255,255,255,0.1)",
                  color:"rgba(255,255,255,0.7)", fontSize:12, cursor:"pointer", textAlign:"left",
                }}
              >
                📨 Send Feedback
              </button>

            </div>
          </div>

          {/* Log out */}
          <button
            onClick={() => router.push("/")}
            style={{
              padding:"10px 14px", borderRadius:10, fontFamily:"'Outfit',sans-serif",
              background:"rgba(226,75,74,0.12)", border:"1px solid rgba(226,75,74,0.25)",
              color:"#f87171", fontSize:12, cursor:"pointer", textAlign:"left",
            }}
          >
            ← Log out
          </button>

        </div>
      </div>
    </div>
  );
}