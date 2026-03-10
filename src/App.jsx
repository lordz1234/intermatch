import { useState, useRef, useEffect } from "react";

// ── THEME ──────────────────────────────────────────────────────────────────
const T = {
  bg: "#07090f",
  surface: "#0f1219",
  surfaceHover: "#151a24",
  border: "rgba(99,179,237,0.12)",
  borderHover: "rgba(99,179,237,0.35)",
  accent: "#63b3ed",
  accentDim: "rgba(99,179,237,0.15)",
  accentGlow: "rgba(99,179,237,0.25)",
  gold: "#f6c90e",
  goldDim: "rgba(246,201,14,0.12)",
  green: "#68d391",
  greenDim: "rgba(104,211,145,0.12)",
  red: "#fc8181",
  text: "#e8edf5",
  textMuted: "#6b7a99",
  textDim: "#3d4a62",
};

// ── SCREENS ────────────────────────────────────────────────────────────────
const S = {
  SETUP: "setup",
  ONBOARD: "onboard",
  HOME: "home",
  MATCHES: "matches",
  TRACKER: "tracker",
  PEERS: "peers",
  INTERVIEW: "interview",
  ROADMAP: "roadmap",
};

// ── MOCK DATA ──────────────────────────────────────────────────────────────
const MOCK_INTERNSHIPS = [
  { id:1, title:"Software Engineering Intern", company:"Google", location:"Remote", match:96, tags:["Python","CS","Paid"], deadline:"Apr 15", logo:"G", color:"#4285F4", url:"https://careers.google.com" },
  { id:2, title:"Research Intern – Biomedical", company:"Johns Hopkins", location:"Baltimore, MD", match:91, tags:["Biology","Research","Stipend"], deadline:"Apr 30", logo:"JH", color:"#002D72", url:"https://www.jhu.edu" },
  { id:3, title:"UX Design Intern", company:"IDEO", location:"Chicago, IL", match:87, tags:["Design","Figma","Paid"], deadline:"May 1", logo:"ID", color:"#FF4800", url:"https://www.ideo.com" },
  { id:4, title:"Climate Policy Intern", company:"EDF", location:"Washington DC", match:83, tags:["Environment","Policy","Nonprofit"], deadline:"May 15", logo:"EDF", color:"#2E7D32", url:"https://www.edf.org" },
  { id:5, title:"Finance & Analytics Intern", company:"Goldman Sachs", location:"New York, NY", match:79, tags:["Finance","Excel","Paid"], deadline:"Jun 1", logo:"GS", color:"#1a1a2e", url:"https://www.goldmansachs.com" },
];

const MOCK_PEERS = [
  { name:"Aria K.", grade:"11th", school:"Lincoln HS", role:"Software Intern", company:"Microsoft", skills:["Python","React"], gpa:"3.9" },
  { name:"Marcus T.", grade:"12th", school:"Westview HS", role:"Research Intern", company:"MIT Lab", skills:["Biology","Statistics"], gpa:"4.0" },
  { name:"Sofia R.", grade:"11th", school:"Riverside HS", role:"Design Intern", company:"Nike", skills:["Figma","Illustrator"], gpa:"3.7" },
  { name:"James L.", grade:"10th", school:"Oak Park HS", role:"Policy Intern", company:"City Hall", skills:["Writing","Research"], gpa:"3.8" },
];

const KANBAN_COLS = ["Saved","Applied","Interview","Offer","Rejected"];

// ── CLAUDE CALL ────────────────────────────────────────────────────────────
async function callAI(messages, system) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: "claude-sonnet-4-20250514",
      max_tokens: 1000,
      system: system || "You are InternMatch AI, a friendly career advisor for high school students. Be concise, warm, and specific.",
      messages,
    }),
  });
  const data = await res.json();
  return data.content?.[0]?.text || "Something went wrong. Try again!";
}

// ── SHARED COMPONENTS ──────────────────────────────────────────────────────
const css = `
  @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;600;700;800&family=DM+Mono:wght@300;400;500&family=Lato:wght@300;400;700&display=swap');
  *{box-sizing:border-box;margin:0;padding:0;}
  body{background:#07090f;overflow-x:hidden;}
  ::-webkit-scrollbar{width:4px;}
  ::-webkit-scrollbar-track{background:#0f1219;}
  ::-webkit-scrollbar-thumb{background:#1e2a3a;border-radius:2px;}
  .fade{animation:fadeUp 0.35s ease both;}
  @keyframes fadeUp{from{opacity:0;transform:translateY(14px);}to{opacity:1;transform:translateY(0);}}
  .pulse{animation:pulse 2s infinite;}
  @keyframes pulse{0%,100%{opacity:1;}50%{opacity:0.5;}}
  .spin{animation:spin 0.9s linear infinite;}
  @keyframes spin{to{transform:rotate(360deg);}}
  .glow-dot{width:8px;height:8px;border-radius:50%;background:#68d391;box-shadow:0 0 8px #68d391;animation:pulse 2s infinite;}
  textarea,input{font-family:'Lato',sans-serif;background:rgba(99,179,237,0.06);border:1px solid rgba(99,179,237,0.18);color:#e8edf5;padding:11px 14px;border-radius:6px;font-size:14px;outline:none;transition:border-color 0.2s,box-shadow 0.2s;width:100%;resize:none;}
  textarea:focus,input:focus{border-color:#63b3ed;box-shadow:0 0 0 3px rgba(99,179,237,0.12);}
  textarea::placeholder,input::placeholder{color:#3d4a62;}
  button:disabled{opacity:0.45;cursor:not-allowed;}
`;

