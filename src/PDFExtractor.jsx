import { useState, useRef } from "react";

const T = {
  bg: "#0f0e0c", surface: "#1a1814", card: "#211f1b",
  border: "rgba(255,255,255,0.08)", terra: "#c9622f",
  blue: "#4a9eff", gold: "#d4a843", cream: "#f0e6d0",
  creamD: "#c8b89a", white: "#faf8f4", muted: "rgba(240,230,208,0.38)",
  green: "#4caf7d", red: "#e05252",
};

const SYSTEM = `You are a content extractor for a Jewish learning app called Beit Midrash Online (Perth Hebrew Congregation).

A facilitator uploads their compiled session source sheet PDF. Your job is to extract it into structured JSON.

EXTRACTION RULES — read carefully:
1. Hebrew text: copy character-for-character exactly as it appears. Do not correct vowels, spacing, or order.
2. English text: copy exactly as written. Do not paraphrase, summarise, or improve.
3. Your commentary note = the facilitator's own contextual explanation of the source (not the source itself).
4. If a field is absent from the PDF, use null.
5. Sefaria links: include if present, otherwise null.
6. Return ONLY valid JSON. No markdown fences, no explanation, no preamble.

JSON SCHEMA:
{
  "titleEn": string,
  "titleHe": string | null,
  "series": string | null,
  "primarySource": string | null,
  "openingQuestion": {
    "en": string,
    "he": string | null
  },
  "framing": {
    "en": string,
    "bigQuestion": string | null
  },
  "sources": [
    {
      "id": "src-a",
      "label": string,
      "sourceNameEn": string,
      "sourceNameHe": string | null,
      "he": string,
      "en": string,
      "note": string | null,
      "sefaria": string | null
    }
  ],
  "inDepthTracks": [
    {
      "id": string,
      "lens": string,
      "titleEn": string,
      "descEn": string
    }
  ] | null,
  "questions": [
    {
      "n": string,
      "labelEn": string,
      "bullets": string[]
    }
  ] | null,
  "hiluch": {
    "en": string,
    "he": string | null,
    "nextSession": string | null
  } | null
}`;

function Field({ label, value, onChange, rows = 2, rtl = false, accent = T.terra }) {
  const isHe = rtl || /[\u0590-\u05FF]/.test((value || "").slice(0, 30));
  return (
    <div style={{ marginBottom: 14 }}>
      <div style={{ fontSize: 10, letterSpacing: "0.18em", color: accent, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 5 }}>
        {label}
      </div>
      <textarea
        value={value || ""}
        onChange={e => onChange(e.target.value)}
        rows={rows}
        dir={isHe ? "rtl" : "ltr"}
        style={{
          width: "100%", background: "rgba(255,255,255,0.04)",
          border: `1px solid ${value ? T.border : T.red + "55"}`,
          borderRadius: 8, padding: "10px 12px", color: T.cream,
          fontFamily: isHe ? "Frank Ruhl Libre, serif" : "DM Mono, monospace",
          fontSize: isHe ? 18 : 12, resize: "vertical", outline: "none",
          boxSizing: "border-box", lineHeight: 1.75,
        }}
      />
    </div>
  );
}

