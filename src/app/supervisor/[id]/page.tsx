"use client";
import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { ref, onValue, get, update, push, set } from "firebase/database";
import { onAuthStateChanged } from "firebase/auth";
import { auth, db } from "@/lib/firebase";

/* ─── Types ─────────────────────────────────────────────── */
interface Supervisor {
  uid: string;
  name: string;
  dept: string;
  designation?: string;
  email?: string;
  research?: string[];
  totalSlots: number;
  filledSlots: number;
  status?: string;
}

interface StudentProfile {
  uid: string;
  name: string;
  dept: string;
  studentId?: string;
  supervisorId?: string | null;
  supervisorName?: string | null;
  status: string;
}

const gradients = [
  "#185FA5,#2a1a6e","#0f6e56,#185FA5","#3B6D11,#0f6e56",
  "#2a1a6e,#a32d2d","#a32d2d,#185FA5","#4a1a6e,#0f6e56",
];
const initials = (n: string) => n.split(" ").map(w=>w[0]).join("").slice(0,2).toUpperCase();
const orbs = [
  { w:380,h:380,bg:"#1a4fa0",top:"-80px",right:"-60px" },
  { w:280,h:280,bg:"#0d6e56",bottom:"-50px",left:"-50px" },
  { w:180,h:180,bg:"#2a1a6e",top:"45%",left:"40%" },
];