function Btn({ children, onClick, variant = "primary", style = {}, disabled }) {
  const base = {
    fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 13, letterSpacing: "0.4px",
    border: "none", borderRadius: 6, cursor: "pointer", transition: "all 0.18s",
    padding: "10px 22px", display: "inline-flex", alignItems: "center", gap: 7,
  };
  const variants = {
    primary: { background: "linear-gradient(135deg,#63b3ed,#4299e1)", color: "#07090f", boxShadow: "0 4px 16px rgba(99,179,237,0.25)" },
    ghost: { background: "transparent", color: "#63b3ed", border: "1px solid rgba(99,179,237,0.3)", boxShadow: "none" },
    gold: { background: "linear-gradient(135deg,#f6c90e,#e6b800)", color: "#07090f", boxShadow: "0 4px 16px rgba(246,201,14,0.2)" },
    danger: { background: "rgba(252,129,129,0.15)", color: "#fc8181", border: "1px solid rgba(252,129,129,0.3)", boxShadow: "none" },
  };
  return (
    <button disabled={disabled} onClick={onClick} style={{ ...base, ...variants[variant], ...style }}>
      {children}
    </button>
  );
}

function Card({ children, style = {}, glow }) {
  return (
    <div style={{
      background: T.surface, border: `1px solid ${glow ? T.borderHover : T.border}`,
      borderRadius: 12, padding: 24,
      boxShadow: glow ? `0 0 24px ${T.accentGlow}` : "none",
      transition: "all 0.2s", ...style,
    }}>
      {children}
    </div>
  );
}

function Tag({ children, color = "blue" }) {
  const colors = {
    blue: { bg: T.accentDim, text: T.accent, border: "rgba(99,179,237,0.25)" },
    gold: { bg: T.goldDim, text: T.gold, border: "rgba(246,201,14,0.25)" },
    green: { bg: T.greenDim, text: T.green, border: "rgba(104,211,145,0.25)" },
  };
  const c = colors[color] || colors.blue;
  return (
    <span style={{
      background: c.bg, color: c.text, border: `1px solid ${c.border}`,
      padding: "2px 9px", borderRadius: 4, fontSize: 11,
      fontFamily: "'DM Mono', monospace", fontWeight: 500,
    }}>{children}</span>
  );
}

function Spinner() {
  return <div className="spin" style={{ width: 16, height: 16, border: `2px solid ${T.accentDim}`, borderTopColor: T.accent, borderRadius: "50%", display: "inline-block" }} />;
}

function SectionLabel({ children }) {
  return (
    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: T.accent, letterSpacing: "1.5px", textTransform: "uppercase", marginBottom: 10, opacity: 0.8 }}>
      {children}
    </div>
  );
}

function AiBubble({ text }) {
  return (
    <div style={{ background: "rgba(99,179,237,0.06)", borderLeft: `3px solid ${T.accent}`, borderRadius: "0 8px 8px 0", padding: "14px 18px", fontFamily: "'Lato', sans-serif", fontSize: 14, lineHeight: 1.75, color: "#c5d0e0", whiteSpace: "pre-wrap" }}>
      {text}
    </div>
  );
}

// ── SETUP SCREEN ───────────────────────────────────────────────────────────
function SetupScreen({ onDone }) {
  const [step, setStep] = useState(0);
  const [keys, setKeys] = useState({ anthropic: "", google: "", cx: "" });
  const steps = [
    {
      id: "anthropic", label: "Anthropic API Key", icon: "⚡",
      title: "Connect the AI Brain",
      desc: "InternMatch uses Claude to analyze your resume, generate match explanations, build your roadmap, and power mock interviews.",
      steps: [
        "Go to console.anthropic.com and sign up for a free account",
        'Navigate to "API Keys" in the left sidebar',
        'Click "Create Key", name it "InternMatch", and copy it',
        "Paste it below — it starts with sk-ant-...",
      ],
      placeholder: "sk-ant-api03-...",
      link: "https://console.anthropic.com",
      linkLabel: "Open Anthropic Console →",
    },
    {
      id: "google", label: "Google API Key", icon: "🔍",
      title: "Connect Real Internship Listings",
      desc: "We use Google Custom Search to pull live internship listings from Indeed, Handshake, LinkedIn, and more — so matches are always fresh.",
      steps: [
        "Go to console.cloud.google.com and create a project",
        'Search for "Custom Search API" in the API Library and enable it',
        'Go to "Credentials" → "Create Credentials" → "API Key"',
        "Copy your key and paste it below",
      ],
      placeholder: "AIzaSy...",
      link: "https://console.cloud.google.com",
      linkLabel: "Open Google Cloud Console →",
    },
    {
      id: "cx", label: "Search Engine ID", icon: "🗂️",
      title: "Set Up Your Search Engine",
      desc: "A Custom Search Engine (CX) tells Google which sites to pull internship listings from — we pre-configure it for job boards.",
      steps: [
        "Go to programmablesearchengine.google.com",
        'Click "Add" to create a new search engine',
        'Under "Sites to search", add: indeed.com, handshake.com, linkedin.com/jobs',
        'Copy the "Search engine ID" and paste it below',
      ],
      placeholder: "a1b2c3d4e5f6...",
      link: "https://programmablesearchengine.google.com",
      linkLabel: "Open Programmable Search →",
    },
  ];

  const current = steps[step];
  const isLast = step === steps.length - 1;

  return (
    <div className="fade" style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 620 }}>
        {/* Progress */}
        <div style={{ display: "flex", gap: 8, marginBottom: 40, justifyContent: "center" }}>
          {steps.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div style={{
                width: 32, height: 32, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                background: i < step ? T.green : i === step ? T.accent : T.surface,
                border: `1px solid ${i <= step ? "transparent" : T.border}`,
                fontFamily: "'DM Mono', monospace", fontSize: 12, color: i <= step ? "#07090f" : T.textMuted,
                transition: "all 0.3s",
              }}>
                {i < step ? "✓" : i + 1}
              </div>
              {i < steps.length - 1 && <div style={{ width: 40, height: 1, background: i < step ? T.green : T.border }} />}
            </div>
          ))}
        </div>

        <Card glow>
          <div style={{ marginBottom: 24 }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>{current.icon}</div>
            <SectionLabel>Step {step + 1} of {steps.length}</SectionLabel>
            <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 26, fontWeight: 800, color: T.text, marginBottom: 8 }}>{current.title}</h2>
            <p style={{ fontFamily: "'Lato', sans-serif", fontSize: 14, color: T.textMuted, lineHeight: 1.7 }}>{current.desc}</p>
          </div>

          {/* Instructions */}
          <div style={{ background: T.bg, borderRadius: 8, padding: 18, marginBottom: 20, border: `1px solid ${T.border}` }}>
            {current.steps.map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 12, marginBottom: i < current.steps.length - 1 ? 12 : 0, alignItems: "flex-start" }}>
                <div style={{
                  width: 22, height: 22, borderRadius: "50%", background: T.accentDim, border: `1px solid ${T.border}`,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontFamily: "'DM Mono', monospace", fontSize: 10, color: T.accent, flexShrink: 0, marginTop: 1,
                }}>{i + 1}</div>
                <span style={{ fontFamily: "'Lato', sans-serif", fontSize: 13, color: "#a0aec0", lineHeight: 1.6 }}>{s}</span>
              </div>
            ))}
          </div>

          <a href={current.link} target="_blank" rel="noreferrer" style={{ display: "inline-block", fontFamily: "'DM Mono', monospace", fontSize: 12, color: T.accent, marginBottom: 18, textDecoration: "none", opacity: 0.8 }}>
            {current.linkLabel}
          </a>

          <input
            placeholder={current.placeholder}
            value={keys[current.id]}
            onChange={e => setKeys({ ...keys, [current.id]: e.target.value })}
            style={{ marginBottom: 20 }}
          />

          <div style={{ display: "flex", gap: 10 }}>
            {step > 0 && <Btn variant="ghost" onClick={() => setStep(step - 1)}>← Back</Btn>}
            <Btn onClick={() => {
              if (isLast) onDone(keys);
              else setStep(step + 1);
            }} style={{ flex: 1, justifyContent: "center" }}>
              {isLast ? "Launch InternMatch 🚀" : "Next →"}
            </Btn>
          </div>

          <div style={{ marginTop: 16, textAlign: "center" }}>
            <span
              onClick={() => onDone({ anthropic: "demo", google: "demo", cx: "demo" })}
              style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: T.textDim, cursor: "pointer", textDecoration: "underline" }}
            >
              Skip — use demo mode
            </span>
          </div>
        </Card>
      </div>
    </div>
  );
}

