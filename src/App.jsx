import { useState, useEffect, useCallback } from "react";

// ─── CONSTANTS ───────────────────────────────────────────────────────────────

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "housing", label: "Housing" },
  { id: "climate", label: "Climate" },
  { id: "budget", label: "Budget" },
  { id: "education", label: "Education" },
  { id: "healthcare", label: "Healthcare" },
  { id: "transportation", label: "Transportation" },
  { id: "tech", label: "Tech" },
];

const RSS_FEEDS = [
  { url: "https://calmatters.org/feed/", source: "CalMatters", category: "all" },
  { url: "https://edsource.org/feed", source: "EdSource", category: "education" },
  { url: "https://www.kqed.org/news/feed", source: "KQED", category: "all" },
  { url: "https://lao.ca.gov/rss/laoalerts.xml", source: "LAO", category: "budget" },
  { url: "https://www.latimes.com/california/rss2.0.xml", source: "LA Times", category: "all" },
  { url: "https://www.sfchronicle.com/bayarea/feed/Bay-Area-News-702.php", source: "SF Chronicle", category: "all" },
  { url: "https://rss.politico.com/California.xml", source: "Politico CA", category: "all" },
  { url: "https://www.sandiegouniontribune.com/feed/", source: "SD Union-Tribune", category: "all" },
  { url: "https://www.ocregister.com/feed/", source: "OC Register", category: "all" },
  { url: "https://techcrunch.com/category/artificial-intelligence/feed/", source: "TechCrunch AI", category: "tech" },
  { url: "https://feeds.arstechnica.com/arstechnica/tech-policy", source: "Ars Technica", category: "tech" },
  { url: "https://www.theverge.com/rss/ai-artificial-intelligence/index.xml", source: "The Verge AI", category: "tech" },
  { url: "https://www.wired.com/feed/rss", source: "Wired", category: "tech" },
  { url: "https://www.ftc.gov/feeds/press-release-consumer-protection.xml", source: "FTC", category: "tech" },
];

const FALLBACK_STORIES = [
  { id: "f1", category: "housing", headline: "Governor Signs Landmark Zoning Reform Bill", summary: "AB 1234 eliminates single-family zoning in cities over 50,000 residents, allowing up to 4-unit residential buildings by-right across California.", source: "CalMatters", time: "2 hours ago", tag: "BREAKING", url: "#", date: new Date() },
  { id: "f2", category: "climate", headline: "CARB Advances 2035 Zero-Emission Vehicle Mandate", summary: "The California Air Resources Board voted 11-1 to finalize rules requiring all new passenger car sales to be zero-emission by 2035, the most aggressive standard in the nation.", source: "LA Times", time: "4 hours ago", tag: "POLICY", url: "#", date: new Date() },
  { id: "f3", category: "budget", headline: "Legislative Analyst Warns of $30B Structural Deficit", summary: "LAO projects that California faces a multi-year fiscal gap driven by slower capital gains revenue and growing Medi-Cal and education baseline costs.", source: "Sacramento Bee", time: "Yesterday", tag: "FISCAL", url: "#", date: new Date() },
  { id: "f4", category: "education", headline: "State Board Adopts New Math Framework After Years of Debate", summary: "The California State Board of Education approved a revised K-12 math curriculum framework emphasizing data science pathways alongside traditional algebra tracks.", source: "EdSource", time: "Yesterday", tag: "EDUCATION", url: "#", date: new Date() },
  { id: "f5", category: "healthcare", headline: "Medi-Cal Expands to All Income-Eligible Adults Regardless of Immigration Status", summary: "Full-scope Medi-Cal coverage is now available to all qualifying low-income adults in California, an estimated 700,000 additional enrollees.", source: "KQED", time: "2 days ago", tag: "HEALTH", url: "#", date: new Date() },
  { id: "f6", category: "transportation", headline: "High-Speed Rail Secures Federal Funding for Central Valley Segment", summary: "USDOT announces a $3.1 billion grant to accelerate completion of the Merced-to-Bakersfield high-speed rail corridor, the first operational segment.", source: "CalMatters", time: "3 days ago", tag: "INFRASTRUCTURE", url: "#", date: new Date() },
  { id: "f7", category: "housing", headline: "SF, LA Sue to Block Newsom's Housing Accountability Penalties", summary: "Both cities filed federal lawsuits challenging the state's power to withhold transportation and infrastructure funds from cities that fail to meet housing production goals.", source: "SF Chronicle", time: "3 days ago", tag: "LITIGATION", url: "#", date: new Date() },
  { id: "f8", category: "climate", headline: "Wildfire Insurance Crisis Deepens as AIG Exits Market", summary: "AIG becomes the seventh major insurer to stop writing new homeowners policies in high-fire-risk zones, intensifying pressure on the FAIR Plan of last resort.", source: "Insurance Journal", time: "4 days ago", tag: "CLIMATE", url: "#", date: new Date() },
  { id: "f9", category: "budget", headline: "CalPERS Reports 9.3% Investment Return for Fiscal Year", summary: "The nation's largest public pension fund beat its benchmark, but officials warn unfunded liability remains at $100 billion amid demographic headwinds.", source: "Sacramento Bee", time: "5 days ago", tag: "FISCAL", url: "#", date: new Date() },
  { id: "f10", category: "healthcare", headline: "State Issues Emergency Rules on Hospital Nurse Staffing Ratios", summary: "CDPH's new emergency regulations require hospitals to maintain minimum nurse-to-patient ratios, enforceable with fines up to $25,000 per violation.", source: "CalMatters", time: "5 days ago", tag: "HEALTH", url: "#", date: new Date() },
  { id: "f11", category: "tech", headline: "California Introduces Sweeping AI Regulation Bill Targeting Automated Decision-Making", summary: "New legislation would require companies to disclose when artificial intelligence systems are used in hiring, lending, and housing decisions, with penalties for bias.", source: "Ars Technica", time: "1 day ago", tag: "TECH", url: "#", date: new Date() },
  { id: "f12", category: "tech", headline: "Federal Judge Rules AI-Generated Content Not Protected by Copyright", summary: "A landmark ruling holds that works produced entirely by artificial intelligence cannot receive copyright protection, raising questions for the creative industry.", source: "The Verge AI", time: "2 days ago", tag: "TECH", url: "#", date: new Date() },
  { id: "f13", category: "tech", headline: "California AG Files Antitrust Suit Against Major App Store Platform", summary: "The state alleges monopolistic practices in app distribution and payment processing, seeking structural remedies and billions in restitution for developers and consumers.", source: "TechCrunch AI", time: "2 days ago", tag: "TECH", url: "#", date: new Date() },
  { id: "f14", category: "tech", headline: "New Bill Would Require Social Media Platforms to Verify Minor Users' Ages", summary: "Proposed legislation mandates age-verification technology on social media apps and restricts algorithmic content recommendation for users under 16.", source: "Wired", time: "3 days ago", tag: "TECH", url: "#", date: new Date() },
  { id: "f15", category: "tech", headline: "Gig Economy Under Fire: State Supreme Court Revisits Delivery Network Company Worker Classification", summary: "The California Supreme Court hears arguments on whether drivers for Uber, Lyft, DoorDash, and Instacart should be classified as employees under state labor law.", source: "LA Times", time: "3 days ago", tag: "TECH", url: "#", date: new Date() },
  { id: "f16", category: "tech", headline: "Telehealth Expansion Made Permanent After Pandemic-Era Success", summary: "Governor signs bill making pandemic telehealth flexibilities permanent, expanding Medi-Cal coverage for remote consultations and digital health monitoring.", source: "KQED", time: "4 days ago", tag: "TECH", url: "#", date: new Date() },
  { id: "f17", category: "tech", headline: "FTC Targets Algorithmic Price-Fixing in Rental Market Software", summary: "Federal regulators allege that automated pricing tools used by landlords amount to collusion, marking a new frontier in antitrust enforcement against AI-driven markets.", source: "FTC", time: "5 days ago", tag: "TECH", url: "#", date: new Date() },
];

