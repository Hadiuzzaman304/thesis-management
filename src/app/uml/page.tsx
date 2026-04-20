"use client";
import { useState } from "react";

const TAB = ["Class Diagram", "DB Schema", "Page Flow", "User Flows"] as const;
type Tab = typeof TAB[number];

const NAVY = "#04152e";
const font = "'Outfit', sans-serif";

/* ────────────────────────────────────────────────────────── */
/*  Shared helpers                                            */
/* ────────────────────────────────────────────────────────── */
function SectionTitle({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 11, fontWeight: 700, color: "#64aaff", textTransform: "uppercase",
      letterSpacing: "0.12em", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
      <div style={{ flex: 1, height: 1, background: "rgba(100,170,255,0.2)" }} />
      {children}
      <div style={{ flex: 1, height: 1, background: "rgba(100,170,255,0.2)" }} />
    </div>
  );
}

/* ── UML Class box ── */
function ClassBox({
  x, y, w = 210, title, stereotype, titleColor = "#fff",
  attrs, methods, gradient,
}: {
  x: number; y: number; w?: number; title: string; stereotype?: string;
  titleColor?: string; attrs: string[]; methods?: string[]; gradient: string;
}) {
  const ROW = 18;
  const hdr = stereotype ? 52 : 36;
  const h   = hdr + attrs.length * ROW + (methods?.length ? 4 + methods.length * ROW : 0) + 8;
  return (
    <g>
      <defs>
        <linearGradient id={`g-${title.replace(/\s/g,"")}`} x1="0" y1="0" x2="1" y2="1">
          {gradient.split(",").map((c, i, a) => (
            <stop key={i} offset={`${(i/(a.length-1))*100}%`} stopColor={c.trim()} />
          ))}
        </linearGradient>
      </defs>
      {/* Shadow */}
      <rect x={x+4} y={y+4} width={w} height={h} rx={10} fill="rgba(0,0,0,0.35)" />
      {/* Body */}
      <rect x={x} y={y} width={w} height={h} rx={10}
        fill="rgba(255,255,255,0.055)" stroke="rgba(255,255,255,0.12)" strokeWidth={1} />
      {/* Header */}
      <rect x={x} y={y} width={w} height={hdr} rx={10}
        fill={`url(#g-${title.replace(/\s/g,"")})`} opacity={0.9} />
      <rect x={x} y={y+hdr-10} width={w} height={10}
        fill={`url(#g-${title.replace(/\s/g,"")})`} opacity={0.9} />
      {stereotype && (
        <text x={x+w/2} y={y+16} textAnchor="middle" fontSize={9}
          fill="rgba(255,255,255,0.55)" fontStyle="italic" fontFamily={font}>
          «{stereotype}»
        </text>
      )}
      <text x={x+w/2} y={y+(stereotype?30:22)} textAnchor="middle"
        fontSize={12} fontWeight={700} fill={titleColor} fontFamily={font}>{title}</text>
      {/* Divider */}
      <line x1={x} y1={y+hdr} x2={x+w} y2={y+hdr} stroke="rgba(255,255,255,0.1)" strokeWidth={1} />
      {/* Attrs */}
      {attrs.map((a, i) => {
        const isKey  = a.startsWith("🔑");
        const isFk   = a.startsWith("🔗");
        const clean  = a.replace(/^[🔑🔗]\s*/,"");
        return (
          <text key={i} x={x+10} y={y+hdr+14+i*ROW} fontSize={10} fill={
            isKey ? "#fbbf24" : isFk ? "#a78bfa" : "rgba(255,255,255,0.65)"
          } fontFamily={font}>{a.startsWith("🔑")||a.startsWith("🔗") ? `${a[0]} ${clean}` : `  ${a}`}</text>
        );
      })}
      {/* Method divider */}
      {methods && methods.length > 0 && (
        <>
          <line x1={x} y1={y+hdr+4+attrs.length*ROW} x2={x+w} y2={y+hdr+4+attrs.length*ROW}
            stroke="rgba(255,255,255,0.08)" strokeWidth={1} strokeDasharray="4,3" />
          {methods.map((m, i) => (
            <text key={i} x={x+10} y={y+hdr+18+attrs.length*ROW+i*ROW}
              fontSize={10} fill="#5dca6a" fontFamily={font} fontStyle="italic">+ {m}</text>
          ))}
        </>
      )}
    </g>
  );
}