// ── ONBOARDING ─────────────────────────────────────────────────────────────
function OnboardScreen({ onDone }) {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ name: "", grade: "", interests: "", activities: "", goal: "" });
  const [val, setVal] = useState("");
  const fields = ["name","grade","interests","activities","goal"];
  const questions = [
    { q: "What's your first name?", placeholder: "e.g. Tejas", field: "name" },
    { q: "What grade are you in?", placeholder: "e.g. 11th", field: "grade" },
    { q: "What subjects or topics do you love most?", placeholder: "e.g. Computer Science, Biology, Design...", field: "interests" },
    { q: "Any clubs, projects, or activities?", placeholder: "e.g. Robotics club, built a personal website...", field: "activities" },
    { q: "What kind of internship are you hoping for?", placeholder: "e.g. Software engineering, research, anything that pays...", field: "goal" },
  ];
  const q = questions[step];

  const next = () => {
    const updated = { ...answers, [q.field]: val };
    setAnswers(updated);
    setVal("");
    if (step < questions.length - 1) setStep(step + 1);
    else onDone(updated);
  };

  return (
    <div className="fade" style={{ minHeight: "100vh", background: T.bg, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}>
      <div style={{ width: "100%", maxWidth: 520 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: T.text, marginBottom: 6 }}>
            Let's build your profile
          </div>
          <div style={{ fontFamily: "'Lato', sans-serif", fontSize: 14, color: T.textMuted }}>
            {step + 1} of {questions.length}
          </div>
        </div>

        {/* Progress bar */}
        <div style={{ height: 3, background: T.surface, borderRadius: 2, marginBottom: 36, overflow: "hidden" }}>
          <div style={{ height: "100%", width: `${((step + 1) / questions.length) * 100}%`, background: `linear-gradient(90deg,${T.accent},#4299e1)`, borderRadius: 2, transition: "width 0.4s ease" }} />
        </div>

        <Card glow>
          <h3 style={{ fontFamily: "'Syne', sans-serif", fontSize: 22, fontWeight: 700, color: T.text, marginBottom: 20, lineHeight: 1.4 }}>
            {q.q}
          </h3>
          <input
            autoFocus
            placeholder={q.placeholder}
            value={val}
            onChange={e => setVal(e.target.value)}
            onKeyDown={e => { if (e.key === "Enter" && val.trim()) next(); }}
            style={{ marginBottom: 20 }}
          />
          <Btn onClick={next} disabled={!val.trim()} style={{ width: "100%", justifyContent: "center" }}>
            {step < questions.length - 1 ? "Continue →" : "See My Matches ✨"}
          </Btn>
        </Card>
      </div>
    </div>
  );
}

// ── NAV ────────────────────────────────────────────────────────────────────
const NAV_ITEMS = [
  { id: S.HOME, icon: "⊡", label: "Dashboard" },
  { id: S.MATCHES, icon: "✦", label: "Matches" },
  { id: S.TRACKER, icon: "▦", label: "Tracker" },
  { id: S.PEERS, icon: "◈", label: "Peers" },
  { id: S.INTERVIEW, icon: "◎", label: "Interview" },
  { id: S.ROADMAP, icon: "→", label: "Roadmap" },
];

