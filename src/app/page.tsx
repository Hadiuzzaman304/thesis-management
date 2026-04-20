"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword, sendPasswordResetEmail } from "firebase/auth";
import { ref, get } from "firebase/database";
import { auth, db } from "@/lib/firebase";

type Role = "student" | "supervisor" | "admin";

const orbs = [
  { w:500, h:500, bg:"#1a4fa0", top:"-120px",  left:"-100px" },
  { w:400, h:400, bg:"#0d6e56", bottom:"-80px", right:"-60px" },
  { w:280, h:280, bg:"#2a1a6e", top:"40%",      left:"50%"   },
  { w:160, h:160, bg:"#185FA5", bottom:"25%",   left:"18%"   },
];

const ROLE_ROUTES: Record<Role, string> = {
  student:    "/dashboard",
  supervisor: "/supervisor-dashboard",
  admin:      "/admin",
};

const inputStyle: React.CSSProperties = {
  width:"100%", padding:"12px 14px",
  background:"rgba(255,255,255,0.07)",
  border:"1px solid rgba(255,255,255,0.12)",
  borderRadius:12, color:"#fff", fontSize:14,
  fontFamily:"'Outfit',sans-serif", outline:"none", boxSizing:"border-box",
};

const labelStyle: React.CSSProperties = {
  display:"block", fontSize:11, color:"rgba(255,255,255,0.45)",
  marginBottom:6, textTransform:"uppercase", letterSpacing:"0.3px",
};