/* ── Arrow ── */
function Arrow({ x1,y1,x2,y2,label,type="assoc",color="rgba(255,255,255,0.25)" }:{
  x1:number;y1:number;x2:number;y2:number;label?:string;type?:string;color?:string}) {
  const mx = (x1+x2)/2, my = (y1+y2)/2;
  const dash = type==="depend" ? "6,4" : undefined;
  return (
    <g>
      <defs>
        <marker id={`arr-${x1}-${y2}`} markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
          <path d="M0,0 L6,3 L0,6" fill="none" stroke={color} strokeWidth="1.2"/>
        </marker>
        <marker id={`inherit-${x1}-${y2}`} markerWidth="10" markerHeight="10" refX="5" refY="5" orient="auto">
          <polygon points="0,0 10,5 0,10" fill="none" stroke={color} strokeWidth="1.2"/>
        </marker>
        <marker id={`comp-${x1}-${y2}`} markerWidth="10" markerHeight="8" refX="5" refY="4" orient="auto">
          <polygon points="0,4 5,0 10,4 5,8" fill={color} stroke={color} strokeWidth="0.5"/>
        </marker>
      </defs>
      <path d={`M${x1},${y1} Q${mx},${my} ${x2},${y2}`} fill="none" stroke={color}
        strokeWidth={1.5} strokeDasharray={dash}
        markerEnd={type==="inherit"?`url(#inherit-${x1}-${y2})`:type==="comp"?`url(#comp-${x1}-${y2})`:`url(#arr-${x1}-${y2})`} />
      {label && (
        <text x={mx} y={my-6} textAnchor="middle" fontSize={9} fill={color} fontFamily={font}>{label}</text>
      )}
    </g>
  );
}

/* ────────────────────────────────────────────────────────── */
/*  TAB 1 — Class Diagram                                     */
/* ────────────────────────────────────────────────────────── */
function ClassDiagram() {
  return (
    <div style={{ overflowX: "auto", overflowY: "auto" }}>
      <svg viewBox="0 0 1180 820" width="1180" height="820" style={{ display: "block", minWidth: 900 }}>
        {/* Grid background */}
        <defs>
          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M30,0 L0,0 0,30" fill="none" stroke="rgba(100,170,255,0.04)" strokeWidth="0.5"/>
          </pattern>
        </defs>
        <rect width="1180" height="820" fill={NAVY}/>
        <rect width="1180" height="820" fill="url(#grid)"/>

        {/* Title */}
        <text x={590} y={32} textAnchor="middle" fontSize={15} fontWeight={700} fill="#fff" fontFamily={font}>
          Thesis Management System — Class Diagram
        </text>
        <text x={590} y={48} textAnchor="middle" fontSize={10} fill="rgba(255,255,255,0.3)" fontFamily={font}>
          DIU Final Year Project Portal
        </text>

        {/* ── User (abstract base) ── */}
        <ClassBox x={485} y={65} w={210} title="User" stereotype="abstract"
          titleColor="#fff"
          gradient="#185FA5,#0f6e56"
          attrs={[
            "🔑 uid : string",
            "  name : string",
            "  email : string",
            "  role : Role",
            "  status : string",
            "  createdAt : number",
          ]}
          methods={["signIn()", "signOut()"]}
        />

        {/* ── Student ── */}
        <ClassBox x={110} y={310} w={230} title="Student"
          gradient="#185FA5,#2a1a6e"
          attrs={[
            "🔑 uid : string",
            "  studentId : string",
            "  dept : string",
            "  batch : string",
            "🔗 supervisorId : string | null",
            "  supervisorName : string | null",
            "  status : 'pending'|'matched'",
          ]}
          methods={["sendRequest(supervisorId)", "updateProfile()"]}
        />

        {/* ── Supervisor ── */}
        <ClassBox x={840} y={310} w={230} title="Supervisor"
          gradient="#0f6e56,#3B6D11"
          attrs={[
            "🔑 uid : string",
            "  supId : string",
            "  designation : string",
            "  dept : string",
            "  research : string[]",
            "  totalSlots : number",
            "  filledSlots : number",
          ]}
          methods={["acceptStudent(uid)", "rejectStudent(uid)", "postIdea()"]}
        />

        {/* ── Idea ── */}
        <ClassBox x={840} y={580} w={230} title="Idea"
          gradient="#ba7517,#a32d2d"
          attrs={[
            "🔑 id : string",
            "  title : string",
            "  desc : string",
            "  cat : string",
            "  diff : 'Easy'|'Medium'|'Hard'",
            "🔗 postedBy : string (uid)",
            "  postedByName : string",
            "  supervisor : string",
            "  status : 'Active'|'Draft'",
            "  isStatic : boolean",
          ]}
        />

        {/* ── DefenseRegistration ── */}
        <ClassBox x={110} y={580} w={230} title="DefenseRegistration"
          gradient="#2a1a6e,#a32d2d"
          attrs={[
            "🔑 id : string",
            "🔗 uid : string (Student)",
            "  studentName : string",
            "  studentId : string",
            "  dept : string",
            "  title : string",
            "🔗 supervisorName : string",
            "  date : string",
            "  status : 'Pending'|'Approved'|'Rejected'",
          ]}
        />

        {/* ── Notification ── */}
        <ClassBox x={455} y={580} w={210} title="Notification"
          gradient="#4a1a6e,#185FA5"
          attrs={[
            "🔑 id : string",
            "  color : string",
            "  text : string",
            "  time : string",
            "  read : boolean",
            "  createdAt : number",
          ]}
        />

        {/* ── Feedback / Settings ── */}
        <ClassBox x={455} y={390} w={210} title="Settings" stereotype="singleton"
          gradient="#0f6e56,#185FA5"
          attrs={[
            "  portalName : string",
            "  maxSlots : number",
            "  deadlineDate : string",
            "  allowRegistration : boolean",
          ]}
          methods={["update(settings)"]}
        />

        {/* ── Inheritance arrows: User → Student, Supervisor ── */}
        <Arrow x1={530} y1={242} x2={270} y2={310} type="inherit" color="rgba(100,170,255,0.55)" label="extends"/>
        <Arrow x1={650} y1={242} x2={930} y2={310} type="inherit" color="rgba(100,170,255,0.55)" label="extends"/>

        {/* Student → DefenseRegistration */}
        <Arrow x1={225} y1={490} x2={225} y2={580} type="comp" color="rgba(163,45,45,0.7)" label="1 submits *"/>

        {/* Supervisor → Idea */}
        <Arrow x1={955} y1={490} x2={955} y2={580} type="comp" color="rgba(186,117,23,0.7)" label="1 posts *"/>

        {/* Student → Supervisor (request) */}
        <Arrow x1={340} y1={390} x2={840} y2={400} type="assoc" color="rgba(93,202,106,0.5)" label="requests →"/>

        {/* System → Notification */}
        <Arrow x1={560} y1={490} x2={560} y2={580} type="depend" color="rgba(164,120,255,0.5)" label="«creates»"/>

        {/* Legend */}
        <rect x={20} y={740} width={360} height={68} rx={8}
          fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.08)" strokeWidth={1}/>
        <text x={30} y={758} fontSize={9} fill="rgba(255,255,255,0.4)" fontFamily={font} fontWeight={700}>LEGEND</text>
        {[
          ["──▷", "rgba(100,170,255,0.55)", "Inheritance (extends)"],
          ["───▷","rgba(93,202,106,0.5)","Association (request)"],
          ["──◆▷","rgba(163,45,45,0.7)","Composition"],
          ["- -▷","rgba(164,120,255,0.5)","Dependency («creates»)"],
        ].map(([sym,col,lbl],i) => (
          <g key={i}>
            <text x={30} y={774+i*14} fontSize={9} fill={col as string} fontFamily={font}>{sym}</text>
            <text x={75} y={774+i*14} fontSize={9} fill="rgba(255,255,255,0.45)" fontFamily={font}>{lbl}</text>
          </g>
        ))}

        {/* Key legend */}
        <rect x={400} y={740} width={200} height={68} rx={8}
          fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.08)" strokeWidth={1}/>
        <text x={410} y={758} fontSize={9} fill="rgba(255,255,255,0.4)" fontFamily={font} fontWeight={700}>ATTRIBUTE KEYS</text>
        <text x={410} y={772} fontSize={10} fill="#fbbf24" fontFamily={font}>🔑  Primary Key</text>
        <text x={410} y={787} fontSize={10} fill="#a78bfa" fontFamily={font}>🔗  Foreign Key / Reference</text>
        <text x={410} y={802} fontSize={10} fill="#5dca6a" fontFamily={font}>+   Public Method</text>
      </svg>
    </div>
  );
}