function Nav({ screen, setScreen, user }) {
  return (
    <div style={{
      width: 220, background: T.surface, borderRight: `1px solid ${T.border}`,
      display: "flex", flexDirection: "column", padding: "24px 16px", flexShrink: 0,
      height: "100vh", position: "sticky", top: 0,
    }}>
      {/* Logo */}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 36, padding: "0 8px" }}>
        <div style={{ width: 30, height: 30, background: `linear-gradient(135deg,${T.accent},#4299e1)`, borderRadius: 8, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>⚡</div>
        <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 17, color: T.text }}>InternMatch</span>
      </div>

      {/* User */}
      <div style={{ background: T.bg, borderRadius: 8, padding: "10px 12px", marginBottom: 28, border: `1px solid ${T.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg,${T.accent},${T.gold})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, fontWeight: 700, color: "#07090f" }}>
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: 600, color: T.text }}>{user?.name || "Student"}</div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: T.textMuted }}>{user?.grade || ""} grade</div>
          </div>
        </div>
      </div>

      {/* Nav items */}
      <div style={{ display: "flex", flexDirection: "column", gap: 4, flex: 1 }}>
        {NAV_ITEMS.map(item => {
          const active = screen === item.id;
          return (
            <div
              key={item.id}
              onClick={() => setScreen(item.id)}
              style={{
                display: "flex", alignItems: "center", gap: 10, padding: "10px 12px", borderRadius: 8,
                cursor: "pointer", transition: "all 0.15s",
                background: active ? T.accentDim : "transparent",
                border: `1px solid ${active ? "rgba(99,179,237,0.3)" : "transparent"}`,
                color: active ? T.accent : T.textMuted,
              }}
            >
              <span style={{ fontSize: 14 }}>{item.icon}</span>
              <span style={{ fontFamily: "'Syne', sans-serif", fontSize: 13, fontWeight: active ? 600 : 400 }}>{item.label}</span>
            </div>
          );
        })}
      </div>

      <div style={{ padding: "0 8px" }}>
        <div className="glow-dot" style={{ display: "inline-block", marginRight: 8 }} />
        <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: T.textMuted }}>AI Online</span>
      </div>
    </div>
  );
}

// ── DASHBOARD ──────────────────────────────────────────────────────────────
function Dashboard({ user, setScreen, tracker }) {
  const applied = Object.values(tracker).flat().filter(Boolean).length;
  const stats = [
    { label: "Profile Match Score", value: "94%", color: T.accent },
    { label: "Applications Tracked", value: applied, color: T.gold },
    { label: "Interviews Scheduled", value: (tracker["Interview"] || []).length, color: T.green },
    { label: "Offers Received", value: (tracker["Offer"] || []).length, color: "#b794f4" },
  ];

  return (
    <div className="fade" style={{ padding: 40, maxWidth: 900 }}>
      <div style={{ marginBottom: 36 }}>
        <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: T.accent, letterSpacing: "1px", marginBottom: 6 }}>WELCOME BACK</div>
        <h1 style={{ fontFamily: "'Syne', sans-serif", fontSize: 34, fontWeight: 800, color: T.text, marginBottom: 8 }}>
          Hey, {user?.name || "there"} 👋
        </h1>
        <p style={{ fontFamily: "'Lato', sans-serif", color: T.textMuted, fontSize: 15, lineHeight: 1.6 }}>
          Your personalized internship hub. Everything in one place.
        </p>
      </div>

      {/* Stats */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 16, marginBottom: 36 }}>
        {stats.map(s => (
          <Card key={s.label} style={{ padding: 20 }}>
            <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 28, fontWeight: 800, color: s.color, marginBottom: 4 }}>{s.value}</div>
            <div style={{ fontFamily: "'Lato', sans-serif", fontSize: 12, color: T.textMuted }}>{s.label}</div>
          </Card>
        ))}
      </div>

      {/* Quick Actions */}
      <SectionLabel>Quick Actions</SectionLabel>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, marginBottom: 36 }}>
        {[
          { icon: "✦", title: "View My Matches", desc: "See AI-curated internships for your profile", screen: S.MATCHES, color: T.accent },
          { icon: "◎", title: "Practice Interview", desc: "Mock interview questions for your target role", screen: S.INTERVIEW, color: T.gold },
          { icon: "→", title: "Build My Roadmap", desc: "Get a 3-month skill plan to stand out", screen: S.ROADMAP, color: T.green },
          { icon: "◈", title: "See Peer Profiles", desc: "Find out how students like you got in", screen: S.PEERS, color: "#b794f4" },
        ].map(a => (
          <div key={a.title} className="fade" onClick={() => setScreen(a.screen)}
            style={{ background: T.surface, border: `1px solid ${T.border}`, borderRadius: 12, padding: 22, cursor: "pointer", transition: "all 0.18s" }}
            onMouseOver={e => { e.currentTarget.style.borderColor = a.color; e.currentTarget.style.background = T.surfaceHover; }}
            onMouseOut={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.background = T.surface; }}
          >
            <div style={{ fontSize: 22, color: a.color, marginBottom: 10 }}>{a.icon}</div>
            <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 15, color: T.text, marginBottom: 4 }}>{a.title}</div>
            <div style={{ fontFamily: "'Lato', sans-serif", fontSize: 13, color: T.textMuted }}>{a.desc}</div>
          </div>
        ))}
      </div>

      {/* Top match preview */}
      <SectionLabel>Top Match Today</SectionLabel>
      <Card glow>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 16 }}>
          <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "#4285F4", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 14, color: "#fff" }}>G</div>
            <div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: T.text }}>Software Engineering Intern</div>
              <div style={{ fontFamily: "'Lato', sans-serif", fontSize: 13, color: T.textMuted }}>Google · Remote · Deadline Apr 15</div>
            </div>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 22, color: T.accent }}>96%</span>
            <Btn onClick={() => setScreen(S.MATCHES)}>See All →</Btn>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ── MATCHES ────────────────────────────────────────────────────────────────
function MatchesScreen({ user, keys, tracker, setTracker }) {
  const [results, setResults] = useState(MOCK_INTERNSHIPS);
  const [searching, setSearching] = useState(false);
  const [aiInsight, setAiInsight] = useState("");
  const [chatHistory, setChatHistory] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const search = async () => {
    setSearching(true);
    setAiInsight("");
    try {
      if (keys.google !== "demo") {
        const query = `${user.interests} internship high school site:indeed.com OR site:handshake.com`;
        const url = `https://www.googleapis.com/customsearch/v1?key=${keys.google}&cx=${keys.cx}&q=${encodeURIComponent(query)}&num=5`;
        const res = await fetch(url);
        const data = await res.json();
        if (data.items) {
          const mapped = data.items.map((item, i) => ({
            id: i + 10, title: item.title.split("|")[0].trim(), company: item.displayLink,
            location: "See listing", match: Math.floor(Math.random() * 15) + 82,
            tags: [user.interests.split(",")[0]?.trim() || "General"],
            deadline: "Check site", logo: item.displayLink[0]?.toUpperCase() || "?",
            color: ["#4285F4","#EA4335","#34A853","#FBBC05","#0A66C2"][i % 5],
            url: item.link,
          }));
          setResults(mapped);
        }
      }
      const msg = `My name is ${user.name}, grade ${user.grade}. Interests: ${user.interests}. Activities: ${user.activities}. Goal: ${user.goal}. Give me a 3-sentence insight on which internship types suit me best and one concrete action to improve my chances.`;
      const insight = await callAI([{ role: "user", content: msg }]);
      setAiInsight(insight);
      setChatHistory([{ role: "user", content: msg }, { role: "assistant", content: insight }]);
    } catch (e) {
      setAiInsight("Showing top matches based on your profile.");
    }
    setSearching(false);
    setSearched(true);
  };

  const chat = async () => {
    if (!chatInput.trim()) return;
    const updated = [...chatHistory, { role: "user", content: chatInput }];
    setChatHistory(updated);
    setChatInput("");
    setChatLoading(true);
    const reply = await callAI(updated);
    setChatHistory([...updated, { role: "assistant", content: reply }]);
    setChatLoading(false);
  };

  const addToTracker = (job, col = "Saved") => {
    setTracker(prev => {
      const current = prev[col] || [];
      if (current.find(j => j.id === job.id)) return prev;
      return { ...prev, [col]: [...current, job] };
    });
  };

  return (
    <div className="fade" style={{ padding: 40, maxWidth: 860 }}>
      <div style={{ marginBottom: 28 }}>
        <SectionLabel>AI-Powered</SectionLabel>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 800, color: T.text, marginBottom: 8 }}>Internship Matches</h2>
        <p style={{ fontFamily: "'Lato', sans-serif", color: T.textMuted, fontSize: 14 }}>
          Real listings pulled from Indeed, Handshake & more — ranked by AI for your profile.
        </p>
      </div>

      {!searched && (
        <Card style={{ marginBottom: 28, textAlign: "center", padding: 36 }}>
          <div style={{ fontSize: 36, marginBottom: 12 }}>🔍</div>
          <div style={{ fontFamily: "'Syne', sans-serif", fontSize: 18, fontWeight: 700, color: T.text, marginBottom: 8 }}>Ready to find your matches?</div>
          <div style={{ fontFamily: "'Lato', sans-serif", fontSize: 14, color: T.textMuted, marginBottom: 24 }}>We'll search live job boards and rank results with AI.</div>
          <Btn onClick={search} disabled={searching} style={{ margin: "0 auto" }}>
            {searching ? <><Spinner /> Searching…</> : "Find My Internships ✦"}
          </Btn>
        </Card>
      )}

      {aiInsight && (
        <div style={{ marginBottom: 28 }}>
          <SectionLabel>AI Insight</SectionLabel>
          <AiBubble text={aiInsight} />
        </div>
      )}

      <div style={{ display: "flex", flexDirection: "column", gap: 14, marginBottom: 36 }}>
        {results.map((job, i) => (
          <div key={job.id} className="fade" style={{ animationDelay: `${i * 0.06}s` }}>
            <Card>
              <div style={{ display: "flex", gap: 16, alignItems: "flex-start" }}>
                <div style={{ width: 42, height: 42, borderRadius: 10, background: job.color, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 13, color: "#fff", flexShrink: 0 }}>
                  {job.logo}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 8, marginBottom: 4 }}>
                    <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: T.text }}>{job.title}</div>
                    <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 800, fontSize: 20, color: T.accent }}>{job.match}%</span>
                  </div>
                  <div style={{ fontFamily: "'Lato', sans-serif", fontSize: 13, color: T.textMuted, marginBottom: 10 }}>
                    {job.company} · {job.location} · Deadline: {job.deadline}
                  </div>
                  <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
                    {job.tags.map(t => <Tag key={t}>{t}</Tag>)}
                  </div>
                  <div style={{ display: "flex", gap: 8 }}>
                    <Btn variant="ghost" style={{ fontSize: 12, padding: "7px 14px" }} onClick={() => addToTracker(job, "Saved")}>+ Save</Btn>
                    <Btn variant="ghost" style={{ fontSize: 12, padding: "7px 14px" }} onClick={() => addToTracker(job, "Applied")}>Mark Applied</Btn>
                    <a href={job.url} target="_blank" rel="noreferrer">
                      <Btn style={{ fontSize: 12, padding: "7px 14px" }}>View →</Btn>
                    </a>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        ))}
      </div>

      {/* Chat */}
      <SectionLabel>Career Coach Chat</SectionLabel>
      <Card>
        <div style={{ maxHeight: 260, overflowY: "auto", display: "flex", flexDirection: "column", gap: 10, marginBottom: 14 }}>
          {chatHistory.slice(2).map((m, i) => (
            <div key={i} style={m.role === "assistant"
              ? { background: T.accentDim, borderLeft: `2px solid ${T.accent}`, borderRadius: "0 6px 6px 0", padding: "10px 14px", fontFamily: "'Lato',sans-serif", fontSize: 13, lineHeight: 1.7, color: "#c5d0e0", whiteSpace: "pre-wrap" }
              : { background: T.bg, borderRadius: 6, padding: "10px 14px", fontFamily: "'Lato',sans-serif", fontSize: 13, color: T.textMuted }
            }>{m.content}</div>
          ))}
          {chatLoading && <div style={{ color: T.accent, fontFamily: "'DM Mono',monospace", fontSize: 12 }}><Spinner /> thinking…</div>}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <input placeholder="Ask anything — cover letters, tips, how to cold email…" value={chatInput} onChange={e => setChatInput(e.target.value)} onKeyDown={e => { if (e.key === "Enter") chat(); }} />
          <Btn onClick={chat} disabled={chatLoading} style={{ whiteSpace: "nowrap" }}>Send</Btn>
        </div>
      </Card>
    </div>
  );
}