function SourceCard({ src, idx, onChange }) {
  const [open, setOpen] = useState(true);
  const set = (k, v) => onChange(idx, { ...src, [k]: v });
  const ok = src.he && src.en;

  return (
    <div style={{ background: T.card, border: `1px solid ${ok ? T.border : T.red + "44"}`, borderRadius: 12, marginBottom: 10, overflow: "hidden" }}>
      <div onClick={() => setOpen(o => !o)} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", cursor: "pointer" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 24, height: 24, borderRadius: 6, background: ok ? T.terra : T.red, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 900, color: T.white }}>
            {src.id?.replace("src-", "")?.toUpperCase() || idx + 1}
          </div>
          <div style={{ fontSize: 12, color: T.cream, fontFamily: "DM Mono, monospace" }}>
            {src.sourceNameEn || <span style={{ color: T.muted }}>No citation</span>}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ fontSize: 10, fontFamily: "DM Mono, monospace", color: ok ? T.green : T.red }}>
            {ok ? "✓ complete" : "⚠ missing text"}
          </div>
          <span style={{ color: T.muted, fontSize: 13, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.18s" }}>↓</span>
        </div>
      </div>

      {open && (
        <div style={{ padding: "4px 16px 16px", borderTop: `1px solid ${T.border}` }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 4 }}>
            <Field label="Citation EN" value={src.sourceNameEn} onChange={v => set("sourceNameEn", v)} rows={1} />
            <Field label="Citation HE" value={src.sourceNameHe} onChange={v => set("sourceNameHe", v)} rows={1} rtl />
          </div>

          <div style={{ background: "rgba(201,98,47,0.06)", border: `1px solid ${src.he ? T.terra + "44" : T.red + "66"}`, borderRadius: 8, padding: "12px", marginBottom: 10 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.16em", color: T.terra, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 8 }}>
              Hebrew — full original text {!src.he && <span style={{ color: T.red }}>⚠ required</span>}
            </div>
            <textarea value={src.he || ""} onChange={e => set("he", e.target.value)} rows={3} dir="rtl"
              style={{ width: "100%", background: "rgba(255,255,255,0.03)", border: "none", color: T.cream, fontFamily: "Frank Ruhl Libre, serif", fontSize: 19, resize: "vertical", outline: "none", boxSizing: "border-box", lineHeight: 1.85 }} />
          </div>

          <div style={{ background: "rgba(74,158,255,0.05)", border: `1px solid ${src.en ? T.blue + "44" : T.red + "66"}`, borderRadius: 8, padding: "12px", marginBottom: 10 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.16em", color: T.blue, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 8 }}>
              English — full translation {!src.en && <span style={{ color: T.red }}>⚠ required</span>}
            </div>
            <textarea value={src.en || ""} onChange={e => set("en", e.target.value)} rows={3}
              style={{ width: "100%", background: "rgba(255,255,255,0.03)", border: "none", color: T.cream, fontFamily: "Fraunces, serif", fontStyle: "italic", fontSize: 15, resize: "vertical", outline: "none", boxSizing: "border-box", lineHeight: 1.7 }} />
          </div>

          <Field label="Your commentary note" value={src.note} onChange={v => set("note", v)} rows={2} accent={T.gold} />
          <Field label="Sefaria link (optional)" value={src.sefaria} onChange={v => set("sefaria", v)} rows={1} accent={T.muted} />
        </div>
      )}
    </div>
  );
}

export default function PDFExtractor() {
  const [stage, setStage] = useState("upload");
  const [data, setData] = useState(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef(null);

  const set = (k, v) => setData(d => ({ ...d, [k]: v }));
  const setNested = (k, sk, v) => setData(d => ({ ...d, [k]: { ...d[k], [sk]: v } }));
  const updateSource = (i, src) => setData(d => ({ ...d, sources: d.sources.map((s, j) => j === i ? src : s) }));

  const issues = (data?.sources || []).filter(s => !s.he || !s.en).length;
  const canCopy = data?.titleEn && data?.sources?.length > 0 && issues === 0;

  async function handleFile(file) {
    if (!file || file.type !== "application/pdf") { setError("Please upload a PDF."); return; }
    setError(""); setStage("extracting");

    try {
      const base64 = await new Promise((res, rej) => {
        const r = new FileReader();
        r.onload = () => res(r.result.split(",")[1]);
        r.onerror = rej;
        r.readAsDataURL(file);
      });

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 4000,
          system: SYSTEM,
          messages: [{
            role: "user",
            content: [
              { type: "document", source: { type: "base64", media_type: "application/pdf", data: base64 } },
              { type: "text", text: "Extract this session source sheet into the JSON schema provided." }
            ]
          }]
        })
      });

      const result = await response.json();
      const text = result.content?.[0]?.text || "";
      const clean = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
      setData(JSON.parse(clean));
      setStage("review");
    } catch (e) {
      setError("Extraction failed — check your file and try again.");
      setStage("upload");
    }
  }

  function copyJSON() {
    navigator.clipboard.writeText(JSON.stringify(data, null, 2));
    setCopied(true); setTimeout(() => setCopied(false), 2500);
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;700;900&family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,300&family=DM+Mono:wght@400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${T.bg}; min-height: 100vh; }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>

      <div style={{ background: T.surface, borderBottom: `1px solid ${T.border}`, padding: "14px 24px", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ fontFamily: "Frank Ruhl Libre, serif", fontSize: 20, fontWeight: 900, color: T.terra }}>בית מדרש</div>
        <div style={{ width: 1, height: 18, background: T.border }} />
        <div style={{ fontSize: 11, color: T.muted, fontFamily: "DM Mono, monospace", letterSpacing: "0.14em", textTransform: "uppercase" }}>
          Source Sheet → Session Fields
        </div>
      </div>

      <div style={{ maxWidth: 720, margin: "0 auto", padding: "36px 16px 80px" }}>

        {stage === "upload" && (
          <>
            <div style={{ textAlign: "center", marginBottom: 32 }}>
              <div style={{ fontFamily: "Fraunces, serif", fontSize: 26, fontWeight: 600, color: T.cream, marginBottom: 8 }}>Upload your source sheet</div>
              <div style={{ fontSize: 14, color: T.creamD, fontFamily: "Fraunces, serif", fontStyle: "italic", lineHeight: 1.6 }}>
                Upload the PDF you compiled. Fields will be extracted automatically for you to review.
              </div>
            </div>

            <div onClick={() => inputRef.current?.click()}
              onDragOver={e => e.preventDefault()}
              onDrop={e => { e.preventDefault(); handleFile(e.dataTransfer.files[0]); }}
              style={{ border: `2px dashed ${T.border}`, borderRadius: 16, padding: "52px 24px", textAlign: "center", cursor: "pointer", background: T.card, transition: "border-color 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.borderColor = T.terra}
              onMouseLeave={e => e.currentTarget.style.borderColor = T.border}
            >
              <div style={{ fontSize: 44, marginBottom: 14 }}>📄</div>
              <div style={{ fontFamily: "Fraunces, serif", fontSize: 18, color: T.cream, marginBottom: 6 }}>Drop your PDF here</div>
              <div style={{ fontSize: 12, color: T.muted, fontFamily: "DM Mono, monospace", marginBottom: 20 }}>or click to browse</div>
              <div style={{ display: "inline-block", background: T.terra, borderRadius: 8, padding: "9px 22px", color: T.white, fontFamily: "DM Mono, monospace", fontSize: 11, letterSpacing: "0.1em" }}>Choose file</div>
              {error && <div style={{ marginTop: 14, fontSize: 12, color: T.red, fontFamily: "DM Mono, monospace" }}>⚠ {error}</div>}
            </div>
            <input ref={inputRef} type="file" accept="application/pdf" style={{ display: "none" }} onChange={e => handleFile(e.target.files?.[0])} />

            <div style={{ marginTop: 28, display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {[["📖","Hebrew text","copied exactly as written"],["🌐","English translation","copied exactly from your sheet"],["💬","Your commentary","your contextual notes"],["🌅","Opening question","bilingual if present"],["⬡","In-depth tracks","all lenses"],["🚶","Hiluch","closing thread"]].map(([icon,label,sub]) => (
                <div key={label} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", display: "flex", gap: 10 }}>
                  <span style={{ fontSize: 16, flexShrink: 0 }}>{icon}</span>
                  <div>
                    <div style={{ fontSize: 12, color: T.cream, fontFamily: "DM Mono, monospace", marginBottom: 2 }}>{label}</div>
                    <div style={{ fontSize: 11, color: T.muted }}>{sub}</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {stage === "extracting" && (
          <div style={{ textAlign: "center", padding: "80px 0" }}>
            <div style={{ width: 40, height: 40, border: `3px solid ${T.border}`, borderTopColor: T.terra, borderRadius: "50%", margin: "0 auto 24px", animation: "spin 0.8s linear infinite" }} />
            <div style={{ fontFamily: "Fraunces, serif", fontSize: 20, color: T.cream, marginBottom: 8 }}>Reading your source sheet</div>
            <div style={{ fontSize: 12, color: T.muted, fontFamily: "DM Mono, monospace" }}>Extracting sources, questions, and structure…</div>
          </div>
        )}

        {stage === "review" && data && (
          <>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28, flexWrap: "wrap", gap: 12 }}>
              <div>
                <div style={{ fontFamily: "Fraunces, serif", fontSize: 22, fontWeight: 600, color: T.cream }}>Review & edit</div>
                <div style={{ fontSize: 11, color: T.muted, fontFamily: "DM Mono, monospace", marginTop: 3 }}>Check every field. Edit anything the extraction missed.</div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                {issues > 0 && <div style={{ fontSize: 11, color: T.red, fontFamily: "DM Mono, monospace" }}>⚠ {issues} source{issues > 1 ? "s" : ""} incomplete</div>}
                <button onClick={() => { setData(null); setStage("upload"); }} style={{ background: "transparent", border: `1px solid ${T.border}`, borderRadius: 8, padding: "8px 14px", color: T.muted, fontFamily: "DM Mono, monospace", fontSize: 11, cursor: "pointer" }}>← New upload</button>
                <button onClick={copyJSON} style={{ background: canCopy ? T.terra : "rgba(255,255,255,0.05)", border: `1px solid ${canCopy ? T.terra : T.border}`, borderRadius: 8, padding: "8px 18px", color: canCopy ? T.white : T.muted, fontFamily: "DM Mono, monospace", fontSize: 11, letterSpacing: "0.1em", cursor: canCopy ? "pointer" : "not-allowed", transition: "all 0.15s" }}>
                  {copied ? "✓ Copied!" : canCopy ? "Copy JSON" : "Fix issues first"}
                </button>
              </div>
            </div>

            <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "18px", marginBottom: 14 }}>
              <div style={{ fontSize: 10, letterSpacing: "0.18em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 14 }}>Session</div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="Title EN" value={data.titleEn} onChange={v => set("titleEn", v)} rows={1} />
                <Field label="Title HE" value={data.titleHe} onChange={v => set("titleHe", v)} rows={1} rtl />
                <Field label="Series" value={data.series} onChange={v => set("series", v)} rows={1} />
                <Field label="Primary source" value={data.primarySource} onChange={v => set("primarySource", v)} rows={1} />
              </div>
            </div>

            <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "18px", marginBottom: 14 }}>
              <div style={{ fontSize: 10, letterSpacing: "0.18em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 14 }}>Opening Question</div>
              <Field label="English" value={data.openingQuestion?.en} onChange={v => setNested("openingQuestion", "en", v)} rows={3} />
              <Field label="Hebrew" value={data.openingQuestion?.he} onChange={v => setNested("openingQuestion", "he", v)} rows={3} rtl />
            </div>

            <div style={{ marginBottom: 14 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div style={{ fontFamily: "Fraunces, serif", fontSize: 18, fontWeight: 600, color: T.cream }}>Sources</div>
                <button onClick={() => set("sources", [...(data.sources || []), { id: `src-${String.fromCharCode(97 + (data.sources?.length || 0))}`, sourceNameEn: "", sourceNameHe: "", he: "", en: "", note: "", sefaria: "" }])}
                  style={{ background: "transparent", border: `1px solid ${T.terra}`, borderRadius: 8, padding: "6px 14px", color: T.terra, fontFamily: "DM Mono, monospace", fontSize: 10, cursor: "pointer", letterSpacing: "0.1em" }}>+ Add source</button>
              </div>
              {(data.sources || []).map((src, i) => <SourceCard key={i} src={src} idx={i} onChange={updateSource} />)}
            </div>

            {data.hiluch && (
              <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "18px", marginBottom: 14 }}>
                <div style={{ fontSize: 10, letterSpacing: "0.18em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 14 }}>Hiluch</div>
                <Field label="English" value={data.hiluch?.en} onChange={v => setNested("hiluch", "en", v)} rows={4} />
                <Field label="Hebrew" value={data.hiluch?.he} onChange={v => setNested("hiluch", "he", v)} rows={4} rtl />
                <Field label="Next session preview" value={data.hiluch?.nextSession} onChange={v => setNested("hiluch", "nextSession", v)} rows={1} accent={T.muted} />
              </div>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", paddingTop: 8 }}>
              <button onClick={copyJSON} style={{ background: canCopy ? T.terra : "rgba(255,255,255,0.05)", border: `1px solid ${canCopy ? T.terra : T.border}`, borderRadius: 8, padding: "11px 26px", color: canCopy ? T.white : T.muted, fontFamily: "DM Mono, monospace", fontSize: 12, letterSpacing: "0.12em", cursor: canCopy ? "pointer" : "not-allowed", transition: "all 0.15s" }}>
                {copied ? "✓ Copied to clipboard" : canCopy ? "Copy JSON" : "Fix issues first"}
              </button>
            </div>
          </>
        )}
      </div>
    </>
  );
}
