"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

type Role = "Student" | "Supervisor" | "Admin";

// Fake credentials — replace with Firebase Auth later
const FAKE_USERS: Record<Role, { id: string; password: string }> = {
  Student:    { id: "221-15-5678", password: "student123" },
  Supervisor: { id: "SUP-001",     password: "super123"   },
  Admin:      { id: "ADMIN-001",   password: "admin123"   },
};

const ROLE_ROUTES: Record<Role, string> = {
  Student:    "/dashboard",
  Supervisor: "/supervisor-dashboard",
  Admin:      "/admin",
};

export default function LoginPage() {
  const router = useRouter();

  const [role, setRole]         = useState<Role>("Student");
  const [userId, setUserId]     = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const placeholders: Record<Role, string> = {
    Student:    "221-15-5678",
    Supervisor: "SUP-001",
    Admin:      "ADMIN-001",
  };

  const handleLogin = async () => {
    setError("");

    if (!userId.trim() || !password.trim()) {
      setError("Please fill in both fields.");
      return;
    }

    setLoading(true);

    // Simulate a network delay (remove when using real auth)
    await new Promise(r => setTimeout(r, 800));

    const expected = FAKE_USERS[role];
    if (userId.trim() === expected.id && password === expected.password) {
      router.push(ROLE_ROUTES[role]);
    } else {
      setError("Invalid ID or password. Try the hint below.");
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleLogin();
  };

  return (
    <main style={{
      minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center",
      background:"#04152e", padding:"2rem", position:"relative", overflow:"hidden",
      fontFamily:"'Outfit', sans-serif",
    }}>

      {/* Background orbs */}
      {[
        { w:500, h:500, bg:"#1a4fa0", top:"-120px",  left:"-100px" },
        { w:400, h:400, bg:"#0d6e56", bottom:"-80px", right:"-60px" },
        { w:280, h:280, bg:"#2a1a6e", top:"40%",      left:"50%"   },
        { w:160, h:160, bg:"#185FA5", bottom:"25%",   left:"18%"   },
      ].map((o, i) => (
        <div key={i} style={{
          position:"absolute", width:o.w, height:o.h, borderRadius:"50%",
          background:o.bg, top:o.top,
          left:(o as any).left, right:(o as any).right, bottom:(o as any).bottom,
          filter:"blur(90px)", opacity:0.55, pointerEvents:"none",
        }} />
      ))}

      {/* Glass card */}
      <div style={{
        position:"relative", zIndex:10, width:"100%", maxWidth:"420px",
        background:"rgba(255,255,255,0.07)", backdropFilter:"blur(32px)",
        WebkitBackdropFilter:"blur(32px)",
        border:"1px solid rgba(255,255,255,0.15)", borderRadius:"24px",
        padding:"2.5rem 2rem",
        boxShadow:"0 8px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.15)",
      }}>

        {/* Logo */}
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:"1.8rem" }}>
          <div style={{
            background:"rgba(255,255,255,0.09)", border:"1px solid rgba(255,255,255,0.18)",
            borderRadius:12, padding:"6px 12px", display:"flex", alignItems:"center", gap:8,
          }}>
            <div style={{
              width:28, height:28, borderRadius:8,
              background:"linear-gradient(135deg,#1a7a60,#27500A)",
              display:"flex", alignItems:"center", justifyContent:"center",
              fontSize:10, fontWeight:600, color:"#C0DD97",
            }}>DIU</div>
            <div>
              <p style={{ fontSize:12, color:"rgba(255,255,255,0.85)", fontWeight:500, lineHeight:1.3 }}>
                Daffodil International
              </p>
              <p style={{ fontSize:10, color:"rgba(255,255,255,0.4)" }}>University</p>
            </div>
          </div>
        </div>

        {/* Badge */}
        <div style={{
          display:"inline-flex", alignItems:"center", gap:6,
          background:"rgba(39,80,10,0.4)", border:"1px solid rgba(96,180,80,0.3)",
          borderRadius:20, padding:"4px 12px", fontSize:11, color:"#a3e08a", marginBottom:"1rem",
        }}>
          <span style={{ width:5, height:5, borderRadius:"50%", background:"#5dca6a", display:"inline-block" }} />
          Final Year Project Portal
        </div>

        <h1 style={{ fontSize:26, fontWeight:600, color:"#fff", marginBottom:4, letterSpacing:"-0.3px" }}>
          Welcome back
        </h1>
        <p style={{ fontSize:13, color:"rgba(255,255,255,0.45)", marginBottom:"1.8rem" }}>
          Sign in to manage your thesis journey
        </p>

        {/* Role selector */}
        <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:8, marginBottom:"1.5rem" }}>
          {(["Student", "Supervisor", "Admin"] as Role[]).map(r => (
            <button
              key={r}
              onClick={() => { setRole(r); setError(""); setUserId(""); setPassword(""); }}
              style={{
                padding:"9px 0", textAlign:"center", fontSize:12, fontWeight:500,
                borderRadius:12, cursor:"pointer", fontFamily:"'Outfit',sans-serif",
                border:   role === r ? "1px solid rgba(53,138,221,0.6)"  : "1px solid rgba(255,255,255,0.1)",
                background: role === r ? "rgba(24,95,165,0.4)"           : "rgba(255,255,255,0.05)",
                color:    role === r ? "#fff"                             : "rgba(255,255,255,0.45)",
                boxShadow:  role === r ? "0 0 16px rgba(24,95,165,0.3)"  : "none",
                transition:"all 0.2s",
              }}
            >{r}</button>
          ))}
        </div>

        {/* ID field */}
        <div style={{ marginBottom:"1rem" }}>
          <label style={{
            display:"block", fontSize:11, color:"rgba(255,255,255,0.45)",
            marginBottom:6, textTransform:"uppercase", letterSpacing:"0.3px",
          }}>
            {role === "Admin" ? "Admin ID" : role === "Supervisor" ? "Supervisor ID" : "Student ID"}
          </label>
          <input
            type="text"
            value={userId}
            onChange={e => { setUserId(e.target.value); setError(""); }}
            onKeyDown={handleKeyDown}
            placeholder={placeholders[role]}
            style={{
              width:"100%", padding:"12px 14px",
              background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
              borderRadius:12, color:"#fff", fontSize:14,
              fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box",
            }}
          />
        </div>

        {/* Password field */}
        <div style={{ marginBottom:"1rem" }}>
          <label style={{
            display:"block", fontSize:11, color:"rgba(255,255,255,0.45)",
            marginBottom:6, textTransform:"uppercase", letterSpacing:"0.3px",
          }}>
            Password
          </label>
          <div style={{ position:"relative" }}>
            <input
              type={showPass ? "text" : "password"}
              value={password}
              onChange={e => { setPassword(e.target.value); setError(""); }}
              onKeyDown={handleKeyDown}
              placeholder="••••••••"
              style={{
                width:"100%", padding:"12px 42px 12px 14px",
                background:"rgba(255,255,255,0.07)", border:"1px solid rgba(255,255,255,0.12)",
                borderRadius:12, color:"#fff", fontSize:14,
                fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box",
              }}
            />
            <span
              onClick={() => setShowPass(v => !v)}
              style={{
                position:"absolute", right:13, top:"50%", transform:"translateY(-50%)",
                color:"rgba(255,255,255,0.35)", cursor:"pointer", fontSize:14, userSelect:"none",
              }}
            >{showPass ? "🙈" : "👁️"}</span>
          </div>
        </div>

        {/* Error message */}
        {error && (
          <div style={{
            background:"rgba(226,75,74,0.15)", border:"1px solid rgba(226,75,74,0.3)",
            borderRadius:10, padding:"9px 13px", marginBottom:"1rem",
            fontSize:12, color:"#f87171",
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Hint box */}
        <div style={{
          background:"rgba(24,95,165,0.12)", border:"1px solid rgba(24,95,165,0.25)",
          borderRadius:10, padding:"9px 13px", marginBottom:"1.2rem",
          fontSize:11, color:"rgba(100,170,255,0.8)", lineHeight:1.7,
        }}>
          <strong style={{ color:"#64aaff" }}>Demo credentials:</strong><br />
          Student → <code style={{ background:"rgba(255,255,255,0.08)", padding:"1px 5px", borderRadius:4 }}>221-15-5678</code> / <code style={{ background:"rgba(255,255,255,0.08)", padding:"1px 5px", borderRadius:4 }}>student123</code><br />
          Supervisor → <code style={{ background:"rgba(255,255,255,0.08)", padding:"1px 5px", borderRadius:4 }}>SUP-001</code> / <code style={{ background:"rgba(255,255,255,0.08)", padding:"1px 5px", borderRadius:4 }}>super123</code><br />
          Admin → <code style={{ background:"rgba(255,255,255,0.08)", padding:"1px 5px", borderRadius:4 }}>ADMIN-001</code> / <code style={{ background:"rgba(255,255,255,0.08)", padding:"1px 5px", borderRadius:4 }}>admin123</code>
        </div>

        {/* Sign in button */}
        <button
          onClick={handleLogin}
          disabled={loading}
          style={{
            width:"100%", padding:"13px", marginTop:2,
            background: loading ? "rgba(24,95,165,0.4)" : "linear-gradient(135deg,#185FA5,#0f6e56)",
            color:"#fff", fontSize:14, fontWeight:600,
            fontFamily:"'Outfit',sans-serif", border:"none", borderRadius:14,
            cursor: loading ? "not-allowed" : "pointer",
            letterSpacing:"0.2px", transition:"opacity 0.2s",
            display:"flex", alignItems:"center", justifyContent:"center", gap:8,
          }}
        >
          {loading ? (
            <>
              <span style={{
                width:14, height:14, border:"2px solid rgba(255,255,255,0.3)",
                borderTopColor:"#fff", borderRadius:"50%",
                display:"inline-block", animation:"spin 0.7s linear infinite",
              }} />
              Signing in...
            </>
          ) : `Sign In as ${role} →`}
        </button>

        {/* Spinner keyframe */}
        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

        {/* Footer links */}
        <div style={{
          display:"flex", justifyContent:"center", gap:4,
          marginTop:"1.2rem", fontSize:12, color:"rgba(255,255,255,0.3)",
        }}>
          <a href="#" style={{ color:"rgba(100,170,255,0.8)", textDecoration:"none" }}>Forgot password?</a>
          <span style={{ margin:"0 6px", color:"rgba(255,255,255,0.15)" }}>|</span>
          <a href="#" style={{ color:"rgba(100,170,255,0.8)", textDecoration:"none" }}>Rules & Regulations</a>
        </div>

        {/* Stats */}
        <div style={{
          display:"flex", justifyContent:"space-around",
          marginTop:"1.5rem", paddingTop:"1.5rem",
          borderTop:"1px solid rgba(255,255,255,0.08)",
        }}>
          {[["120+","Supervisors"],["800+","Students"],["50+","Topics"]].map(([n, l]) => (
            <div key={l} style={{ textAlign:"center" }}>
              <div style={{ fontSize:16, fontWeight:600, color:"#fff" }}>{n}</div>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginTop:2, textTransform:"uppercase", letterSpacing:"0.5px" }}>{l}</div>
            </div>
          ))}
        </div>

      </div>
    </main>
  );
}