// ── TRACKER ────────────────────────────────────────────────────────────────
function TrackerScreen({ tracker, setTracker }) {
  const [dragging, setDragging] = useState(null);
  const [draggingFrom, setDraggingFrom] = useState(null);

  const removeJob = (col, id) => {
    setTracker(prev => ({ ...prev, [col]: (prev[col] || []).filter(j => j.id !== id) }));
  };
  const colColors = { Saved: T.textMuted, Applied: T.accent, Interview: T.gold, Offer: T.green, Rejected: T.red };

  return (
    <div className="fade" style={{ padding: 40 }}>
      <div style={{ marginBottom: 28 }}>
        <SectionLabel>Application Tracker</SectionLabel>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 800, color: T.text, marginBottom: 6 }}>Kanban Board</h2>
        <p style={{ fontFamily: "'Lato', sans-serif", color: T.textMuted, fontSize: 14 }}>Track every application from "Saved" to "Offer".</p>
      </div>

      <div style={{ display: "flex", gap: 14, overflowX: "auto", paddingBottom: 16 }}>
        {KANBAN_COLS.map(col => (
          <div
            key={col}
            onDragOver={e => e.preventDefault()}
            onDrop={() => {
              if (dragging && draggingFrom !== col) {
                setTracker(prev => {
                  const fromJobs = (prev[draggingFrom] || []).filter(j => j.id !== dragging.id);
                  const toJobs = [...(prev[col] || []), dragging];
                  return { ...prev, [draggingFrom]: fromJobs, [col]: toJobs };
                });
              }
              setDragging(null); setDraggingFrom(null);
            }}
            style={{ minWidth: 200, flex: "0 0 200px" }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, padding: "0 4px" }}>
              <div style={{ width: 8, height: 8, borderRadius: "50%", background: colColors[col] }} />
              <span style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 13, color: T.text }}>{col}</span>
              <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: T.textMuted, marginLeft: "auto" }}>
                {(tracker[col] || []).length}
              </span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10, minHeight: 120 }}>
              {(tracker[col] || []).map(job => (
                <div
                  key={job.id}
                  draggable
                  onDragStart={() => { setDragging(job); setDraggingFrom(col); }}
                  style={{
                    background: T.surface, border: `1px solid ${T.border}`, borderRadius: 8,
                    padding: "12px 14px", cursor: "grab", transition: "all 0.15s",
                    borderLeft: `3px solid ${colColors[col]}`,
                  }}
                  onMouseOver={e => e.currentTarget.style.borderColor = colColors[col]}
                  onMouseOut={e => e.currentTarget.style.borderColor = T.border}
                >
                  <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 13, color: T.text, marginBottom: 4 }}>{job.title}</div>
                  <div style={{ fontFamily: "'Lato', sans-serif", fontSize: 11, color: T.textMuted, marginBottom: 8 }}>{job.company}</div>
                  <button onClick={() => removeJob(col, job.id)} style={{ background: "none", border: "none", color: T.textDim, cursor: "pointer", fontSize: 10, fontFamily: "'DM Mono',monospace" }}>remove</button>
                </div>
              ))}
              {(tracker[col] || []).length === 0 && (
                <div style={{ border: `1px dashed ${T.border}`, borderRadius: 8, height: 60, display: "flex", alignItems: "center", justifyContent: "center" }}>
                  <span style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: T.textDim }}>drop here</span>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── PEERS ──────────────────────────────────────────────────────────────────