const SOURCE_URLS = {
  "CalMatters": "https://calmatters.org",
  "EdSource": "https://edsource.org",
  "KQED": "https://kqed.org/news",
  "LAO": "https://lao.ca.gov",
  "LA Times": "https://www.latimes.com/",
  "SF Chronicle": "https://www.sfchronicle.com/",
  "Politico CA": "https://www.politico.com/news/california",
  "SD Union-Tribune": "https://www.sandiegouniontribune.com/",
  "OC Register": "https://www.ocregister.com/",
  "TechCrunch AI": "https://techcrunch.com/category/artificial-intelligence/",
  "Ars Technica": "https://arstechnica.com/tech-policy/",
  "The Verge AI": "https://www.theverge.com/ai-artificial-intelligence",
  "Wired": "https://www.wired.com/",
  "FTC": "https://www.ftc.gov/",
  "Sacramento Bee": "https://sacbee.com",
  "Insurance Journal": "https://www.insurancejournal.com/",
};

const TAG_BY_KEYWORD = {
  housing: "POLICY", zoning: "POLICY", rent: "POLICY", evict: "POLICY",
  budget: "FISCAL", deficit: "FISCAL", revenue: "FISCAL", tax: "FISCAL", fund: "FISCAL",
  climate: "CLIMATE", wildfire: "CLIMATE", emissions: "CLIMATE", drought: "CLIMATE",
  education: "EDUCATION", school: "EDUCATION", university: "EDUCATION", student: "EDUCATION",
  health: "HEALTH", medi: "HEALTH", hospital: "HEALTH", nurse: "HEALTH",
  rail: "INFRASTRUCTURE", transit: "INFRASTRUCTURE", highway: "INFRASTRUCTURE",
  lawsuit: "LITIGATION", court: "LITIGATION", sue: "LITIGATION",
  tech: "TECH", ai: "TECH", startup: "TECH", silicon: "TECH", software: "TECH", cyber: "TECH", data: "TECH",
  antitrust: "TECH", monopol: "TECH", copyright: "TECH", telehealth: "TECH", telemedicine: "TECH",
  algorithm: "TECH", "social media": "TECH", gig: "TECH", uber: "TECH", lyft: "TECH",
  doordash: "TECH", instacart: "TECH", "automated decision": "TECH", chatgpt: "TECH", openai: "TECH",
  "content moderation": "TECH", "delivery app": "TECH", "delivery network": "TECH",
  breaking: "BREAKING",
};

function inferTag(text) {
  const lower = (text || "").toLowerCase();
  for (const [kw, tag] of Object.entries(TAG_BY_KEYWORD)) {
    if (lower.includes(kw)) return tag;
  }
  return "POLICY";
}

function inferCategory(text) {
  const lower = (text || "").toLowerCase();
  if (lower.match(/hous|zoning|rent|evict|tenant/)) return "housing";
  if (lower.match(/climate|wildfire|emissions|carb|drought|insurance/)) return "climate";
  if (lower.match(/budget|deficit|tax|revenue|lao|fiscal/)) return "budget";
  if (lower.match(/school|education|student|university|edsource/)) return "education";
  if (lower.match(/health|hospital|medi.cal|nurse|medical/)) return "healthcare";
  if (lower.match(/rail|transit|highway|transport|freeway/)) return "transportation";
  if (lower.match(/tech|ai\b|startup|silicon|software|cyber|data.?center|semiconductor|antitrust|monopol|copyright|telehealth|telemedicine|algorithm|social media|gig.?work|gig.?econom|\buber\b|\blyft\b|doordash|instacart|automated decision|content moderation|delivery.?app|delivery.?network|chatgpt|openai|artificial intelligence/)) return "tech";
  return "all";
}

function timeAgo(date) {
  const diff = (Date.now() - new Date(date)) / 1000;
  if (diff < 3600) return `${Math.round(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.round(diff / 3600)}h ago`;
  if (diff < 172800) return "Yesterday";
  return `${Math.round(diff / 86400)}d ago`;
}