/* ────────────────────────────────────────────────────────── */
/*  TAB 2 — DB Schema                                         */
/* ────────────────────────────────────────────────────────── */
function DbSchema() {
  const collections = [
    {
      path: "users/{uid}",
      color: "#185FA5",
      icon: "👤",
      fields: [
        { k: "uid",            t: "string",           note: "Firebase Auth UID" },
        { k: "role",           t: "'student'|'supervisor'|'admin'", note: "Access control" },
        { k: "name",           t: "string",           note: "" },
        { k: "email",          t: "string",           note: "" },
        { k: "status",         t: "string",           note: "'pending'|'matched'|'active'" },
        { k: "supervisorId",   t: "string | null",    note: "Student only" },
        { k: "supervisorName", t: "string | null",    note: "Student only" },
        { k: "totalSlots",     t: "number",           note: "Supervisor only" },
        { k: "filledSlots",    t: "number",           note: "Supervisor only" },
        { k: "createdAt",      t: "number",           note: "Unix timestamp" },
      ],
    },
    {
      path: "students/{uid}",
      color: "#2a1a6e",
      icon: "🎓",
      fields: [
        { k: "uid",            t: "string",        note: "Mirrors users/{uid}" },
        { k: "name",           t: "string",        note: "" },
        { k: "email",          t: "string",        note: "" },
        { k: "studentId",      t: "string",        note: "e.g. 221-15-7845" },
        { k: "dept",           t: "string",        note: "CSE / SWE / IT / EEE" },
        { k: "batch",          t: "string",        note: "" },
        { k: "supervisorId",   t: "string | null", note: "Set on request" },
        { k: "supervisorName", t: "string | null", note: "Denormalized" },
        { k: "status",         t: "string",        note: "'pending'|'matched'" },
      ],
    },
    {
      path: "supervisors/{uid}",
      color: "#0f6e56",
      icon: "👨‍🏫",
      fields: [
        { k: "uid",         t: "string",   note: "Mirrors users/{uid}" },
        { k: "name",        t: "string",   note: "" },
        { k: "email",       t: "string",   note: "" },
        { k: "supId",       t: "string",   note: "Employee ID" },
        { k: "designation", t: "string",   note: "e.g. Assistant Prof." },
        { k: "dept",        t: "string",   note: "" },
        { k: "research",    t: "string[]", note: "Research area tags" },
        { k: "totalSlots",  t: "number",   note: "Max students" },
        { k: "filledSlots", t: "number",   note: "Accepted students" },
        { k: "status",      t: "string",   note: "'active'" },
      ],
    },
    {
      path: "ideas/{pushId}",
      color: "#ba7517",
      icon: "💡",
      fields: [
        { k: "title",       t: "string",  note: "" },
        { k: "desc",        t: "string",  note: "Full description" },
        { k: "cat",         t: "string",  note: "AI / Web / Mobile…" },
        { k: "diff",        t: "string",  note: "'Easy'|'Medium'|'Hard'" },
        { k: "supervisor",  t: "string",  note: "Supervisor name" },
        { k: "postedBy",    t: "string",  note: "Supervisor uid" },
        { k: "postedByName",t: "string",  note: "Denormalized" },
        { k: "status",      t: "string",  note: "'Active'|'Draft'" },
        { k: "isStatic",    t: "boolean", note: "Seed idea flag" },
        { k: "createdAt",   t: "number",  note: "" },
      ],
    },
    {
      path: "titleDefense/{pushId}",
      color: "#a32d2d",
      icon: "📋",
      fields: [
        { k: "uid",            t: "string", note: "Student uid" },
        { k: "studentName",    t: "string", note: "" },
        { k: "studentId",      t: "string", note: "" },
        { k: "dept",           t: "string", note: "" },
        { k: "batch",          t: "string", note: "" },
        { k: "title",          t: "string", note: "Thesis title" },
        { k: "supervisorName", t: "string", note: "Denormalized" },
        { k: "date",           t: "string", note: "Preferred date" },
        { k: "status",         t: "string", note: "'Pending'|'Approved'|'Rejected'" },
        { k: "createdAt",      t: "number", note: "" },
      ],
    },
    {
      path: "notifications/{pushId}",
      color: "#4a1a6e",
      icon: "🔔",
      fields: [
        { k: "color",     t: "string",  note: "Hex accent colour" },
        { k: "text",      t: "string",  note: "Message body" },
        { k: "time",      t: "string",  note: "'Just now' etc." },
        { k: "read",      t: "boolean", note: "" },
        { k: "createdAt", t: "number",  note: "For sorting" },
      ],
    },
    {
      path: "settings",
      color: "#3B6D11",
      icon: "⚙️",
      fields: [
        { k: "portalName",         t: "string",  note: "" },
        { k: "maxSlots",           t: "number",  note: "Default per supervisor" },
        { k: "deadlineDate",       t: "string",  note: "" },
        { k: "allowRegistration",  t: "boolean", note: "" },
      ],
    },
  ];

  return (
    <div style={{ padding: "4px 0 20px" }}>
      <SectionTitle>Firebase Realtime Database Schema</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 14 }}>
        {collections.map(col => (
          <div key={col.path} style={{
            background: "rgba(255,255,255,0.04)", border: `1px solid ${col.color}44`,
            borderRadius: 14, overflow: "hidden",
          }}>
            {/* Header */}
            <div style={{
              background: `linear-gradient(135deg,${col.color}55,${col.color}22)`,
              borderBottom: `1px solid ${col.color}44`, padding: "10px 14px",
              display: "flex", alignItems: "center", gap: 8,
            }}>
              <span style={{ fontSize: 16 }}>{col.icon}</span>
              <code style={{ fontSize: 12, color: "#fff", fontWeight: 600, fontFamily: "monospace" }}>
                {col.path}
              </code>
            </div>
            {/* Fields table */}
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11 }}>
              <thead>
                <tr style={{ borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
                  <th style={{ textAlign: "left", padding: "6px 14px", color: "rgba(255,255,255,0.3)", fontWeight: 600, fontFamily: font }}>field</th>
                  <th style={{ textAlign: "left", padding: "6px 8px",  color: "rgba(255,255,255,0.3)", fontWeight: 600, fontFamily: font }}>type</th>
                  <th style={{ textAlign: "left", padding: "6px 8px",  color: "rgba(255,255,255,0.3)", fontWeight: 600, fontFamily: font }}>note</th>
                </tr>
              </thead>
              <tbody>
                {col.fields.map((f, i) => (
                  <tr key={f.k} style={{ borderBottom: i < col.fields.length-1 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                    <td style={{ padding: "5px 14px", color: "#fbbf24", fontFamily: "monospace" }}>{f.k}</td>
                    <td style={{ padding: "5px 8px",  color: `${col.color === "#ba7517" ? "#ffa040" : col.color === "#a32d2d" ? "#f87171" : "#a78bfa"}`, fontFamily: "monospace" }}>{f.t}</td>
                    <td style={{ padding: "5px 8px",  color: "rgba(255,255,255,0.3)", fontFamily: font, fontStyle: f.note ? "italic" : "normal" }}>{f.note || "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────── */
/*  TAB 3 — Page Flow                                         */
/* ────────────────────────────────────────────────────────── */
function PageFlow() {
  const pages = [
    { route: "/",                   label: "Login",                  role: "public",     desc: "Sign in + forgot password + role selector" },
    { route: "/register",           label: "Register",               role: "public",     desc: "Create student or supervisor account" },
    { route: "/uml",                label: "UML Diagrams",           role: "public",     desc: "System architecture & diagrams" },
    { route: "/rules",              label: "Rules & Regulations",    role: "public",     desc: "Portal rules (read-only)" },
    { route: "/dashboard",          label: "Student Dashboard",      role: "student",    desc: "Overview, stats, search, notifications, quick actions" },
    { route: "/supervisors",        label: "Browse Supervisors",     role: "student",    desc: "Firebase-backed list with search, filter, sort" },
    { route: "/supervisor/[id]",    label: "Supervisor Profile",     role: "student",    desc: "Profile view + send supervisor request" },
    { route: "/profile",            label: "My Profile",             role: "student",    desc: "Edit student profile info" },
    { route: "/ideas",              label: "Project Ideas",          role: "student",    desc: "Browse & submit thesis ideas" },
    { route: "/title-defense",      label: "Title Defense",          role: "student",    desc: "Register for title defense exam" },
    { route: "/feedback",           label: "Feedback",               role: "student",    desc: "Submit feedback form" },
    { route: "/supervisor-dashboard", label: "Supervisor Dashboard", role: "supervisor", desc: "Requests, students, ideas, notifications" },
    { route: "/admin",              label: "Admin Panel",            role: "admin",      desc: "Full CRUD: users, ideas, defenses, notifications, settings" },
  ];

  const roleColor: Record<string, string> = {
    public:     "#64aaff",
    student:    "#a3e08a",
    supervisor: "#fbbf24",
    admin:      "#f87171",
  };
  const roleBg: Record<string, string> = {
    public:     "rgba(100,170,255,0.1)",
    student:    "rgba(39,80,10,0.25)",
    supervisor: "rgba(186,117,23,0.2)",
    admin:      "rgba(163,45,45,0.2)",
  };

  const flows = [
    { from: "/", to: "/dashboard",             label: "student login",    color: "#a3e08a" },
    { from: "/", to: "/supervisor-dashboard",  label: "supervisor login",  color: "#fbbf24" },
    { from: "/", to: "/admin",                 label: "admin login",       color: "#f87171" },
    { from: "/", to: "/register",              label: "new user",          color: "#64aaff" },
    { from: "/dashboard", to: "/supervisors",  label: "browse",            color: "#a3e08a" },
    { from: "/supervisors", to: "/supervisor/[id]", label: "click card",   color: "#a3e08a" },
    { from: "/supervisor/[id]", to: "/supervisor-dashboard", label: "request →", color: "#5dca6a" },
  ];

  return (
    <div style={{ padding: "4px 0 20px" }}>
      <SectionTitle>Routes & Access Control</SectionTitle>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        {Object.entries(roleColor).map(([role, color]) => (
          <div key={role} style={{ display: "flex", alignItems: "center", gap: 6, padding: "4px 12px",
            borderRadius: 20, background: roleBg[role], border: `1px solid ${color}44` }}>
            <div style={{ width: 8, height: 8, borderRadius: "50%", background: color }} />
            <span style={{ fontSize: 11, color, fontFamily: font, textTransform: "capitalize" }}>{role}</span>
          </div>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(300px,1fr))", gap: 10, marginBottom: 28 }}>
        {pages.map(p => (
          <div key={p.route} style={{
            background: "rgba(255,255,255,0.04)", border: `1px solid ${roleColor[p.role]}25`,
            borderLeft: `3px solid ${roleColor[p.role]}`, borderRadius: 10,
            padding: "10px 14px",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 8 }}>
              <code style={{ fontSize: 11, color: roleColor[p.role], fontFamily: "monospace" }}>{p.route}</code>
              <span style={{ fontSize: 9, padding: "2px 8px", borderRadius: 20,
                background: roleBg[p.role], color: roleColor[p.role],
                flexShrink: 0, fontFamily: font, textTransform: "capitalize" }}>{p.role}</span>
            </div>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#fff", marginTop: 4, fontFamily: font }}>{p.label}</div>
            <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 3, fontFamily: font }}>{p.desc}</div>
          </div>
        ))}
      </div>

      <SectionTitle>Navigation Flows</SectionTitle>
      <div style={{ overflowX: "auto" }}>
        <svg viewBox="0 0 900 240" width="900" height="240" style={{ display: "block" }}>
          <rect width="900" height="240" fill={NAVY}/>
          <defs>
            <pattern id="grid2" width="20" height="20" patternUnits="userSpaceOnUse">
              <path d="M20,0 L0,0 0,20" fill="none" stroke="rgba(100,170,255,0.04)" strokeWidth="0.5"/>
            </pattern>
          </defs>
          <rect width="900" height="240" fill="url(#grid2)"/>

          {/* Nodes */}
          {[
            { x:40,   y:100, w:70,  label:"/",                  color:"#64aaff" },
            { x:160,  y:40,  w:90,  label:"/dashboard",         color:"#a3e08a" },
            { x:160,  y:110, w:130, label:"/supervisor-dash",    color:"#fbbf24" },
            { x:160,  y:175, w:70,  label:"/admin",              color:"#f87171" },
            { x:310,  y:40,  w:100, label:"/supervisors",        color:"#a3e08a" },
            { x:460,  y:40,  w:120, label:"/supervisor/[id]",    color:"#a3e08a" },
            { x:640,  y:40,  w:120, label:"/supervisor-dash",    color:"#fbbf24" },
            { x:310,  y:110, w:110, label:"/supervisor-dash",    color:"#fbbf24" },
            { x:40,   y:175, w:90,  label:"/register",           color:"#64aaff" },
            { x:160,  y:175, w:70,  label:"/admin",              color:"#f87171" },
          ].filter((_, i, arr) => {
            const seen = new Set<string>();
            return arr.every((a, j) => j >= i || a.label !== arr[i].label || !seen.has(arr[i].label)) && !seen.has(arr[i].x+","+arr[i].y) && seen.add(arr[i].x+","+arr[i].y);
          }).map(n => (
            <g key={`${n.x}-${n.y}`}>
              <rect x={n.x} y={n.y} width={n.w} height={26} rx={6}
                fill={`${n.color}18`} stroke={`${n.color}66`} strokeWidth={1}/>
              <text x={n.x+n.w/2} y={n.y+17} textAnchor="middle" fontSize={9}
                fill={n.color} fontFamily="monospace">{n.label}</text>
            </g>
          ))}

          {/* Flow arrows */}
          {[
            { x1:110, y1:113, x2:160, y2:53,  label:"student",    color:"#a3e08a" },
            { x1:110, y1:113, x2:160, y2:123, label:"supervisor",  color:"#fbbf24" },
            { x1:110, y1:113, x2:160, y2:188, label:"admin",       color:"#f87171" },
            { x1:70,  y1:188, x2:160, y2:188, label:"new user",    color:"#64aaff" },
            { x1:250, y1:53,  x2:310, y2:53,  label:"browse",      color:"#a3e08a" },
            { x1:410, y1:53,  x2:460, y2:53,  label:"select",      color:"#a3e08a" },
            { x1:580, y1:53,  x2:640, y2:53,  label:"request",     color:"#5dca6a" },
          ].map((a,i) => (
            <g key={i}>
              <defs>
                <marker id={`fa${i}`} markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto">
                  <path d="M0,0 L6,3 L0,6" fill="none" stroke={a.color} strokeWidth="1.2"/>
                </marker>
              </defs>
              <line x1={a.x1} y1={a.y1} x2={a.x2} y2={a.y2} stroke={a.color}
                strokeWidth={1.5} markerEnd={`url(#fa${i})`} strokeDasharray="4,3"/>
              <text x={(a.x1+a.x2)/2} y={(a.y1+a.y2)/2-5} textAnchor="middle"
                fontSize={8} fill={a.color} fontFamily={font}>{a.label}</text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────── */
/*  TAB 4 — User Flows                                        */
/* ────────────────────────────────────────────────────────── */
function UserFlows() {
  const flows = [
    {
      title: "🎓 Student Flow",
      color: "#a3e08a",
      accent: "rgba(39,80,10,0.25)",
      steps: [
        { icon: "📝", label: "Register",         desc: "Fill name, email, student ID, dept, batch, set password" },
        { icon: "🔑", label: "Login",             desc: "Select 'Student' role, enter credentials" },
        { icon: "📊", label: "Dashboard",         desc: "View stats, search supervisors & ideas, see notifications" },
        { icon: "👀", label: "Browse Supervisors",desc: "Filter by dept, sort by slots, search by research area" },
        { icon: "👤", label: "View Profile",      desc: "See supervisor details, slots, research areas" },
        { icon: "✉️", label: "Send Request",       desc: "Sets supervisorId → status: 'pending' in DB" },
        { icon: "⏳", label: "Await Approval",    desc: "Dashboard shows 'Pending approval from [name]'" },
        { icon: "✅", label: "Matched",            desc: "Supervisor accepts → status: 'matched', dashboard updates" },
        { icon: "📋", label: "Title Defense",      desc: "Register for title defense with thesis title & preferred date" },
      ],
    },
    {
      title: "👨‍🏫 Supervisor Flow",
      color: "#fbbf24",
      accent: "rgba(186,117,23,0.2)",
      steps: [
        { icon: "📝", label: "Register",           desc: "Fill name, designation, dept, research areas, max slots" },
        { icon: "🔑", label: "Login",               desc: "Select 'Supervisor' role, enter credentials" },
        { icon: "📊", label: "Dashboard",           desc: "View pending requests, accepted students, ideas, notifications" },
        { icon: "📬", label: "Review Requests",     desc: "See students with supervisorId === my uid & status 'pending'" },
        { icon: "✅", label: "Accept Student",      desc: "Sets student status → 'matched', increments filledSlots" },
        { icon: "❌", label: "Reject Student",      desc: "Clears student's supervisorId, resets to pending" },
        { icon: "💡", label: "Post Idea",           desc: "Add project idea (title, desc, category, difficulty)" },
        { icon: "📝", label: "Manage Ideas",        desc: "Toggle Active/Draft status on own ideas" },
      ],
    },
    {
      title: "🛡️ Admin Flow",
      color: "#f87171",
      accent: "rgba(163,45,45,0.2)",
      steps: [
        { icon: "🔑", label: "Login",             desc: "Select 'Admin' role, enter credentials" },
        { icon: "📊", label: "Admin Panel",        desc: "Full dashboard: users, ideas, defenses, notifications, settings" },
        { icon: "👥", label: "Manage Students",    desc: "View all students, delete accounts" },
        { icon: "👨‍🏫", label: "Manage Supervisors", desc: "View all supervisors, delete accounts" },
        { icon: "💡", label: "Manage Ideas",       desc: "CRUD on all ideas, toggle status" },
        { icon: "📋", label: "Manage Defenses",    desc: "Approve / Reject title defense registrations" },
        { icon: "🔔", label: "Notifications",      desc: "Broadcast system notifications, mark read, delete" },
        { icon: "⚙️", label: "Settings",           desc: "Configure portal name, max slots, deadline, allow registration" },
      ],
    },
  ];

  return (
    <div style={{ padding: "4px 0 20px" }}>
      <SectionTitle>System User Flows</SectionTitle>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(320px,1fr))", gap: 16 }}>
        {flows.map(flow => (
          <div key={flow.title} style={{
            background: "rgba(255,255,255,0.03)",
            border: `1px solid ${flow.color}33`, borderRadius: 16, overflow: "hidden",
          }}>
            {/* Header */}
            <div style={{
              background: flow.accent, borderBottom: `1px solid ${flow.color}33`,
              padding: "12px 16px", fontSize: 14, fontWeight: 700, color: flow.color, fontFamily: font,
            }}>{flow.title}</div>
            {/* Steps */}
            <div style={{ padding: "12px 0" }}>
              {flow.steps.map((step, i) => (
                <div key={i} style={{ display: "flex", gap: 12, padding: "8px 16px", alignItems: "flex-start" }}>
                  {/* Step number + connector */}
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "center", flexShrink: 0 }}>
                    <div style={{
                      width: 28, height: 28, borderRadius: "50%",
                      background: `${flow.color}22`, border: `1px solid ${flow.color}55`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      fontSize: 13,
                    }}>{step.icon}</div>
                    {i < flow.steps.length - 1 && (
                      <div style={{ width: 1, flex: 1, minHeight: 8, background: `${flow.color}30`, marginTop: 2 }} />
                    )}
                  </div>
                  <div style={{ paddingBottom: i < flow.steps.length-1 ? 6 : 0 }}>
                    <div style={{ fontSize: 12, fontWeight: 600, color: "#fff", fontFamily: font }}>{step.label}</div>
                    <div style={{ fontSize: 11, color: "rgba(255,255,255,0.4)", marginTop: 2, fontFamily: font, lineHeight: 1.5 }}>{step.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Key interactions table */}
      <div style={{ marginTop: 24 }}>
        <SectionTitle>Key DB Interactions Summary</SectionTitle>
        <div style={{ background: "rgba(255,255,255,0.03)", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 14, overflow: "hidden" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 11, fontFamily: font }}>
            <thead>
              <tr style={{ background: "rgba(255,255,255,0.05)", borderBottom: "1px solid rgba(255,255,255,0.08)" }}>
                {["Action", "Actor", "DB Write", "Path"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "8px 14px", color: "rgba(255,255,255,0.4)", fontWeight: 600 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {[
                ["Register", "Any",       "set()",    "users/{uid} + students/{uid} OR supervisors/{uid}"],
                ["Send Request", "Student", "update()", "students/{uid} · users/{uid} → supervisorId, status:'pending'"],
                ["Accept Student", "Supervisor", "update()", "students/{uid} · users/{uid} → status:'matched'; supervisors/{uid} → filledSlots+1"],
                ["Reject Student", "Supervisor", "update()", "students/{uid} · users/{uid} → supervisorId:null, status:'pending'"],
                ["Post Idea", "Supervisor", "push()+set()", "ideas/{newId}"],
                ["Title Defense", "Student",    "push()+set()", "titleDefense/{newId} + notifications/{newId}"],
                ["Approve Defense", "Admin",    "update()",     "titleDefense/{id} → status:'Approved'"],
                ["Delete User", "Admin",        "remove()",     "students/{uid} OR supervisors/{uid} + users/{uid}"],
                ["Broadcast Notif", "Admin",    "push()+set()", "notifications/{newId}"],
                ["Update Settings", "Admin",    "update()",     "settings/"],
              ].map(([action, actor, op, path], i) => (
                <tr key={i} style={{ borderBottom: i < 9 ? "1px solid rgba(255,255,255,0.04)" : "none" }}>
                  <td style={{ padding: "7px 14px", color: "#fff", fontWeight: 500 }}>{action}</td>
                  <td style={{ padding: "7px 8px",  color: actor==="Student"?"#a3e08a":actor==="Supervisor"?"#fbbf24":actor==="Admin"?"#f87171":"#64aaff" }}>{actor}</td>
                  <td style={{ padding: "7px 8px",  color: "#a78bfa", fontFamily: "monospace" }}>{op}</td>
                  <td style={{ padding: "7px 14px", color: "rgba(255,255,255,0.4)", fontFamily: "monospace", fontSize: 10 }}>{path}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────── */
/*  Root Component                                            */
/* ────────────────────────────────────────────────────────── */
export default function UMLPage() {
  const [active, setActive] = useState<Tab>("Class Diagram");

  return (
    <div style={{ minHeight: "100vh", background: NAVY, fontFamily: font, color: "#fff" }}>
      {/* Grid bg */}
      <div style={{
        position: "fixed", inset: 0, zIndex: 0, pointerEvents: "none",
        backgroundImage: "radial-gradient(ellipse 80% 60% at 60% -10%, rgba(24,95,165,0.18) 0%, transparent 60%), radial-gradient(ellipse 50% 40% at 10% 90%, rgba(13,110,86,0.15) 0%, transparent 55%)",
      }}/>

      {/* Topbar */}
      <div style={{
        position: "sticky", top: 0, zIndex: 50,
        background: "rgba(4,21,46,0.85)", backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(255,255,255,0.07)",
        padding: "0 24px",
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 8,
      }}>
        <div style={{ padding: "14px 0" }}>
          <div style={{ fontSize: 15, fontWeight: 700, color: "#fff" }}>System Architecture</div>
          <div style={{ fontSize: 10, color: "rgba(255,255,255,0.35)" }}>DIU Thesis Management Portal — UML Reference</div>
        </div>
        <div style={{ display: "flex", gap: 4, padding: "10px 0", flexWrap: "wrap" }}>
          {TAB.map(t => (
            <button key={t} onClick={() => setActive(t)} style={{
              padding: "7px 16px", borderRadius: 10, fontSize: 12, fontWeight: 500,
              fontFamily: font, cursor: "pointer", transition: "all 0.15s",
              border: active === t ? "1px solid rgba(53,138,221,0.5)" : "1px solid rgba(255,255,255,0.08)",
              background: active === t ? "rgba(24,95,165,0.4)" : "rgba(255,255,255,0.04)",
              color: active === t ? "#fff" : "rgba(255,255,255,0.45)",
            }}>{t}</button>
          ))}
          <a href="/" style={{ textDecoration: "none" }}>
            <button style={{
              padding: "7px 16px", borderRadius: 10, fontSize: 12, fontWeight: 500,
              fontFamily: font, cursor: "pointer",
              border: "1px solid rgba(255,255,255,0.08)",
              background: "rgba(255,255,255,0.04)",
              color: "rgba(255,255,255,0.45)",
            }}>← Login</button>
          </a>
        </div>
      </div>

      {/* Content */}
      <div style={{ position: "relative", zIndex: 1, padding: "24px 28px", maxWidth: 1300, margin: "0 auto" }}>
        {active === "Class Diagram" && <ClassDiagram />}
        {active === "DB Schema"    && <DbSchema />}
        {active === "Page Flow"    && <PageFlow />}
        {active === "User Flows"   && <UserFlows />}
      </div>
    </div>
  );
}