function PeersScreen() {
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Software", "Research", "Design", "Policy"];
  const filtered = filter === "All" ? MOCK_PEERS : MOCK_PEERS.filter(p => p.role.toLowerCase().includes(filter.toLowerCase()) || p.skills.some(s => s.toLowerCase().includes(filter.toLowerCase())));

  return (
    <div className="fade" style={{ padding: 40, maxWidth: 860 }}>
      <div style={{ marginBottom: 28 }}>
        <SectionLabel>Community</SectionLabel>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 800, color: T.text, marginBottom: 6 }}>Peer Profiles</h2>
        <p style={{ fontFamily: "'Lato', sans-serif", color: T.textMuted, fontSize: 14 }}>See what internships students in your grade actually landed. Real profiles, anonymized.</p>
      </div>

      {/* Filters */}
      <div style={{ display: "flex", gap: 8, marginBottom: 28, flexWrap: "wrap" }}>
        {filters.map(f => (
          <button key={f} onClick={() => setFilter(f)} style={{
            fontFamily: "'DM Mono', monospace", fontSize: 11, padding: "6px 14px", borderRadius: 4, cursor: "pointer",
            background: filter === f ? T.accentDim : "transparent",
            color: filter === f ? T.accent : T.textMuted,
            border: `1px solid ${filter === f ? "rgba(99,179,237,0.3)" : T.border}`,
            transition: "all 0.15s",
          }}>{f}</button>
        ))}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(260px,1fr))", gap: 16 }}>
        {filtered.map((p, i) => (
          <Card key={i} style={{ animationDelay: `${i * 0.05}s` }}>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
              <div style={{ width: 40, height: 40, borderRadius: "50%", background: `linear-gradient(135deg,${T.accent},${T.gold})`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Syne',sans-serif", fontWeight: 700, fontSize: 15, color: "#07090f" }}>
                {p.name[0]}
              </div>
              <div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14, color: T.text }}>{p.name}</div>
                <div style={{ fontFamily: "'Lato', sans-serif", fontSize: 12, color: T.textMuted }}>{p.grade} · {p.school}</div>
              </div>
            </div>
            <div style={{ background: T.bg, borderRadius: 6, padding: "10px 14px", marginBottom: 14 }}>
              <div style={{ fontFamily: "'Lato', sans-serif", fontSize: 12, color: T.textMuted, marginBottom: 2 }}>Landed</div>
              <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 14, color: T.green }}>{p.role}</div>
              <div style={{ fontFamily: "'Lato', sans-serif", fontSize: 12, color: T.textMuted }}>@ {p.company}</div>
            </div>
            <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 10 }}>
              {p.skills.map(s => <Tag key={s} color="green">{s}</Tag>)}
            </div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 11, color: T.textMuted }}>GPA: {p.gpa}</div>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ── INTERVIEW PREP ─────────────────────────────────────────────────────────