export default function LoginPage() {
  const router = useRouter();

  const [role, setRole]         = useState<Role>("student");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error, setError]       = useState("");
  const [loading, setLoading]   = useState(false);

  const [showReset, setShowReset]       = useState(false);
  const [resetEmail, setResetEmail]     = useState("");
  const [resetSent, setResetSent]       = useState(false);
  const [resetError, setResetError]     = useState("");
  const [resetLoading, setResetLoading] = useState(false);

  const handleReset = async () => {
    setResetError("");
    if (!resetEmail.trim()) { setResetError("Please enter your email address."); return; }
    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, resetEmail.trim());
      setResetSent(true);
    } catch (err: any) {
      if (err.code === "auth/user-not-found" || err.code === "auth/invalid-email") {
        setResetError("No account found with that email address.");
      } else {
        setResetError("Failed to send reset email. Please try again.");
      }
    }
    setResetLoading(false);
  };

  const handleLogin = async () => {
    setError("");
    if (!email.trim() || !password.trim()) {
      setError("Please fill in both fields."); return;
    }

    setLoading(true);
    try {
      // 1. Sign in with Firebase Auth
      console.log("Step 1: Signing in...");
      const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
      const uid  = cred.user.uid;
      console.log("Step 1 OK — UID:", uid);

      // 2. Read entire user node (more reliable than just /role)
      console.log("Step 2: Reading user data from users/" + uid);
      const snap = await get(ref(db, `users/${uid}`));
      console.log("Step 2 — snap exists:", snap.exists());
      console.log("Step 2 — snap value:", snap.val());

      if (!snap.exists()) {
        setError("Account data not found. Please contact admin.");
        await auth.signOut();
        setLoading(false);
        return;
      }

      const userData = snap.val();
      const dbRole   = userData.role as Role;
      console.log("Step 3 — DB role:", dbRole, "| Selected role:", role);

      // 3. Check role matches
      if (dbRole !== role) {
        setError(
          `This account is registered as "${dbRole}" — please select the correct role above.`
        );
        await auth.signOut();
        setLoading(false);
        return;
      }

      // 4. Redirect
      console.log("Step 4 — Redirecting to:", ROLE_ROUTES[dbRole]);
      router.push(ROLE_ROUTES[dbRole]);

    } catch (err: any) {
      console.error("Login error:", err.code, err.message);
      if (
        err.code === "auth/user-not-found"    ||
        err.code === "auth/wrong-password"    ||
        err.code === "auth/invalid-credential"
      ) {
        setError("Invalid email or password. Please try again.");
      } else if (err.code === "auth/invalid-email") {
        setError("Please enter a valid email address.");
      } else if (err.code === "auth/too-many-requests") {
        setError("Too many failed attempts. Please try again later.");
      } else {
        setError(`Error: ${err.code ?? err.message}`);
      }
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

      {orbs.map((o,i) => (
        <div key={i} style={{
          position:"absolute", width:o.w, height:o.h, borderRadius:"50%",
          background:o.bg, top:o.top,
          left:(o as any).left, right:(o as any).right, bottom:(o as any).bottom,
          filter:"blur(90px)", opacity:0.55, pointerEvents:"none",
        }} />
      ))}

      <div style={{
        position:"relative", zIndex:10, width:"100%", maxWidth:"420px",
        background:"rgba(255,255,255,0.07)", backdropFilter:"blur(32px)",
        WebkitBackdropFilter:"blur(32px)",
        border:"1px solid rgba(255,255,255,0.15)", borderRadius:"24px",
        padding:"2.5rem 2rem",
        boxShadow:"0 8px 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.15)",
      }}>

        {/* ── Forgot Password View ── */}
        {showReset ? (
          <div>
            <button onClick={() => { setShowReset(false); setResetSent(false); setResetError(""); }} style={{ display:"flex", alignItems:"center", gap:6, background:"none", border:"none", color:"rgba(255,255,255,0.4)", cursor:"pointer", fontSize:12, fontFamily:"'Outfit',sans-serif", marginBottom:"1.5rem", padding:0 }}>
              ← Back to Sign In
            </button>

            {resetSent ? (
              <div style={{ textAlign:"center", padding:"1rem 0" }}>
                <div style={{ fontSize:40, marginBottom:16 }}>📬</div>
                <div style={{ fontSize:20, fontWeight:600, color:"#fff", marginBottom:8 }}>Check your inbox</div>
                <div style={{ fontSize:13, color:"rgba(255,255,255,0.45)", marginBottom:20, lineHeight:1.6 }}>
                  A password reset link was sent to<br/>
                  <span style={{ color:"#64aaff" }}>{resetEmail}</span>
                </div>
                <div style={{ background:"rgba(39,80,10,0.2)", border:"1px solid rgba(96,180,80,0.2)", borderRadius:12, padding:"10px 14px", fontSize:12, color:"#a3e08a", marginBottom:20 }}>
                  Click the link in the email to set a new password. Check your spam folder if you don't see it.
                </div>
                <button onClick={() => { setShowReset(false); setResetSent(false); setResetEmail(""); }} style={{ width:"100%", padding:"12px", background:"linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", borderRadius:14, color:"#fff", fontSize:13, fontWeight:600, fontFamily:"'Outfit',sans-serif", cursor:"pointer" }}>
                  Back to Sign In
                </button>
              </div>
            ) : (
              <>
                <div style={{ fontSize:22, fontWeight:600, color:"#fff", marginBottom:4 }}>Reset password</div>
                <p style={{ fontSize:13, color:"rgba(255,255,255,0.45)", marginBottom:"1.5rem" }}>
                  Enter your registered email and we'll send a reset link.
                </p>

                <div style={{ marginBottom:"1rem" }}>
                  <label style={labelStyle}>Email Address</label>
                  <input
                    type="email"
                    value={resetEmail}
                    onChange={e => { setResetEmail(e.target.value); setResetError(""); }}
                    onKeyDown={e => { if (e.key === "Enter") handleReset(); }}
                    placeholder="e.g. you@example.com"
                    autoFocus
                    style={inputStyle}
                  />
                </div>

                {resetError && (
                  <div style={{ background:"rgba(226,75,74,0.15)", border:"1px solid rgba(226,75,74,0.3)", borderRadius:10, padding:"9px 13px", marginBottom:"1rem", fontSize:12, color:"#f87171" }}>
                    ⚠️ {resetError}
                  </div>
                )}

                <button onClick={handleReset} disabled={resetLoading} style={{ width:"100%", padding:"13px", background: resetLoading ? "rgba(24,95,165,0.4)" : "linear-gradient(135deg,#185FA5,#0f6e56)", border:"none", borderRadius:14, color:"#fff", fontSize:14, fontWeight:600, fontFamily:"'Outfit',sans-serif", cursor: resetLoading ? "not-allowed" : "pointer", display:"flex", alignItems:"center", justifyContent:"center", gap:8 }}>
                  {resetLoading ? (
                    <>
                      <span style={{ width:14, height:14, border:"2px solid rgba(255,255,255,0.3)", borderTopColor:"#fff", borderRadius:"50%", display:"inline-block", animation:"spin 0.7s linear infinite" }} />
                      Sending...
                    </>
                  ) : "Send Reset Link →"}
                </button>
              </>
            )}
          </div>
        ) : (
          <>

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
          {(["student","supervisor","admin"] as Role[]).map(r => (
            <button key={r} onClick={() => { setRole(r); setError(""); }} style={{
              padding:"9px 0", textAlign:"center", fontSize:12, fontWeight:500,
              borderRadius:12, cursor:"pointer", fontFamily:"'Outfit',sans-serif",
              border:     role === r ? "1px solid rgba(53,138,221,0.6)"  : "1px solid rgba(255,255,255,0.1)",
              background: role === r ? "rgba(24,95,165,0.4)"             : "rgba(255,255,255,0.05)",
              color:      role === r ? "#fff"                             : "rgba(255,255,255,0.45)",
              boxShadow:  role === r ? "0 0 16px rgba(24,95,165,0.3)"    : "none",
              transition:"all 0.2s", textTransform:"capitalize",
            }}>{r}</button>
          ))}
        </div>

        {/* Email */}
        <div style={{ marginBottom:"1rem" }}>
          <label style={labelStyle}>Email Address</label>
          <input
            type="email"
            value={email}
            onChange={e => { setEmail(e.target.value); setError(""); }}
            onKeyDown={handleKeyDown}
            placeholder="e.g. admin2025@gmail.com"
            style={inputStyle}
          />
        </div>

        {/* Password */}
        <div style={{ marginBottom:"1rem" }}>
          <label style={labelStyle}>Password</label>
          <div style={{ position:"relative" }}>
            <input
              type={showPass ? "text" : "password"}
              value={password}
              onChange={e => { setPassword(e.target.value); setError(""); }}
              onKeyDown={handleKeyDown}
              placeholder="••••••••"
              style={{ ...inputStyle, paddingRight:42 }}
            />
            <span onClick={() => setShowPass(v => !v)} style={{
              position:"absolute", right:13, top:"50%", transform:"translateY(-50%)",
              color:"rgba(255,255,255,0.35)", cursor:"pointer", fontSize:14, userSelect:"none",
            }}>{showPass ? "🙈" : "👁️"}</span>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div style={{
            background:"rgba(226,75,74,0.15)", border:"1px solid rgba(226,75,74,0.3)",
            borderRadius:10, padding:"9px 13px", marginBottom:"1rem",
            fontSize:12, color:"#f87171", lineHeight:1.6,
          }}>⚠️ {error}</div>
        )}

        {/* Sign in button */}
        <button onClick={handleLogin} disabled={loading} style={{
          width:"100%", padding:"13px", marginTop:2,
          background: loading ? "rgba(24,95,165,0.4)" : "linear-gradient(135deg,#185FA5,#0f6e56)",
          color:"#fff", fontSize:14, fontWeight:600,
          fontFamily:"'Outfit',sans-serif", border:"none", borderRadius:14,
          cursor: loading ? "not-allowed" : "pointer",
          letterSpacing:"0.2px", transition:"opacity 0.2s",
          display:"flex", alignItems:"center", justifyContent:"center", gap:8,
        }}>
          {loading ? (
            <>
              <span style={{
                width:14, height:14, border:"2px solid rgba(255,255,255,0.3)",
                borderTopColor:"#fff", borderRadius:"50%",
                display:"inline-block", animation:"spin 0.7s linear infinite",
              }} />
              Signing in...
            </>
          ) : `Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)} →`}
        </button>

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

        {/* Footer */}
        <div style={{
          display:"flex", justifyContent:"center", alignItems:"center", gap:6,
          marginTop:"1.2rem", fontSize:12, color:"rgba(255,255,255,0.3)",
        }}>
          <button onClick={() => { setShowReset(true); setResetSent(false); setResetError(""); setResetEmail(email); }} style={{ background:"none", border:"none", color:"rgba(100,170,255,0.8)", cursor:"pointer", fontSize:12, padding:0, fontFamily:"'Outfit',sans-serif" }}>Forgot password?</button>
          <span style={{ color:"rgba(255,255,255,0.15)" }}>|</span>
          <a href="/rules" style={{ color:"rgba(100,170,255,0.8)", textDecoration:"none" }}>Rules & Regs</a>
          <span style={{ color:"rgba(255,255,255,0.15)" }}>|</span>
          <a href="/uml" style={{ color:"rgba(100,170,255,0.8)", textDecoration:"none" }}>System UML</a>
        </div>

        {/* Divider */}
        <div style={{
          display:"flex", alignItems:"center", gap:10,
          margin:"1.2rem 0", color:"rgba(255,255,255,0.2)", fontSize:11,
        }}>
          <div style={{ flex:1, height:"0.5px", background:"rgba(255,255,255,0.1)" }} />
          New to the portal?
          <div style={{ flex:1, height:"0.5px", background:"rgba(255,255,255,0.1)" }} />
        </div>

        {/* Register */}
        <button onClick={() => router.push("/register")} style={{
          width:"100%", padding:"12px",
          background:"rgba(255,255,255,0.06)",
          border:"1px solid rgba(255,255,255,0.15)",
          borderRadius:14, color:"rgba(255,255,255,0.7)",
          fontSize:13, fontWeight:500,
          fontFamily:"'Outfit',sans-serif", cursor:"pointer",
          transition:"all 0.2s",
        }}>
          Create an Account →
        </button>

        {/* Stats */}
        <div style={{
          display:"flex", justifyContent:"space-around",
          marginTop:"1.5rem", paddingTop:"1.5rem",
          borderTop:"1px solid rgba(255,255,255,0.08)",
        }}>
          {[["120+","Supervisors"],["800+","Students"],["50+","Topics"]].map(([n,l]) => (
            <div key={l} style={{ textAlign:"center" }}>
              <div style={{ fontSize:16, fontWeight:600, color:"#fff" }}>{n}</div>
              <div style={{ fontSize:10, color:"rgba(255,255,255,0.35)", marginTop:2, textTransform:"uppercase", letterSpacing:"0.5px" }}>{l}</div>
            </div>
          ))}
        </div>

          </>
        )}
      </div>
    </main>
  );
}