const TAG_COLORS = {
  BREAKING: { bg: "#FF3B30", color: "#fff" },
  POLICY: { bg: "#0A84FF", color: "#fff" },
  FISCAL: { bg: "#FF9500", color: "#fff" },
  EDUCATION: { bg: "#34C759", color: "#fff" },
  HEALTH: { bg: "#5856D6", color: "#fff" },
  INFRASTRUCTURE: { bg: "#636366", color: "#fff" },
  LITIGATION: { bg: "#FF2D55", color: "#fff" },
  CLIMATE: { bg: "#30D158", color: "#fff" },
  TECH: { bg: "#00C7BE", color: "#fff" },
};

// ─── SHARED API CALL ──────────────────────────────────────────────────────────

async function callAI(payload) {
  const res = await fetch("/api/ask", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`API error: ${res.status}`);
  return res.json();
}

// ─── SMALL COMPONENTS ─────────────────────────────────────────────────────────

function TagBadge({ label }) {
  const s = TAG_COLORS[label] || { bg: "#636366", color: "#fff" };
  return (
    <span style={{ background: s.bg, color: s.color, fontSize: "9px", fontWeight: 700, letterSpacing: "0.12em", padding: "2px 7px", borderRadius: "3px", textTransform: "uppercase", fontFamily: "'DM Mono', monospace", flexShrink: 0 }}>
      {label}
    </span>
  );
}

function SidebarHeader({ children }) {
  return (
    <div style={{ fontSize: "9px", fontFamily: "'DM Mono', monospace", color: "#999", letterSpacing: "0.2em", textTransform: "uppercase", marginBottom: "14px", paddingBottom: "10px", borderBottom: "1px solid #e0ddd5" }}>
      {children}
    </div>
  );
}