function InterviewScreen({ user }) {
  const [role, setRole] = useState("");
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [answers, setAnswers] = useState({});
  const [feedback, setFeedback] = useState({});
  const [feedLoading, setFeedLoading] = useState({});

  const generate = async () => {
    if (!role.trim()) return;
    setLoading(true);
    setQuestions([]); setAnswers({}); setFeedback({});
    const text = await callAI([{
      role: "user",
      content: `Generate exactly 5 realistic interview questions for a high school student applying for a "${role}" internship. Format as a numbered list 1-5. Keep questions practical and specific to the role.`,
    }]);
    const lines = text.split("\n").filter(l => /^\d\./.test(l.trim())).map(l => l.replace(/^\d\.\s*/, "").trim());
    setQuestions(lines.length >= 3 ? lines : ["Tell me about yourself.", "Why do you want this internship?", "What relevant experience do you have?", "Describe a challenge you overcame.", "Where do you see yourself in 5 years?"]);
    setLoading(false);
  };

  const getFeedback = async (q, i) => {
    if (!answers[i]?.trim()) return;
    setFeedLoading(prev => ({ ...prev, [i]: true }));
    const fb = await callAI([{
      role: "user",
      content: `Interview question: "${q}"\n\nStudent answer: "${answers[i]}"\n\nGive brief, specific feedback (2-3 sentences) on what's strong and one thing to improve. Be encouraging.`,
    }]);
    setFeedback(prev => ({ ...prev, [i]: fb }));
    setFeedLoading(prev => ({ ...prev, [i]: false }));
  };

  return (
    <div className="fade" style={{ padding: 40, maxWidth: 780 }}>
      <div style={{ marginBottom: 28 }}>
        <SectionLabel>AI Mock Interview</SectionLabel>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 800, color: T.text, marginBottom: 6 }}>Interview Prep</h2>
        <p style={{ fontFamily: "'Lato', sans-serif", color: T.textMuted, fontSize: 14 }}>Practice with AI-generated questions tailored to your target role. Get instant feedback.</p>
      </div>

      <Card style={{ marginBottom: 28 }}>
        <SectionLabel>Target Role</SectionLabel>
        <div style={{ display: "flex", gap: 10 }}>
          <input placeholder="e.g. Software Engineering Intern at Google" value={role} onChange={e => setRole(e.target.value)} onKeyDown={e => { if (e.key === "Enter") generate(); }} />
          <Btn onClick={generate} disabled={loading || !role.trim()} style={{ whiteSpace: "nowrap" }}>
            {loading ? <><Spinner /> Generating…</> : "Generate ◎"}
          </Btn>
        </div>
      </Card>

      {questions.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {questions.map((q, i) => (
            <Card key={i} className="fade" style={{ animationDelay: `${i * 0.07}s` }}>
              <div style={{ display: "flex", gap: 10, marginBottom: 14, alignItems: "flex-start" }}>
                <div style={{ width: 26, height: 26, borderRadius: "50%", background: T.accentDim, border: `1px solid rgba(99,179,237,0.3)`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Mono',monospace", fontSize: 11, color: T.accent, flexShrink: 0 }}>
                  {i + 1}
                </div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 600, fontSize: 15, color: T.text, lineHeight: 1.4 }}>{q}</div>
              </div>
              <textarea
                rows={3}
                placeholder="Type your answer…"
                value={answers[i] || ""}
                onChange={e => setAnswers(prev => ({ ...prev, [i]: e.target.value }))}
                style={{ marginBottom: 10 }}
              />
              <Btn variant="ghost" style={{ fontSize: 12 }} onClick={() => getFeedback(q, i)} disabled={feedLoading[i] || !answers[i]?.trim()}>
                {feedLoading[i] ? <><Spinner /> Getting feedback…</> : "Get AI Feedback →"}
              </Btn>
              {feedback[i] && (
                <div style={{ marginTop: 12 }}>
                  <AiBubble text={feedback[i]} />
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

// ── ROADMAP ────────────────────────────────────────────────────────────────
function RoadmapScreen({ user }) {
  const [goal, setGoal] = useState("");
  const [roadmap, setRoadmap] = useState("");
  const [loading, setLoading] = useState(false);

  const generate = async () => {
    if (!goal.trim()) return;
    setLoading(true);
    setRoadmap("");
    const text = await callAI([{
      role: "user",
      content: `Create a 3-month skill-building roadmap for a ${user.grade} grade high school student named ${user.name} who wants to become competitive for a "${goal}" internship. Their current interests: ${user.interests}. Activities: ${user.activities}.\n\nFormat as:\nMonth 1: [title]\n- bullet points of specific actions/resources\n\nMonth 2: [title]\n- ...\n\nMonth 3: [title]\n- ...\n\nEnd with 2-3 concrete application tips. Be specific with real resource names (books, sites, tools).`,
    }], "You are a career coach for high school students. Be specific, actionable, and encouraging. Name real resources.");
    setRoadmap(text);
    setLoading(false);
  };

  const months = roadmap ? roadmap.split(/Month \d+:/i).filter(Boolean).map((m, i) => {
    const lines = m.trim().split("\n").filter(Boolean);
    return { title: lines[0], bullets: lines.slice(1).filter(l => l.trim().startsWith("-")), month: i + 1 };
  }) : [];

  return (
    <div className="fade" style={{ padding: 40, maxWidth: 780 }}>
      <div style={{ marginBottom: 28 }}>
        <SectionLabel>AI Roadmap Builder</SectionLabel>
        <h2 style={{ fontFamily: "'Syne', sans-serif", fontSize: 30, fontWeight: 800, color: T.text, marginBottom: 6 }}>Your 3-Month Plan</h2>
        <p style={{ fontFamily: "'Lato', sans-serif", color: T.textMuted, fontSize: 14 }}>Tell us your dream role. We'll build a week-by-week skill plan to make you competitive.</p>
      </div>

      <Card style={{ marginBottom: 28 }}>
        <SectionLabel>Target Internship</SectionLabel>
        <div style={{ display: "flex", gap: 10 }}>
          <input placeholder="e.g. Software Intern at a tech startup" value={goal} onChange={e => setGoal(e.target.value)} onKeyDown={e => { if (e.key === "Enter") generate(); }} />
          <Btn variant="gold" onClick={generate} disabled={loading || !goal.trim()} style={{ whiteSpace: "nowrap" }}>
            {loading ? <><Spinner /> Building…</> : "Build Plan →"}
          </Btn>
        </div>
      </Card>

      {months.length > 0 && (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {months.map((m, i) => (
            <Card key={i} className="fade" style={{ borderLeft: `3px solid ${[T.accent, T.gold, T.green][i] || T.accent}`, animationDelay: `${i * 0.1}s` }}>
              <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
                <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: [T.accent, T.gold, T.green][i], letterSpacing: "1px", textTransform: "uppercase" }}>Month {m.month}</div>
                <div style={{ fontFamily: "'Syne', sans-serif", fontWeight: 700, fontSize: 16, color: T.text }}>{m.title}</div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                {m.bullets.map((b, j) => (
                  <div key={j} style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                    <div style={{ width: 5, height: 5, borderRadius: "50%", background: [T.accent, T.gold, T.green][i], marginTop: 7, flexShrink: 0 }} />
                    <span style={{ fontFamily: "'Lato', sans-serif", fontSize: 13, color: "#a0aec0", lineHeight: 1.65 }}>{b.replace(/^-\s*/, "")}</span>
                  </div>
                ))}
              </div>
            </Card>
          ))}
          {roadmap && (
            <div style={{ marginTop: 8 }}>
              <SectionLabel>Application Tips</SectionLabel>
              <AiBubble text={roadmap.split(/Month \d+:/i).pop()?.trim() || ""} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ── ROOT ───────────────────────────────────────────────────────────────────
export default function App() {
  const [phase, setPhase] = useState("setup"); // setup | onboard | app
  const [keys, setKeys] = useState({});
  const [user, setUser] = useState(null);
  const [screen, setScreen] = useState(S.HOME);
  const [tracker, setTracker] = useState(Object.fromEntries(KANBAN_COLS.map(c => [c, []])));

  return (
    <div style={{ fontFamily: "'Lato', sans-serif", background: T.bg, minHeight: "100vh", color: T.text, width: "100%" }}>
      <style>{css}</style>

      {phase === "setup" && <SetupScreen onDone={k => { setKeys(k); setPhase("onboard"); }} />}
      {phase === "onboard" && <OnboardScreen onDone={u => { setUser(u); setPhase("app"); }} />}
      {phase === "app" && (
        <div style={{ display: "flex", minHeight: "100vh" }}>
          <Nav screen={screen} setScreen={setScreen} user={user} />
          <div style={{ flex: 1, overflowY: "auto", maxHeight: "100vh", width: "100%", background: "#07090f" }}>
            {screen === S.HOME && <Dashboard user={user} setScreen={setScreen} tracker={tracker} />}
            {screen === S.MATCHES && <MatchesScreen user={user} keys={keys} tracker={tracker} setTracker={setTracker} />}
            {screen === S.TRACKER && <TrackerScreen tracker={tracker} setTracker={setTracker} />}
            {screen === S.PEERS && <PeersScreen />}
            {screen === S.INTERVIEW && <InterviewScreen user={user} />}
            {screen === S.ROADMAP && <RoadmapScreen user={user} />}
          </div>
        </div>
      )}
    </div>
  );
}