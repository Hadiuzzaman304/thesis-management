"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createUserWithEmailAndPassword } from "firebase/auth";
import { ref, set } from "firebase/database";
import { auth, db } from "@/lib/firebase";

type Role = "student" | "supervisor";

const orbs = [
  { w:500, h:500, bg:"#1a4fa0", top:"-120px", left:"-100px" },
  { w:400, h:400, bg:"#0d6e56", bottom:"-80px", right:"-60px" },
  { w:280, h:280, bg:"#2a1a6e", top:"40%", left:"50%" },
];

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

export default function RegisterPage() {
  const router = useRouter();
  const [role, setRole]         = useState<Role>("student");
  const [loading, setLoading]   = useState(false);
  const [error, setError]       = useState("");
  const [success, setSuccess]   = useState("");

  // Shared fields
  const [name, setName]         = useState("");
  const [email, setEmail]       = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);

  // Student-only fields
  const [studentId, setStudentId]   = useState("");
  const [dept, setDept]             = useState("CSE");
  const [batch, setBatch]           = useState("");

  // Supervisor-only fields
  const [supId, setSupId]           = useState("");
  const [designation, setDesignation] = useState("");
  const [supDept, setSupDept]       = useState("CSE");
  const [research, setResearch]     = useState("");
  const [totalSlots, setTotalSlots] = useState("5");

  const departments = ["CSE","SWE","IT","EEE","BBA","ETE","TE","CE"];

  const handleRegister = async () => {
    setError(""); setSuccess("");

    // Basic validation
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Please fill in all required fields."); return;
    }
    if (role === "student" && !studentId.trim()) {
      setError("Student ID is required."); return;
    }
    if (role === "supervisor" && !supId.trim()) {
      setError("Supervisor ID is required."); return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters."); return;
    }

    setLoading(true);
    try {
      // 1. Create Firebase Auth account
      const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
      const uid  = cred.user.uid;

      // 2. Save profile to Realtime Database
      if (role === "student") {
        await set(ref(db, `users/${uid}`), {
          uid, role: "student", name: name.trim(),
          email: email.trim(), studentId: studentId.trim(),
          dept, batch: batch.trim(), createdAt: Date.now(),
          supervisorId: null, supervisorName: null, status: "pending",
        });
        await set(ref(db, `students/${uid}`), {
          uid, name: name.trim(), email: email.trim(),
          studentId: studentId.trim(), dept, batch: batch.trim(),
          createdAt: Date.now(), supervisorId: null,
          supervisorName: null, status: "pending",
        });
      } else {
        const tags = research.split(",").map(t => t.trim()).filter(Boolean);
        await set(ref(db, `users/${uid}`), {
          uid, role: "supervisor", name: name.trim(),
          email: email.trim(), supId: supId.trim(),
          designation: designation.trim(), dept: supDept,
          research: tags, totalSlots: Number(totalSlots),
          filledSlots: 0, createdAt: Date.now(), status: "active",
        });
        await set(ref(db, `supervisors/${uid}`), {
          uid, name: name.trim(), email: email.trim(),
          supId: supId.trim(), designation: designation.trim(),
          dept: supDept, research: tags,
          totalSlots: Number(totalSlots), filledSlots: 0,
          createdAt: Date.now(), status: "active",
        });
      }

      setSuccess("Account created! Redirecting to login...");
      setTimeout(() => router.push("/"), 1500);

    } catch (err: any) {
      if (err.code === "auth/email-already-in-use")
        setError("This email is already registered. Please log in.");
      else if (err.code === "auth/invalid-email")
        setError("Please enter a valid email address.");
      else
        setError(err.message ?? "Registration failed. Please try again.");
      setLoading(false);
    }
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
          filter:"blur(90px)", opacity:0.45, pointerEvents:"none",
        }} />
      ))}

      <div style={{
        position:"relative", zIndex:10, width:"100%", maxWidth:"480px",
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
              <p style={{ fontSize:12, color:"rgba(255,255,255,0.85)", fontWeight:500 }}>Daffodil International</p>
              <p style={{ fontSize:10, color:"rgba(255,255,255,0.4)" }}>University</p>
            </div>
          </div>
        </div>

        <h1 style={{ fontSize:24, fontWeight:600, color:"#fff", marginBottom:4 }}>Create Account</h1>
        <p style={{ fontSize:13, color:"rgba(255,255,255,0.45)", marginBottom:"1.5rem" }}>
          Register for the Thesis Management Portal
        </p>

        {/* Role toggle */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:"1.5rem" }}>
          {(["student","supervisor"] as Role[]).map(r => (
            <button key={r} onClick={() => { setRole(r); setError(""); }} style={{
              padding:"10px 0", textAlign:"center", fontSize:13, fontWeight:500,
              borderRadius:12, cursor:"pointer", fontFamily:"'Outfit',sans-serif",
              border:   role === r ? "1px solid rgba(53,138,221,0.6)" : "1px solid rgba(255,255,255,0.1)",
              background: role === r ? "rgba(24,95,165,0.4)" : "rgba(255,255,255,0.05)",
              color:    role === r ? "#fff" : "rgba(255,255,255,0.45)",
              boxShadow: role === r ? "0 0 16px rgba(24,95,165,0.3)" : "none",
              transition:"all 0.2s", textTransform:"capitalize",
            }}>
              {r === "student" ? "👤 Student" : "👨‍🏫 Supervisor"}
            </button>
          ))}
        </div>

        {/* Shared fields */}
        <div style={{ display:"flex", flexDirection:"column", gap:"1rem" }}>
          <div>
            <label style={labelStyle}>Full Name</label>
            <input value={name} onChange={e => setName(e.target.value)}
              placeholder="e.g. Rafiq Ahmed" style={inputStyle} />
          </div>
          <div>
            <label style={labelStyle}>Email Address</label>
            <input type="email" value={email} onChange={e => setEmail(e.target.value)}
              placeholder="e.g. rafiq@diu.edu.bd" style={inputStyle} />
          </div>

          {/* Student-only fields */}
          {role === "student" && (
            <>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                <div>
                  <label style={labelStyle}>Student ID</label>
                  <input value={studentId} onChange={e => setStudentId(e.target.value)}
                    placeholder="221-15-5678" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Batch</label>
                  <input value={batch} onChange={e => setBatch(e.target.value)}
                    placeholder="e.g. 56" style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Department</label>
                <select value={dept} onChange={e => setDept(e.target.value)} style={{
                  ...inputStyle, cursor:"pointer",
                  backgroundImage:"none",
                }}>
                  {departments.map(d => <option key={d} value={d} style={{ background:"#04152e" }}>{d}</option>)}
                </select>
              </div>
            </>
          )}

          {/* Supervisor-only fields */}
          {role === "supervisor" && (
            <>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
                <div>
                  <label style={labelStyle}>Supervisor ID</label>
                  <input value={supId} onChange={e => setSupId(e.target.value)}
                    placeholder="SUP-001" style={inputStyle} />
                </div>
                <div>
                  <label style={labelStyle}>Max Slots</label>
                  <input type="number" value={totalSlots} onChange={e => setTotalSlots(e.target.value)}
                    placeholder="5" min="1" max="10" style={inputStyle} />
                </div>
              </div>
              <div>
                <label style={labelStyle}>Designation</label>
                <input value={designation} onChange={e => setDesignation(e.target.value)}
                  placeholder="e.g. Associate Professor" style={inputStyle} />
              </div>
              <div>
                <label style={labelStyle}>Department</label>
                <select value={supDept} onChange={e => setSupDept(e.target.value)} style={{
                  ...inputStyle, cursor:"pointer",
                }}>
                  {departments.map(d => <option key={d} value={d} style={{ background:"#04152e" }}>{d}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Research Areas <span style={{ color:"rgba(255,255,255,0.25)", textTransform:"none", letterSpacing:0 }}>(comma-separated)</span></label>
                <input value={research} onChange={e => setResearch(e.target.value)}
                  placeholder="e.g. Machine Learning, IoT, Blockchain" style={inputStyle} />
              </div>
            </>
          )}

          {/* Password */}
          <div>
            <label style={labelStyle}>Password</label>
            <div style={{ position:"relative" }}>
              <input type={showPass ? "text" : "password"}
                value={password} onChange={e => setPassword(e.target.value)}
                placeholder="Min 6 characters" style={{ ...inputStyle, paddingRight:42 }} />
              <span onClick={() => setShowPass(v => !v)} style={{
                position:"absolute", right:13, top:"50%", transform:"translateY(-50%)",
                color:"rgba(255,255,255,0.35)", cursor:"pointer", fontSize:14, userSelect:"none",
              }}>{showPass ? "🙈" : "👁️"}</span>
            </div>
          </div>
        </div>

        {/* Error / Success */}
        {error && (
          <div style={{
            background:"rgba(226,75,74,0.15)", border:"1px solid rgba(226,75,74,0.3)",
            borderRadius:10, padding:"9px 13px", marginTop:"1rem",
            fontSize:12, color:"#f87171",
          }}>⚠️ {error}</div>
        )}
        {success && (
          <div style={{
            background:"rgba(39,80,10,0.3)", border:"1px solid rgba(96,180,80,0.3)",
            borderRadius:10, padding:"9px 13px", marginTop:"1rem",
            fontSize:12, color:"#a3e08a",
          }}>✅ {success}</div>
        )}

        {/* Submit */}
        <button onClick={handleRegister} disabled={loading} style={{
          width:"100%", padding:"13px", marginTop:"1.2rem",
          background: loading ? "rgba(24,95,165,0.4)" : "linear-gradient(135deg,#185FA5,#0f6e56)",
          color:"#fff", fontSize:14, fontWeight:600,
          fontFamily:"'Outfit',sans-serif", border:"none", borderRadius:14,
          cursor: loading ? "not-allowed" : "pointer",
          display:"flex", alignItems:"center", justifyContent:"center", gap:8,
          transition:"opacity 0.2s",
        }}>
          {loading ? (
            <>
              <span style={{
                width:14, height:14, border:"2px solid rgba(255,255,255,0.3)",
                borderTopColor:"#fff", borderRadius:"50%",
                display:"inline-block", animation:"spin 0.7s linear infinite",
              }} />
              Creating account...
            </>
          ) : `Register as ${role === "student" ? "Student" : "Supervisor"} →`}
        </button>

        <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>

        {/* Back to login */}
        <p style={{ textAlign:"center", marginTop:"1.2rem", fontSize:12, color:"rgba(255,255,255,0.35)" }}>
          Already have an account?{" "}
          <span onClick={() => router.push("/")} style={{ color:"rgba(100,170,255,0.8)", cursor:"pointer" }}>
            Sign in
          </span>
        </p>
      </div>
    </main>
  );
}