function AdSlot({ label = "ADVERTISEMENT", height = 90 }) {
  return (
    <div style={{ background: "#f5f3ee", border: "1px dashed #ddd8cc", borderRadius: "2px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: "6px", margin: "24px 0", padding: "12px 0", textAlign: "center" }}>
      <div style={{ fontSize: "8px", fontFamily: "'DM Mono', monospace", color: "#bbb", letterSpacing: "0.2em", marginBottom: "4px" }}>{label}</div>
      <img src="/logo-original.png" alt="Advertisement" style={{ maxWidth: "90%", maxHeight: height ? height - 24 : 66, objectFit: "contain", display: "block", margin: "0 auto" }} />
    </div>
  );
}

function NewsCard({ story, bookmarked, onBookmark, index }) {
  const [hovered, setHovered] = useState(false);
  return (
    <div
      style={{ borderBottom: "1px solid #e0ddd5", padding: "22px 0", paddingLeft: hovered ? "10px" : "0", transition: "padding 0.18s", display: "grid", gap: "9px", animation: `fadeUp 0.4s ease ${Math.min(index * 0.055, 0.35)}s both` }}
      onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    >
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        <TagBadge label={story.tag} />
        <span style={{ fontSize: "11px", color: "#999", fontFamily: "'DM Mono', monospace" }}>
          {SOURCE_URLS[story.source] ? (
            <a href={SOURCE_URLS[story.source]} target="_blank" rel="noopener noreferrer" style={{ color: "#999", textDecoration: "none", borderBottom: "1px dotted #ccc" }}
              onMouseEnter={e => { e.target.style.color = "#C8A84B"; e.target.style.borderBottomColor = "#C8A84B"; }}
              onMouseLeave={e => { e.target.style.color = "#999"; e.target.style.borderBottomColor = "#ccc"; }}
            >{story.source}</a>
          ) : story.source} · {story.time}
        </span>
        <button onClick={e => { e.stopPropagation(); onBookmark(story); }} style={{ marginLeft: "auto", background: "none", border: "none", cursor: "pointer", color: bookmarked ? "#C8A84B" : "#ccc", fontSize: "17px", lineHeight: 1, padding: "0 2px", transition: "color 0.15s", flexShrink: 0 }}>
          {bookmarked ? "★" : "☆"}
        </button>
      </div>
      <a href={story.url !== "#" ? story.url : undefined} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
        <h2 style={{ fontSize: "clamp(15px, 2vw, 20px)", fontFamily: "'Playfair Display', serif", fontWeight: 700, lineHeight: 1.3, color: hovered ? "#C8A84B" : "#1a1a1a", margin: 0, transition: "color 0.15s" }}>
          {story.headline}
        </h2>
      </a>
      <p style={{ fontSize: "13px", fontFamily: "'Source Serif 4', serif", color: "#666", lineHeight: 1.65, margin: 0 }}>{story.summary}</p>
    </div>
  );
}

// ─── AI Q&A ──────────────────────────────────────────────────────────────────

function AskSection() {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState(null);

  const SYSTEM_PROMPT = `You are a sharp policy analyst specializing in California public policy — legislation, budget, housing, climate, education, healthcare, transportation, and technology regulation.

When answering questions, you MUST use web search to find current, accurate information. Prioritize these authoritative sources:
- California Legislature (leginfo.legislature.ca.gov) — for bill text, status, vote history, committee analyses, and legislative calendars
- California Law (leginfo.legislature.ca.gov/faces/codes.xhtml) — for current California codes and statutes
- Legislative Analyst's Office (lao.ca.gov) — for fiscal and policy analysis
- California Governor's Office (gov.ca.gov) — for executive orders and signing statements
- CalMatters (calmatters.org) — for nonpartisan policy journalism
- California Air Resources Board (ww2.arb.ca.gov) — for climate and air quality regulations
- Department of Finance (dof.ca.gov) — for budget documents

For any question about a specific bill (e.g., AB 98, SB 1047), search leginfo.legislature.ca.gov directly for the current bill text and status.

Answer concisely with specific facts, bill numbers, agencies, dates, and data. Provide 3-5 sentences unless more detail is essential. When citing a bill, include its current status (introduced, in committee, passed, signed, vetoed). Include direct URLs to sources when available.`;

  const ask = async () => {
    if (!query.trim() || loading) return;
    const q = query.trim();
    setQuery("");
    setLoading(true);
    setError(null);
    const newHistory = [...history, { role: "user", content: q }];
    setHistory(newHistory);
    try {
      const data = await callAI({
        system: SYSTEM_PROMPT,
        messages: newHistory,
        tools: [{ type: "web_search_20250305", name: "web_search", max_uses: 5 }],
      });
      const text = data.content.filter(b => b.type === "text").map(b => b.text).join("\n").trim();
      const citations = data.content.filter(b => b.type === "web_search_tool_result")
        .flatMap(b => (b.content || []).filter(c => c.type === "web_search_result"))
        .flatMap(r => (r.content || []).filter(c => c.url).map(c => ({ title: c.title, url: c.url })));
      const uniqueCitations = [...new Map(citations.map(c => [c.url, c])).values()].slice(0, 5);
      const citationText = uniqueCitations.length > 0
        ? "\n\n" + uniqueCitations.map(c => `↗ ${c.title || "Source"}: ${c.url}`).join("\n")
        : "";
      setHistory([...newHistory, { role: "assistant", content: (text || "No response.") + citationText }]);
    } catch (e) {
      setError("Connection error. Try again.");
      setHistory(newHistory.slice(0, -1));
    }
    setLoading(false);
  };

  const suggestions = [
    "What is the status of AB 98?",
    "Latest CA bills on AI regulation?",
    "CA budget deficit projections?",
    "Search leginfo for housing bills",
    "Recent wildfire insurance legislation?",
    "What bills are in committee this week?",
  ];

  return (
    <div style={{ background: "#f5f3ee", border: "1px solid #e0ddd5", padding: "22px", marginBottom: "32px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "14px" }}>
        <span style={{ fontSize: "10px", fontFamily: "'DM Mono', monospace", color: "#C8A84B", letterSpacing: "0.15em" }}>✦ AI POLICY ANALYST — LIVE WEB SEARCH</span>
        {history.length > 0 && <button onClick={() => setHistory([])} style={{ background: "none", border: "none", color: "#bbb", fontFamily: "'DM Mono', monospace", fontSize: "9px", cursor: "pointer", letterSpacing: "0.1em" }}>CLEAR</button>}
      </div>

      {history.length === 0 && (
        <div style={{ display: "flex", flexWrap: "wrap", gap: "7px", marginBottom: "12px" }}>
          {suggestions.map(s => (
            <button key={s} onClick={() => setQuery(s)} style={{ background: "#fff", border: "1px solid #e0ddd5", color: "#888", padding: "5px 10px", fontSize: "10px", fontFamily: "'DM Mono', monospace", cursor: "pointer", borderRadius: "2px" }}
              onMouseEnter={e => { e.target.style.color = "#C8A84B"; e.target.style.borderColor = "#C8A84B"; }}
              onMouseLeave={e => { e.target.style.color = "#888"; e.target.style.borderColor = "#e0ddd5"; }}
            >{s}</button>
          ))}
        </div>
      )}

      {history.length > 0 && (
        <div style={{ maxHeight: "400px", overflowY: "auto", display: "flex", flexDirection: "column", gap: "10px", marginBottom: "12px" }}>
          {history.map((msg, i) => (
            <div key={i} style={{ alignSelf: msg.role === "user" ? "flex-end" : "flex-start", maxWidth: "88%" }}>
              {msg.role === "user"
                ? <div style={{ background: "#fff", padding: "9px 13px", fontSize: "13px", fontFamily: "'Source Serif 4', serif", color: "#1a1a1a", borderRight: "2px solid #C8A84B" }}>{msg.content}</div>
                : <div style={{ padding: "11px 14px", borderLeft: "2px solid #C8A84B", background: "#fff", fontSize: "13px", fontFamily: "'Source Serif 4', serif", color: "#555", lineHeight: 1.7, whiteSpace: "pre-wrap" }}>
                    {msg.content.split(/(https?:\/\/[^\s]+)/g).map((part, j) =>
                      part.match(/^https?:\/\//) ? (
                        <a key={j} href={part} target="_blank" rel="noopener noreferrer" style={{ color: "#C8A84B", textDecoration: "underline", textDecorationColor: "#ddd", textUnderlineOffset: "2px" }}>{part}</a>
                      ) : part
                    )}
                  </div>
              }
            </div>
          ))}
          {loading && <div style={{ alignSelf: "flex-start", padding: "11px 14px", borderLeft: "2px solid #ddd", fontSize: "12px", fontFamily: "'DM Mono', monospace", color: "#bbb" }}>Searching the web<span style={{ animation: "blink 1s infinite" }}>...</span></div>}
        </div>
      )}

      <div style={{ display: "flex", gap: "8px" }}>
        <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && ask()} placeholder="Ask about CA legislation, bills, policy..."
          style={{ flex: 1, background: "#fff", border: "1px solid #e0ddd5", color: "#1a1a1a", padding: "10px 13px", fontSize: "13px", fontFamily: "'Source Serif 4', serif", outline: "none", borderRadius: "2px" }} />
        <button onClick={ask} disabled={loading || !query.trim()} style={{ background: !loading && query.trim() ? "#C8A84B" : "#f0ece4", color: !loading && query.trim() ? "#fff" : "#bbb", border: "none", padding: "10px 18px", fontSize: "10px", fontWeight: 700, fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", cursor: "pointer", borderRadius: "2px", transition: "all 0.15s" }}>
          {loading ? "···" : "ASK ↵"}
        </button>
      </div>
      {error && <div style={{ marginTop: "8px", color: "#FF3B30", fontSize: "11px", fontFamily: "'DM Mono', monospace" }}>{error}</div>}
    </div>
  );
}

// ─── DAILY DIGEST MODAL ───────────────────────────────────────────────────────

function DigestModal({ stories, bookmarks, onClose }) {
  const [loading, setLoading] = useState(true);
  const [digest, setDigest] = useState(null);
  const [email, setEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    (async () => {
      const top = stories.slice(0, 6).map(s => `• ${s.headline} (${s.source}): ${s.summary}`).join("\n");
      const saved = bookmarks.length ? bookmarks.map(s => `• ${s.headline}`).join("\n") : "None.";
      try {
        const data = await callAI({
          system: "You are a policy newsletter editor. Write a polished, professional daily digest in plain text. Start with a 'Big Picture' paragraph (2 sentences). Then '3 Key Takeaways' numbered. End with 'Why It Matters' (1 sentence). Be insightful, not just descriptive. No markdown formatting. Under 280 words total.",
          messages: [{ role: "user", content: `Today's California Policy Stories:\n${top}\n\nUser's bookmarked stories:\n${saved}\n\nWrite today's digest.` }],
        });
        setDigest(data.content.filter(b => b.type === "text").map(b => b.text).join("\n").trim());
      } catch (e) {
        setDigest("Error generating digest. Please try again.");
      }
      setLoading(false);
    })();
  }, []);

  const downloadTxt = () => {
    const blob = new Blob([digest || ""], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `ca-policy-digest-${new Date().toISOString().split("T")[0]}.txt`;
    a.click();
  };

  const sendEmail = () => {
    if (!email || !digest) return;
    const subject = `CA Policy Digest — ${new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}`;
    window.open(`mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(digest)}`);
    setSent(true);
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: "20px" }} onClick={onClose}>
      <div style={{ background: "#fff", border: "1px solid #e0ddd5", maxWidth: "620px", width: "100%", maxHeight: "88vh", overflowY: "auto", padding: "32px" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "22px" }}>
          <div>
            <div style={{ fontSize: "9px", fontFamily: "'DM Mono', monospace", color: "#C8A84B", letterSpacing: "0.2em", marginBottom: "5px" }}>DAILY DIGEST</div>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", color: "#1a1a1a" }}>{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</h3>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#999", fontSize: "20px", cursor: "pointer", lineHeight: 1, marginTop: "4px" }}>✕</button>
        </div>

        {loading ? (
          <div style={{ textAlign: "center", padding: "48px 0", fontFamily: "'DM Mono', monospace", color: "#bbb", fontSize: "12px" }}>
            Generating digest<span style={{ animation: "blink 1s infinite" }}>...</span>
          </div>
        ) : (
          <>
            <div style={{ fontFamily: "'Source Serif 4', serif", fontSize: "14px", color: "#444", lineHeight: 1.85, whiteSpace: "pre-wrap", marginBottom: "24px", padding: "20px", background: "#f8f6f1", borderLeft: "3px solid #C8A84B" }}>
              {digest}
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "20px" }}>
              <button onClick={() => { navigator.clipboard.writeText(digest || ""); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
                style={{ background: copied ? "#eaf7ea" : "#f8f6f1", border: `1px solid ${copied ? "#34C759" : "#e0ddd5"}`, color: copied ? "#34C759" : "#888", padding: "9px 16px", fontSize: "10px", fontFamily: "'DM Mono', monospace", cursor: "pointer", borderRadius: "2px", letterSpacing: "0.1em" }}>
                {copied ? "✓ COPIED" : "COPY TEXT"}
              </button>
              <button onClick={downloadTxt} style={{ background: "#f8f6f1", border: "1px solid #e0ddd5", color: "#888", padding: "9px 16px", fontSize: "10px", fontFamily: "'DM Mono', monospace", cursor: "pointer", borderRadius: "2px", letterSpacing: "0.1em" }}>
                DOWNLOAD .TXT
              </button>
            </div>
            <div style={{ borderTop: "1px solid #e0ddd5", paddingTop: "18px" }}>
              <div style={{ fontSize: "9px", fontFamily: "'DM Mono', monospace", color: "#999", marginBottom: "10px", letterSpacing: "0.12em" }}>EMAIL TO YOURSELF</div>
              <div style={{ display: "flex", gap: "8px" }}>
                <input value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" type="email"
                  style={{ flex: 1, background: "#f8f6f1", border: "1px solid #e0ddd5", color: "#1a1a1a", padding: "9px 12px", fontSize: "13px", fontFamily: "'Source Serif 4', serif", outline: "none", borderRadius: "2px" }} />
                <button onClick={sendEmail} style={{ background: "#C8A84B", color: "#fff", border: "none", padding: "9px 18px", fontSize: "10px", fontWeight: 700, fontFamily: "'DM Mono', monospace", cursor: "pointer", borderRadius: "2px", letterSpacing: "0.1em" }}>
                  {sent ? "SENT ✓" : "SEND"}
                </button>
              </div>
              <div style={{ fontSize: "9px", fontFamily: "'DM Mono', monospace", color: "#ccc", marginTop: "7px" }}>Opens your mail client with the digest pre-filled.</div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ─── BOOKMARKS PANEL ──────────────────────────────────────────────────────────

function BookmarksPanel({ bookmarks, onRemove, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.3)", zIndex: 1000, display: "flex", justifyContent: "flex-end" }} onClick={onClose}>
      <div style={{ background: "#fff", borderLeft: "1px solid #e0ddd5", width: "min(400px, 100vw)", height: "100%", overflowY: "auto", padding: "28px 24px" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "24px" }}>
          <div>
            <div style={{ fontSize: "9px", fontFamily: "'DM Mono', monospace", color: "#C8A84B", letterSpacing: "0.2em", marginBottom: "4px" }}>SAVED STORIES</div>
            <h3 style={{ fontFamily: "'Playfair Display', serif", fontSize: "20px", color: "#1a1a1a" }}>Bookmarks <span style={{ color: "#bbb", fontSize: "14px" }}>({bookmarks.length})</span></h3>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#999", fontSize: "20px", cursor: "pointer" }}>✕</button>
        </div>
        {bookmarks.length === 0 ? (
          <div style={{ textAlign: "center", padding: "56px 0", fontFamily: "'DM Mono', monospace", color: "#ccc", fontSize: "12px" }}>
            <div style={{ fontSize: "30px", marginBottom: "12px" }}>☆</div>
            No bookmarks yet.<br />Star any story to save it here.
          </div>
        ) : bookmarks.map(story => (
          <div key={story.id} style={{ borderBottom: "1px solid #e0ddd5", padding: "16px 0", display: "grid", gap: "7px" }}>
            <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
              <TagBadge label={story.tag} />
              <span style={{ fontSize: "10px", color: "#999", fontFamily: "'DM Mono', monospace" }}>
                {SOURCE_URLS[story.source] ? (
                  <a href={SOURCE_URLS[story.source]} target="_blank" rel="noopener noreferrer" style={{ color: "#999", textDecoration: "none", borderBottom: "1px dotted #ccc" }}
                    onMouseEnter={e => { e.target.style.color = "#C8A84B"; e.target.style.borderBottomColor = "#C8A84B"; }}
                    onMouseLeave={e => { e.target.style.color = "#999"; e.target.style.borderBottomColor = "#ccc"; }}
                  >{story.source}</a>
                ) : story.source}
              </span>
              <button onClick={() => onRemove(story.id)} style={{ marginLeft: "auto", background: "none", border: "none", color: "#C8A84B", fontSize: "17px", cursor: "pointer" }}>★</button>
            </div>
            <a href={story.url !== "#" ? story.url : undefined} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
              <div style={{ fontFamily: "'Playfair Display', serif", fontSize: "14px", fontWeight: 700, color: "#1a1a1a", lineHeight: 1.35 }}>{story.headline}</div>
            </a>
            <p style={{ fontSize: "12px", fontFamily: "'Source Serif 4', serif", color: "#777", lineHeight: 1.6, margin: 0 }}>{story.summary}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── RSS LOADER ───────────────────────────────────────────────────────────────

async function fetchRSSFeed(feed) {
  const url = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed.url)}&api_key=public&count=10`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("Feed failed");
  const data = await res.json();
  if (data.status !== "ok") throw new Error("Feed error");
  return data.items.map((item, i) => ({
    id: `${feed.source}-${i}-${item.pubDate || Date.now()}`,
    headline: item.title || "Untitled",
    summary: (item.description || item.content || "").replace(/<[^>]+>/g, "").slice(0, 220).trim() + "...",
    source: feed.source,
    url: item.link || "#",
    date: new Date(item.pubDate || Date.now()),
    time: timeAgo(item.pubDate || Date.now()),
    category: feed.category !== "all" ? feed.category : inferCategory(item.title + " " + (item.description || "")),
    tag: inferTag(item.title + " " + (item.description || "")),
  }));
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────

export default function App() {
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");
  const [stories, setStories] = useState(FALLBACK_STORIES);
  const [feedLoading, setFeedLoading] = useState(true);
  const [feedError, setFeedError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [bookmarks, setBookmarks] = useState([]);
  const [showBookmarks, setShowBookmarks] = useState(false);
  const [showDigest, setShowDigest] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("ca_policy_bookmarks");
      if (saved) setBookmarks(JSON.parse(saved));
    } catch (_) {}
  }, []);

  const saveBookmarks = useCallback((bm) => {
    try { localStorage.setItem("ca_policy_bookmarks", JSON.stringify(bm)); } catch (_) {}
  }, []);

  const toggleBookmark = useCallback((story) => {
    setBookmarks(prev => {
      const exists = prev.find(b => b.id === story.id);
      const updated = exists ? prev.filter(b => b.id !== story.id) : [story, ...prev];
      saveBookmarks(updated);
      return updated;
    });
  }, [saveBookmarks]);

  const removeBookmark = useCallback((id) => {
    setBookmarks(prev => { const u = prev.filter(b => b.id !== id); saveBookmarks(u); return u; });
  }, [saveBookmarks]);

  useEffect(() => {
    const load = async () => {
      setFeedLoading(true);
      try {
        const results = await Promise.allSettled(RSS_FEEDS.map(fetchRSSFeed));
        const all = results.filter(r => r.status === "fulfilled").flatMap(r => r.value);
        if (all.length > 0) {
          const sorted = all.sort((a, b) => b.date - a.date);
          const seen = new Set();
          const deduped = sorted.filter(s => {
            const k = s.headline.slice(0, 40).toLowerCase();
            if (seen.has(k)) return false;
            seen.add(k); return true;
          });
          setStories(deduped);
          setLastUpdated(new Date());
          setFeedError(false);
        } else {
          setFeedError(true);
        }
      } catch (_) { setFeedError(true); }
      setFeedLoading(false);
    };
    load();
    const t = setInterval(load, 15 * 60 * 1000);
    return () => clearInterval(t);
  }, []);

  const filtered = stories.filter(s => {
    const matchCat = activeCategory === "all" || s.category === activeCategory;
    const matchSearch = !search || s.headline.toLowerCase().includes(search.toLowerCase()) || s.summary.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  const featured = filtered[0];
  const rest = filtered.slice(1);
  const isBookmarked = (id) => bookmarks.some(b => b.id === id);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,700;0,900;1,700&family=Source+Serif+4:ital,opsz,wght@0,8..60,300;0,8..60,400;1,8..60,300&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #f8f6f1; color: #1a1a1a; min-height: 100vh; }
        @keyframes fadeUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes blink { 0%,100% { opacity: 1; } 50% { opacity: 0.25; } }
        ::-webkit-scrollbar { width: 3px; } ::-webkit-scrollbar-track { background: #f8f6f1; } ::-webkit-scrollbar-thumb { background: #ccc; }
        input::placeholder { color: #bbb; }
        a { color: inherit; }
        button { transition: all 0.15s; }
      `}</style>

      <header style={{ borderBottom: "1px solid #e0ddd5", padding: "0 clamp(16px, 5vw, 68px)", position: "sticky", top: 0, background: "#fff", zIndex: 100 }}>
        <div style={{ maxWidth: "1140px", margin: "0 auto", display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 0 12px", gap: "14px", flexWrap: "wrap" }}>
          <div>
            <div style={{ fontSize: "9px", fontFamily: "'DM Mono', monospace", color: "#C8A84B", letterSpacing: "0.28em", marginBottom: "3px" }}>THE GOLDEN STATE RECORD</div>
            <h1 style={{ fontSize: "clamp(22px, 3.5vw, 36px)", fontFamily: "'Playfair Display', serif", fontWeight: 900, letterSpacing: "-0.02em", lineHeight: 1, color: "#1a1a1a" }}>California Policy Monitor</h1>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
            {feedLoading && <span style={{ fontSize: "10px", fontFamily: "'DM Mono', monospace", color: "#bbb" }}>◌ Loading feeds...</span>}
            {feedError && !feedLoading && <span style={{ fontSize: "10px", fontFamily: "'DM Mono', monospace", color: "#FF3B30" }}>⚠ Cached</span>}
            {lastUpdated && !feedLoading && <span style={{ fontSize: "10px", fontFamily: "'DM Mono', monospace", color: "#ccc" }}>● Live</span>}
            <button onClick={() => setShowDigest(true)} style={{ background: "#C8A84B", color: "#fff", border: "none", padding: "8px 14px", fontSize: "10px", fontWeight: 700, fontFamily: "'DM Mono', monospace", letterSpacing: "0.1em", cursor: "pointer", borderRadius: "2px" }}>
              DAILY DIGEST ↗
            </button>
            <button onClick={() => setShowBookmarks(true)} style={{ background: "#f5f3ee", border: "1px solid #e0ddd5", color: bookmarks.length > 0 ? "#C8A84B" : "#999", padding: "8px 12px", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.08em", cursor: "pointer", borderRadius: "2px" }}>
              ★ {bookmarks.length} SAVED
            </button>
          </div>
        </div>
        <div style={{ maxWidth: "1140px", margin: "0 auto", display: "flex", overflowX: "auto", alignItems: "center" }}>
          {CATEGORIES.map(cat => (
            <button key={cat.id} onClick={() => setActiveCategory(cat.id)} style={{ background: "none", border: "none", borderBottom: activeCategory === cat.id ? "2px solid #C8A84B" : "2px solid transparent", color: activeCategory === cat.id ? "#C8A84B" : "#999", padding: "10px 14px", fontSize: "10px", fontFamily: "'DM Mono', monospace", letterSpacing: "0.12em", textTransform: "uppercase", cursor: "pointer", whiteSpace: "nowrap" }}>
              {cat.label}
            </button>
          ))}
          <div style={{ marginLeft: "auto", paddingBottom: "2px", flexShrink: 0 }}>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." style={{ background: "#f5f3ee", border: "1px solid #e0ddd5", color: "#1a1a1a", padding: "5px 10px", fontSize: "10px", fontFamily: "'DM Mono', monospace", outline: "none", width: "130px", borderRadius: "2px" }} />
          </div>
        </div>
      </header>

      <main style={{ maxWidth: "1140px", margin: "0 auto", padding: "32px clamp(16px, 5vw, 68px)", display: "grid", gridTemplateColumns: "1fr min(290px, 28%)", gap: "52px" }}>
        <div>
          <AskSection />
          <div style={{ margin: "24px 0", textAlign: "center" }}>
            <div style={{ fontSize: "8px", fontFamily: "'DM Mono', monospace", color: "#bbb", letterSpacing: "0.2em", marginBottom: "6px" }}>ADVERTISEMENT</div>
            <img src="/logo-original.png" alt="Advertisement" style={{ maxWidth: "100%", maxHeight: "120px", objectFit: "contain", display: "block", margin: "0 auto" }} />
          </div>

          {featured && (
            <div style={{ borderBottom: "2px solid #C8A84B", paddingBottom: "26px", marginBottom: "6px", animation: "fadeUp 0.4s ease both" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "11px" }}>
                <TagBadge label={featured.tag} />
                <span style={{ fontSize: "11px", color: "#999", fontFamily: "'DM Mono', monospace" }}>
                  {SOURCE_URLS[featured.source] ? (
                    <a href={SOURCE_URLS[featured.source]} target="_blank" rel="noopener noreferrer" style={{ color: "#999", textDecoration: "none", borderBottom: "1px dotted #ccc" }}
                      onMouseEnter={e => { e.target.style.color = "#C8A84B"; e.target.style.borderBottomColor = "#C8A84B"; }}
                      onMouseLeave={e => { e.target.style.color = "#999"; e.target.style.borderBottomColor = "#ccc"; }}
                    >{featured.source}</a>
                  ) : featured.source} · {featured.time}
                </span>
                <span style={{ fontSize: "9px", fontFamily: "'DM Mono', monospace", color: "#C8A84B", letterSpacing: "0.15em", marginLeft: "auto" }}>TOP STORY</span>
                <button onClick={() => toggleBookmark(featured)} style={{ background: "none", border: "none", cursor: "pointer", color: isBookmarked(featured.id) ? "#C8A84B" : "#ccc", fontSize: "18px", lineHeight: 1 }}>
                  {isBookmarked(featured.id) ? "★" : "☆"}
                </button>
              </div>
              <a href={featured.url !== "#" ? featured.url : undefined} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none" }}>
                <h2 style={{ fontSize: "clamp(24px, 3.5vw, 38px)", fontFamily: "'Playfair Display', serif", fontWeight: 900, lineHeight: 1.2, color: "#1a1a1a", marginBottom: "10px" }}>
                  {featured.headline}
                </h2>
              </a>
              <p style={{ fontSize: "14px", fontFamily: "'Source Serif 4', serif", color: "#666", lineHeight: 1.7 }}>{featured.summary}</p>
            </div>
          )}

          {rest.map((story, i) => (
            <div key={story.id}>
              <NewsCard story={story} bookmarked={isBookmarked(story.id)} onBookmark={toggleBookmark} index={i + 1} />
              {(i + 1) % 5 === 0 && <AdSlot label="ADVERTISEMENT" height={68} />}
            </div>
          ))}

          {filtered.length === 0 && (
            <div style={{ textAlign: "center", padding: "56px 0", fontFamily: "'DM Mono', monospace", color: "#ccc", fontSize: "11px" }}>No stories match your filter.</div>
          )}
        </div>

        <aside style={{ borderLeft: "1px solid #e0ddd5", paddingLeft: "32px" }}>
          <AdSlot label="SPONSOR — 300×250" height={250} />
          <div style={{ marginBottom: "32px" }}>
            <SidebarHeader>Trending Topics</SidebarHeader>
            {["AB 98 Industrial Zoning", "2025–26 Budget Gap", "CARB EV Mandate", "High-Speed Rail", "Medi-Cal Expansion", "Wildfire Insurance", "AI Regulation", "Gig Worker Rights", "Telehealth Expansion", "Tech Antitrust"].map((t, i) => (
              <div key={t} onClick={() => setSearch(t.split(" ").slice(0, 2).join(" "))}
                style={{ display: "flex", alignItems: "center", gap: "10px", padding: "7px 0", borderBottom: "1px solid #f0ece4", cursor: "pointer" }}
                onMouseEnter={e => e.currentTarget.querySelectorAll("span")[1].style.color = "#C8A84B"}
                onMouseLeave={e => e.currentTarget.querySelectorAll("span")[1].style.color = "#777"}>
                <span style={{ fontSize: "10px", fontFamily: "'DM Mono', monospace", color: "#C8A84B", width: "18px", flexShrink: 0 }}>{String(i + 1).padStart(2, "0")}</span>
                <span style={{ fontSize: "12px", fontFamily: "'Source Serif 4', serif", color: "#777", transition: "color 0.15s", lineHeight: 1.3 }}>{t}</span>
              </div>
            ))}
          </div>
          <div style={{ marginBottom: "32px" }}>
            <SidebarHeader>Primary Sources</SidebarHeader>
            {[
              { name: "CA Legislature", url: "https://leginfo.legislature.ca.gov/", desc: "Bill text, status & vote history" },
              { name: "CalMatters", url: "https://calmatters.org", desc: "Nonpartisan policy journalism" },
              { name: "Sacramento Bee", url: "https://sacbee.com", desc: "Capitol bureau" },
              { name: "KQED", url: "https://kqed.org/news", desc: "Bay Area public radio" },
              { name: "EdSource", url: "https://edsource.org", desc: "Education policy" },
              { name: "LAO", url: "https://lao.ca.gov", desc: "Legislative Analyst Office" },
              { name: "CalBudget.org", url: "https://calbudget.org", desc: "Fiscal analysis" },
              { name: "Governor's Office", url: "https://www.gov.ca.gov", desc: "Executive orders & signings" },
              { name: "LA Times", url: "https://www.latimes.com/", desc: "California news & politics" },
              { name: "SF Chronicle", url: "https://www.sfchronicle.com/", desc: "Bay Area & state news" },
              { name: "Politico CA", url: "https://www.politico.com/news/california", desc: "California political coverage" },
              { name: "SD Union-Tribune", url: "https://www.sandiegouniontribune.com/", desc: "San Diego & Southern CA" },
              { name: "OC Register", url: "https://www.ocregister.com/", desc: "Orange County news" },
              { name: "TechCrunch AI", url: "https://techcrunch.com/category/artificial-intelligence/", desc: "AI & startup coverage" },
              { name: "Ars Technica", url: "https://arstechnica.com/tech-policy/", desc: "Tech policy & regulation" },
              { name: "The Verge AI", url: "https://www.theverge.com/ai-artificial-intelligence", desc: "AI & technology news" },
              { name: "Wired", url: "https://www.wired.com/", desc: "Technology & culture" },
              { name: "FTC", url: "https://www.ftc.gov/", desc: "Federal Trade Commission" },
            ].map(s => (
              <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" style={{ textDecoration: "none", display: "block", padding: "8px 0", borderBottom: "1px solid #f0ece4" }}>
                <div style={{ fontSize: "11px", fontFamily: "'DM Mono', monospace", color: "#444", marginBottom: "2px" }}>{s.name} ↗</div>
                <div style={{ fontSize: "11px", fontFamily: "'Source Serif 4', serif", color: "#aaa", fontStyle: "italic" }}>{s.desc}</div>
              </a>
            ))}
          </div>
          <div style={{ background: "#f5f3ee", border: "1px solid #e0ddd5", padding: "18px", marginBottom: "20px" }}>
            <div style={{ fontSize: "9px", fontFamily: "'DM Mono', monospace", color: "#C8A84B", letterSpacing: "0.15em", marginBottom: "9px" }}>PRO MEMBERSHIP</div>
            <p style={{ fontSize: "12px", fontFamily: "'Source Serif 4', serif", color: "#777", lineHeight: 1.6, marginBottom: "13px" }}>Unlimited AI research, legislative tracker, and daily email digests.</p>
            <button style={{ width: "100%", background: "#C8A84B", color: "#fff", border: "none", padding: "10px", fontSize: "10px", fontWeight: 700, fontFamily: "'DM Mono', monospace", letterSpacing: "0.12em", cursor: "pointer", borderRadius: "2px" }}>
              JOIN PRO — $9/MO
            </button>
          </div>
          <AdSlot label="ADVERTISEMENT" height={100} />
        </aside>
      </main>

      <footer style={{ borderTop: "1px solid #e0ddd5", padding: "18px clamp(16px, 5vw, 68px)", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "8px" }}>
        <span style={{ fontSize: "9px", fontFamily: "'DM Mono', monospace", color: "#ccc", letterSpacing: "0.1em" }}>CALIFORNIA POLICY MONITOR · AI-ASSISTED RESEARCH</span>
        <span style={{ fontSize: "9px", fontFamily: "'DM Mono', monospace", color: "#ccc" }}>ADVERTISING: ads@capolicymonitor.com</span>
      </footer>

      {showBookmarks && <BookmarksPanel bookmarks={bookmarks} onRemove={removeBookmark} onClose={() => setShowBookmarks(false)} />}
      {showDigest && <DigestModal stories={filtered} bookmarks={bookmarks} onClose={() => setShowDigest(false)} />}
    </>
  );
}