/* ─── Component ──────────────────────────────────────────── */
export default function SupervisorProfilePage() {
  const router  = useRouter();
  const params  = useParams();
  const supId   = params?.id as string;

  const [supervisor,    setSupervisor]    = useState<Supervisor | null>(null);
  const [student,       setStudent]       = useState<StudentProfile | null>(null);
  const [loading,       setLoading]       = useState(true);
  const [submitting,    setSubmitting]    = useState(false);
  const [toast,         setToast]         = useState<{msg: string; ok: boolean} | null>(null);

  const showToast = (msg: string, ok = true) => {
    setToast({ msg, ok });
    setTimeout(() => setToast(null), 3500);
  };

  /* ── Load supervisor from Firebase ── */
  useEffect(() => {
    if (!supId) return;
    const unsub = onValue(ref(db, `supervisors/${supId}`), snap => {
      setSupervisor(snap.exists() ? (snap.val() as Supervisor) : null);
      setLoading(false);
    });
    return () => unsub();
  }, [supId]);

  /* ── Load authenticated student profile ── */
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async user => {
      if (!user) return;
      const snap = await get(ref(db, `users/${user.uid}`));
      if (snap.exists() && snap.val().role === "student") {
        setStudent({ uid: user.uid, ...snap.val() });
      }
    });
    return () => unsub();
  }, []);

  /* ── Send selection request to supervisor ── */
  const handleSelect = async () => {
    if (!supervisor || !student) return;

    if (student.supervisorId) {
      showToast("⚠️ You have already requested a supervisor.", false);
      return;
    }
    if (student.status === "matched") {
      showToast("⚠️ You are already matched with a supervisor.", false);
      return;
    }
    if (supervisor.filledSlots >= supervisor.totalSlots) {
      showToast("⚠️ This supervisor has no open slots.", false);
      return;
    }

    setSubmitting(true);
    try {
      // Write supervisorId to both students/ and users/ paths — this is the core request
      await update(ref(db, `students/${student.uid}`), {
        supervisorId:   supervisor.uid,
        supervisorName: supervisor.name,
        status:         "pending",
      });
      await update(ref(db, `users/${student.uid}`), {
        supervisorId:   supervisor.uid,
        supervisorName: supervisor.name,
        status:         "pending",
      });

      // Update local state so UI reflects immediately
      setStudent(prev => prev ? { ...prev, supervisorId: supervisor.uid, supervisorName: supervisor.name, status: "pending" } : prev);
      showToast(`✓ Request sent to ${supervisor.name}! Await their response.`);

      // Attempt to push a notification — silently ignore if rules don't permit
      try {
        const nRef = push(ref(db, "notifications"));
        await set(nRef, {
          color:     "#64aaff",
          text:      `${student.name} sent a supervisor request to ${supervisor.name}`,
          time:      "Just now",
          read:      false,
          createdAt: Date.now(),
        });
      } catch (_notifErr) {
        // Notification write not permitted by Firebase rules — request still succeeded
      }
    } catch (e) {
      showToast("⚠️ Failed to send request. Please try again.", false);
    }
    setSubmitting(false);
  };

  /* ── Derived ── */
  const full        = supervisor ? supervisor.filledSlots >= supervisor.totalSlots : false;
  const pct         = supervisor?.totalSlots ? (supervisor.filledSlots / supervisor.totalSlots) * 100 : 0;
  const alreadySent = student?.supervisorId === supId;
  const hasOther    = !!(student?.supervisorId && student.supervisorId !== supId);
  const isMatched   = student?.status === "matched";

  /* ── Loading ── */
  if (loading) return (
    <div style={{minHeight:"100vh",background:"#04152e",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Outfit',sans-serif"}}>
      <div style={{textAlign:"center"}}>
        <div style={{width:36,height:36,border:"3px solid rgba(255,255,255,0.1)",borderTopColor:"#64aaff",borderRadius:"50%",animation:"spin 0.8s linear infinite",margin:"0 auto 16px"}}/>
        <div style={{fontSize:13,color:"rgba(255,255,255,0.4)"}}>Loading profile...</div>
      </div>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );

  if (!supervisor) return (
    <div style={{minHeight:"100vh",background:"#04152e",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"'Outfit',sans-serif"}}>
      <div style={{textAlign:"center",padding:"2rem"}}>
        <div style={{fontSize:32,marginBottom:12}}>😕</div>
        <div style={{fontSize:14,color:"rgba(255,255,255,0.5)",marginBottom:20}}>Supervisor not found.</div>
        <button onClick={()=>router.back()} style={{padding:"8px 20px",borderRadius:10,background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.15)",color:"#fff",fontSize:13,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>← Go Back</button>
      </div>
    </div>
  );

  return (
    <div style={{minHeight:"100vh",background:"#04152e",fontFamily:"'Outfit',sans-serif",position:"relative",overflow:"hidden"}}>
      {orbs.map((o,i)=>(
        <div key={i} style={{position:"absolute",width:o.w,height:o.h,borderRadius:"50%",background:o.bg,top:o.top,left:(o as any).left,right:(o as any).right,bottom:(o as any).bottom,filter:"blur(90px)",opacity:0.4,pointerEvents:"none"}}/>
      ))}

      {/* Toast */}
      {toast && (
        <div style={{position:"fixed",top:20,left:"50%",transform:"translateX(-50%)",zIndex:999,background:toast.ok?"rgba(13,110,86,0.95)":"rgba(163,45,45,0.95)",border:`1px solid ${toast.ok?"rgba(93,202,106,0.4)":"rgba(248,113,113,0.4)"}`,borderRadius:12,padding:"12px 20px",fontSize:13,color:"#fff",fontFamily:"'Outfit',sans-serif",backdropFilter:"blur(12px)",boxShadow:"0 8px 32px rgba(0,0,0,0.4)"}}>
          {toast.msg}
        </div>
      )}

      {/* Topbar */}
      <div style={{position:"relative",zIndex:10,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"13px 24px",borderBottom:"1px solid rgba(255,255,255,0.08)",background:"rgba(4,21,46,0.6)",backdropFilter:"blur(20px)"}}>
        <button onClick={()=>router.back()} style={{display:"flex",alignItems:"center",gap:6,fontSize:12,color:"rgba(255,255,255,0.5)",cursor:"pointer",background:"rgba(255,255,255,0.07)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:8,padding:"5px 10px",fontFamily:"'Outfit',sans-serif"}}>← Back</button>
        <div style={{fontSize:14,fontWeight:600,color:"#fff"}}>Supervisor Profile</div>
        <div style={{fontSize:11,color:"rgba(255,255,255,0.35)"}}>{supervisor.dept}</div>
      </div>

      <div style={{position:"relative",zIndex:10,padding:24,maxWidth:680,margin:"0 auto"}}>

        {/* Profile card */}
        <div style={{background:"rgba(255,255,255,0.06)",border:"1px solid rgba(255,255,255,0.1)",borderRadius:20,padding:24,marginBottom:16}}>
          {/* Header */}
          <div style={{display:"flex",alignItems:"center",gap:18,marginBottom:20}}>
            <div style={{width:72,height:72,borderRadius:18,flexShrink:0,background:`linear-gradient(135deg,${gradients[0]})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,fontWeight:700,color:"#fff"}}>
              {initials(supervisor.name)}
            </div>
            <div style={{flex:1}}>
              <div style={{fontSize:20,fontWeight:700,color:"#fff",marginBottom:4}}>{supervisor.name}</div>
              {supervisor.designation && <div style={{fontSize:12,color:"rgba(255,255,255,0.5)",marginBottom:2}}>{supervisor.designation}</div>}
              <div style={{fontSize:12,color:"rgba(255,255,255,0.35)"}}>{supervisor.dept}</div>
              {supervisor.email && <div style={{fontSize:11,color:"rgba(100,170,255,0.7)",marginTop:4}}>✉ {supervisor.email}</div>}
            </div>
            {full && <div style={{padding:"4px 12px",borderRadius:20,background:"rgba(226,75,74,0.2)",border:"1px solid rgba(248,113,113,0.3)",color:"#f87171",fontSize:11,fontWeight:600}}>FULL</div>}
          </div>

          {/* Research areas */}
          {(supervisor.research ?? []).length > 0 && (
            <div style={{marginBottom:20}}>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.3)",marginBottom:8,textTransform:"uppercase",letterSpacing:"0.05em"}}>Research Areas</div>
              <div>
                {(supervisor.research ?? []).map(t => (
                  <span key={t} style={{display:"inline-block",fontSize:11,padding:"4px 12px",borderRadius:20,marginRight:6,marginBottom:6,background:"rgba(24,95,165,0.25)",border:"1px solid rgba(24,95,165,0.3)",color:"#64aaff"}}>{t}</span>
                ))}
              </div>
            </div>
          )}

          {/* Slot availability */}
          <div style={{background:"rgba(255,255,255,0.04)",border:"1px solid rgba(255,255,255,0.06)",borderRadius:14,padding:"14px 18px",marginBottom:20}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:10}}>
              <div style={{fontSize:12,color:"rgba(255,255,255,0.5)"}}>Slot Availability</div>
              <div style={{fontSize:13,fontWeight:600,color:full?"#f87171":"#a3e08a"}}>
                {full ? "No slots available" : `${supervisor.totalSlots - supervisor.filledSlots} slot${supervisor.totalSlots - supervisor.filledSlots !== 1 ? "s" : ""} open`}
              </div>
            </div>
            <div style={{height:6,borderRadius:3,background:"rgba(255,255,255,0.1)",overflow:"hidden"}}>
              <div style={{height:"100%",borderRadius:3,width:`${pct}%`,background:pct>60?"linear-gradient(90deg,#ba7517,#e24b4a)":"linear-gradient(90deg,#185FA5,#5dca6a)",transition:"width 0.4s"}}/>
            </div>
            <div style={{fontSize:10,color:"rgba(255,255,255,0.3)",marginTop:6}}>{supervisor.filledSlots} of {supervisor.totalSlots} slots filled</div>
          </div>

          {/* Action area */}
          {!student ? (
            /* Not logged in */
            <div style={{textAlign:"center",padding:"16px 0"}}>
              <div style={{fontSize:12,color:"rgba(255,255,255,0.4)",marginBottom:12}}>Log in as a student to send a request</div>
              <button onClick={()=>router.push("/")} style={{padding:"10px 24px",borderRadius:10,background:"rgba(255,255,255,0.08)",border:"1px solid rgba(255,255,255,0.15)",color:"#fff",fontSize:13,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>Go to Login</button>
            </div>
          ) : isMatched ? (
            /* Already matched */
            <div style={{background:"rgba(93,202,106,0.1)",border:"1px solid rgba(93,202,106,0.25)",borderRadius:12,padding:"14px 18px",textAlign:"center"}}>
              <div style={{fontSize:13,color:"#a3e08a",fontWeight:600}}>✓ You are already matched with a supervisor</div>
              {student.supervisorName && <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:4}}>Supervisor: {student.supervisorName}</div>}
            </div>
          ) : alreadySent ? (
            /* Request already sent to this supervisor */
            <div style={{background:"rgba(24,95,165,0.15)",border:"1px solid rgba(24,95,165,0.3)",borderRadius:12,padding:"14px 18px",textAlign:"center"}}>
              <div style={{fontSize:13,color:"#64aaff",fontWeight:600}}>⏳ Request Pending</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:4}}>Your request to {supervisor.name} is awaiting their response.</div>
            </div>
          ) : hasOther ? (
            /* Request sent to a different supervisor */
            <div style={{background:"rgba(186,117,23,0.15)",border:"1px solid rgba(186,117,23,0.3)",borderRadius:12,padding:"14px 18px",textAlign:"center"}}>
              <div style={{fontSize:13,color:"#fbbf24",fontWeight:600}}>⚠️ Request Already Sent</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:4}}>You have already sent a request to {student.supervisorName}. Wait for their response first.</div>
            </div>
          ) : full ? (
            /* Supervisor is full */
            <div style={{background:"rgba(163,45,45,0.15)",border:"1px solid rgba(163,45,45,0.3)",borderRadius:12,padding:"14px 18px",textAlign:"center"}}>
              <div style={{fontSize:13,color:"#f87171",fontWeight:600}}>No slots available</div>
              <div style={{fontSize:11,color:"rgba(255,255,255,0.4)",marginTop:4}}>This supervisor has no open slots at the moment.</div>
            </div>
          ) : (
            /* Ready to request */
            <button
              onClick={handleSelect}
              disabled={submitting}
              style={{
                width:"100%",padding:"13px 0",borderRadius:12,
                background:submitting?"rgba(24,95,165,0.4)":"linear-gradient(135deg,#185FA5,#0f6e56)",
                border:"none",color:"#fff",fontSize:14,fontWeight:600,
                fontFamily:"'Outfit',sans-serif",cursor:submitting?"not-allowed":"pointer",
                transition:"opacity 0.2s",opacity:submitting?0.7:1,
              }}
            >
              {submitting ? "Sending Request..." : `✉ Send Request to ${supervisor.name}`}
            </button>
          )}
        </div>

        {/* Back to browse */}
        <div style={{textAlign:"center"}}>
          <button onClick={()=>router.push("/supervisors")} style={{padding:"8px 20px",borderRadius:10,background:"rgba(255,255,255,0.05)",border:"1px solid rgba(255,255,255,0.1)",color:"rgba(255,255,255,0.5)",fontSize:12,cursor:"pointer",fontFamily:"'Outfit',sans-serif"}}>
            ← Browse all supervisors
          </button>
        </div>
      </div>

      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
    </div>
  );
}