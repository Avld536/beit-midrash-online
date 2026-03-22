import { useState, useRef, useCallback } from "react";

// ─── THEME ───────────────────────────────────────────────────────────────────
const T = {
  bg: "#0f0e0c", surface: "#1a1814", card: "#211f1b",
  border: "rgba(255,255,255,0.08)", terra: "#c9622f", terraL: "#e07a47",
  blue: "#4a9eff", gold: "#d4a843", cream: "#f0e6d0",
  creamD: "#c8b89a", white: "#faf8f4", muted: "rgba(240,230,208,0.38)",
  green: "#4caf7d", red: "#e05252",
};

// ─── EXTRACTION PROMPT ───────────────────────────────────────────────────────
// This is what gets sent to Claude to parse the raw PDF text into structured JSON.
// Claude reads Aviel's source sheet format and maps it to the SESSION schema.
const buildExtractionPrompt = (rawText) => `
You are a precise content extractor for a Jewish learning app called Beit Midrash Online.

A facilitator has uploaded a session source sheet PDF. Your job is to extract the content and return it as valid JSON matching the schema below. 

CRITICAL RULES:
1. Hebrew text: copy EXACTLY as it appears. Do not correct, paraphrase, or reorder.
2. English text: copy EXACTLY as it appears. Do not paraphrase or summarise.
3. If a field is not present in the PDF, set it to null — do not invent content.
4. Sefaria links: include if present in the PDF. Leave as null if not.
5. The "note" field is for contextual commentary written by the facilitator — copy it exactly.
6. Preserve all Hebrew characters exactly as written.

Return ONLY valid JSON. No explanation, no markdown, no preamble.

SCHEMA:
{
  "titleEn": string,
  "titleHe": string | null,
  "series": string | null,
  "primarySource": string | null,
  "timing": string[] | null,
  "openingQuestion": { "en": string, "he": string | null },
  "framing": { "en": string, "he": string | null, "bigQuestion": string | null },
  "sources": [
    {
      "id": string,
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
  "chavrutaQuestions": [
    { "n": string, "labelEn": string, "bullets": string[] }
  ] | null,
  "hiluch": { "en": string, "he": string | null, "nextSession": string | null } | null,
  "deeperExploration": [{ "title": string, "url": string }] | null
}

Here is the raw PDF text to extract from:

---
${rawText}
---
`;

// ─── FIELD EDITOR ────────────────────────────────────────────────────────────
function FieldEditor({ label, value, onChange, multiline = false, hebrew = false, hint = null }) {
  const isRtl = hebrew || (typeof value === "string" && /[\u0590-\u05FF]/.test(value?.slice(0, 20)));
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 5 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.18em", color: T.terra, fontFamily: "DM Mono, monospace", textTransform: "uppercase" }}>{label}</div>
        {hint && <div style={{ fontSize: 10, color: T.muted, fontFamily: "DM Mono, monospace" }}>{hint}</div>}
      </div>
      {multiline ? (
        <textarea
          value={value || ""}
          onChange={e => onChange(e.target.value)}
          dir={isRtl ? "rtl" : "ltr"}
          style={{
            width: "100%", minHeight: 80, background: "rgba(255,255,255,0.04)",
            border: `1px solid ${value ? T.border : T.red + "66"}`,
            borderRadius: 8, padding: "10px 12px", color: T.cream,
            fontFamily: hebrew ? "Frank Ruhl Libre, serif" : "DM Mono, monospace",
            fontSize: hebrew ? 17 : 12, resize: "vertical", outline: "none",
            boxSizing: "border-box", lineHeight: 1.7,
          }}
        />
      ) : (
        <input
          value={value || ""}
          onChange={e => onChange(e.target.value)}
          dir={isRtl ? "rtl" : "ltr"}
          style={{
            width: "100%", background: "rgba(255,255,255,0.04)",
            border: `1px solid ${value ? T.border : T.red + "66"}`,
            borderRadius: 8, padding: "10px 12px", color: T.cream,
            fontFamily: hebrew ? "Frank Ruhl Libre, serif" : "DM Mono, monospace",
            fontSize: hebrew ? 16 : 12, outline: "none", boxSizing: "border-box",
          }}
        />
      )}
    </div>
  );
}

// ─── SOURCE REVIEW CARD ──────────────────────────────────────────────────────
function SourceReviewCard({ source, index, onChange, onRemove }) {
  const [open, setOpen] = useState(true);
  const update = (field, val) => onChange(index, { ...source, [field]: val });

  return (
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, marginBottom: 12, overflow: "hidden" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", cursor: "pointer", borderBottom: open ? `1px solid ${T.border}` : "none" }}
        onClick={() => setOpen(o => !o)}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 26, height: 26, borderRadius: 6, background: T.terra, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Fraunces, serif", fontSize: 12, fontWeight: 900, color: T.white }}>{source.id || index + 1}</div>
          <div>
            <div style={{ fontSize: 13, color: T.cream, fontFamily: "DM Mono, monospace" }}>{source.sourceNameEn || <span style={{ color: T.red }}>No citation</span>}</div>
            {source.sourceNameHe && <div style={{ fontSize: 12, color: T.creamD, fontFamily: "Frank Ruhl Libre, serif", direction: "rtl" }}>{source.sourceNameHe}</div>}
          </div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {/* Integrity check */}
          <div style={{ fontSize: 10, fontFamily: "DM Mono, monospace", color: source.he && source.en ? T.green : T.red }}>
            {source.he && source.en ? "✓ HE + EN" : "⚠ incomplete"}
          </div>
          <button onClick={e => { e.stopPropagation(); onRemove(index); }} style={{ background: "transparent", border: "none", color: T.muted, cursor: "pointer", fontSize: 16, padding: "2px 6px" }}>×</button>
          <div style={{ color: T.muted, fontSize: 14, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>↓</div>
        </div>
      </div>

      {open && (
        <div style={{ padding: "18px" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            <FieldEditor label="Citation (English)" value={source.sourceNameEn} onChange={v => update("sourceNameEn", v)} />
            <FieldEditor label="Citation (Hebrew)" value={source.sourceNameHe} onChange={v => update("sourceNameHe", v)} hebrew />
          </div>

          {/* The critical fields — full text */}
          <div style={{ background: "rgba(201,98,47,0.05)", border: `1px solid ${T.terra}33`, borderRadius: 8, padding: "14px", marginBottom: 12 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.18em", color: T.terra, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 10 }}>
              Hebrew Source Text — Full Original
              {!source.he && <span style={{ color: T.red, marginLeft: 8 }}>⚠ REQUIRED</span>}
            </div>
            <textarea
              value={source.he || ""}
              onChange={e => update("he", e.target.value)}
              placeholder="Paste full Hebrew text here — exactly as it appears in the original source"
              dir="rtl"
              style={{
                width: "100%", minHeight: 100, background: "rgba(255,255,255,0.03)",
                border: `1px solid ${source.he ? "rgba(201,98,47,0.3)" : T.red + "88"}`,
                borderRadius: 6, padding: "12px 14px", color: T.cream,
                fontFamily: "Frank Ruhl Libre, serif", fontSize: 19,
                resize: "vertical", outline: "none", boxSizing: "border-box", lineHeight: 1.8,
              }}
            />
          </div>

          <div style={{ background: "rgba(74,158,255,0.05)", border: `1px solid ${T.blue}33`, borderRadius: 8, padding: "14px", marginBottom: 12 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.18em", color: T.blue, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 10 }}>
              English Translation — Full Accurate Text
              {!source.en && <span style={{ color: T.red, marginLeft: 8 }}>⚠ REQUIRED</span>}
            </div>
            <textarea
              value={source.en || ""}
              onChange={e => update("en", e.target.value)}
              placeholder="Paste full English translation here — as it appears in your source sheet"
              style={{
                width: "100%", minHeight: 80, background: "rgba(255,255,255,0.03)",
                border: `1px solid ${source.en ? "rgba(74,158,255,0.3)" : T.red + "88"}`,
                borderRadius: 6, padding: "12px 14px", color: T.cream,
                fontFamily: "Fraunces, serif", fontStyle: "italic", fontSize: 15,
                resize: "vertical", outline: "none", boxSizing: "border-box", lineHeight: 1.7,
              }}
            />
          </div>

          <FieldEditor label="Contextual Note (your commentary)" value={source.note} onChange={v => update("note", v)} multiline hint="What you wrote to contextualise this source" />
          <FieldEditor label="Sefaria link (optional)" value={source.sefaria} onChange={v => update("sefaria", v)} hint="Optional — for participants who want to read more" />
        </div>
      )}
    </div>
  );
}

// ─── REVIEW PANEL ─────────────────────────────────────────────────────────────
function ReviewPanel({ extracted, onUpdate, onPublish, onBack }) {
  const [data, setData] = useState(extracted);
  const set = (field, val) => setData(d => ({ ...d, [field]: val }));
  const setNested = (field, subfield, val) => setData(d => ({ ...d, [field]: { ...d[field], [subfield]: val } }));

  const updateSource = (idx, updated) => setData(d => ({ ...d, sources: d.sources.map((s, i) => i === idx ? updated : s) }));
  const removeSource = (idx) => setData(d => ({ ...d, sources: d.sources.filter((_, i) => i !== idx) }));
  const addSource = () => setData(d => ({ ...d, sources: [...(d.sources || []), { id: `src-${(d.sources?.length || 0) + 1}`, sourceNameEn: "", sourceNameHe: "", he: "", en: "", note: "", sefaria: "" }] }));

  const integrityIssues = (data.sources || []).filter(s => !s.he || !s.en).length;
  const canPublish = data.titleEn && data.sources?.length > 0 && integrityIssues === 0;

  return (
    <div style={{ maxWidth: 780, margin: "0 auto", padding: "0 16px 80px" }}>
      {/* Top bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 0 28px", gap: 12, flexWrap: "wrap" }}>
        <div>
          <button onClick={onBack} style={{ background: "transparent", border: "none", color: T.muted, cursor: "pointer", fontFamily: "DM Mono, monospace", fontSize: 11, letterSpacing: "0.1em", padding: "4px 0", marginBottom: 6 }}>← Back</button>
          <div style={{ fontFamily: "Fraunces, serif", fontSize: 24, fontWeight: 600, color: T.cream }}>Review & Edit Session</div>
          <div style={{ fontSize: 11, color: T.muted, fontFamily: "DM Mono, monospace", marginTop: 3 }}>Review everything extracted from your source sheet. Edit any field before publishing.</div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
          {integrityIssues > 0 && (
            <div style={{ background: "rgba(224,82,82,0.1)", border: `1px solid ${T.red}44`, borderRadius: 8, padding: "8px 14px", fontSize: 11, color: T.red, fontFamily: "DM Mono, monospace" }}>
              ⚠ {integrityIssues} source{integrityIssues > 1 ? "s" : ""} missing Hebrew or English
            </div>
          )}
          <button onClick={() => canPublish && onPublish(data)} style={{
            background: canPublish ? T.terra : "rgba(255,255,255,0.06)",
            border: `1px solid ${canPublish ? T.terra : T.border}`,
            borderRadius: 8, padding: "10px 22px", color: canPublish ? T.white : T.muted,
            fontFamily: "DM Mono, monospace", fontSize: 12, letterSpacing: "0.1em",
            cursor: canPublish ? "pointer" : "not-allowed", transition: "all 0.15s",
          }}>
            {canPublish ? "✓ Publish Session" : "Complete all fields first"}
          </button>
        </div>
      </div>

      {/* Session identity */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "20px", marginBottom: 20 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 14 }}>Session Identity</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <FieldEditor label="Title (English)" value={data.titleEn} onChange={v => set("titleEn", v)} />
          <FieldEditor label="Title (Hebrew)" value={data.titleHe} onChange={v => set("titleHe", v)} hebrew />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
          <FieldEditor label="Series" value={data.series} onChange={v => set("series", v)} />
          <FieldEditor label="Primary Source" value={data.primarySource} onChange={v => set("primarySource", v)} />
        </div>
      </div>

      {/* Opening question */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "20px", marginBottom: 20 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 14 }}>Opening Question</div>
        <FieldEditor label="English" value={data.openingQuestion?.en} onChange={v => setNested("openingQuestion", "en", v)} multiline />
        <FieldEditor label="Hebrew" value={data.openingQuestion?.he} onChange={v => setNested("openingQuestion", "he", v)} multiline hebrew />
      </div>

      {/* Framing */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "20px", marginBottom: 20 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 14 }}>Topic Framing</div>
        <FieldEditor label="Framing paragraph (English)" value={data.framing?.en} onChange={v => setNested("framing", "en", v)} multiline />
        <FieldEditor label="Big question" value={data.framing?.bigQuestion} onChange={v => setNested("framing", "bigQuestion", v)} multiline />
      </div>

      {/* Sources — the most important section */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
          <div>
            <div style={{ fontFamily: "Fraunces, serif", fontSize: 20, fontWeight: 600, color: T.cream }}>Sources</div>
            <div style={{ fontSize: 11, color: T.muted, fontFamily: "DM Mono, monospace", marginTop: 2 }}>
              Every source must have full Hebrew text and full English translation from your sheet
            </div>
          </div>
          <button onClick={addSource} style={{ background: "transparent", border: `1px solid ${T.terra}`, borderRadius: 8, padding: "8px 14px", color: T.terra, fontFamily: "DM Mono, monospace", fontSize: 11, cursor: "pointer", letterSpacing: "0.08em" }}>
            + Add Source
          </button>
        </div>
        {(data.sources || []).map((src, i) => (
          <SourceReviewCard key={i} source={src} index={i} onChange={updateSource} onRemove={removeSource} />
        ))}
        {(!data.sources || data.sources.length === 0) && (
          <div style={{ background: T.card, border: `1px dashed ${T.red}44`, borderRadius: 12, padding: "32px", textAlign: "center", color: T.muted, fontFamily: "DM Mono, monospace", fontSize: 12 }}>
            No sources extracted. Add them manually or re-upload your source sheet.
          </div>
        )}
      </div>

      {/* In-depth tracks */}
      {data.inDepthTracks?.length > 0 && (
        <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "20px", marginBottom: 20 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 14 }}>In-Depth Tracks</div>
          {data.inDepthTracks.map((track, i) => (
            <div key={i} style={{ borderBottom: i < data.inDepthTracks.length - 1 ? `1px solid ${T.border}` : "none", paddingBottom: 14, marginBottom: 14 }}>
              <div style={{ display: "grid", gridTemplateColumns: "80px 1fr", gap: 12, marginBottom: 8 }}>
                <FieldEditor label="Track ID" value={track.id} onChange={v => { const t = [...data.inDepthTracks]; t[i] = { ...t[i], id: v }; set("inDepthTracks", t); }} />
                <FieldEditor label="Lens" value={track.lens} onChange={v => { const t = [...data.inDepthTracks]; t[i] = { ...t[i], lens: v }; set("inDepthTracks", t); }} />
              </div>
              <FieldEditor label="Title" value={track.titleEn} onChange={v => { const t = [...data.inDepthTracks]; t[i] = { ...t[i], titleEn: v }; set("inDepthTracks", t); }} />
              <FieldEditor label="Description" value={track.descEn} onChange={v => { const t = [...data.inDepthTracks]; t[i] = { ...t[i], descEn: v }; set("inDepthTracks", t); }} multiline />
            </div>
          ))}
        </div>
      )}

      {/* Hiluch */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "20px", marginBottom: 20 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 14 }}>Hiluch — Closing Thread</div>
        <FieldEditor label="Thread (English)" value={data.hiluch?.en} onChange={v => setNested("hiluch", "en", v)} multiline />
        <FieldEditor label="Thread (Hebrew)" value={data.hiluch?.he} onChange={v => setNested("hiluch", "he", v)} multiline hebrew />
        <FieldEditor label="Next session preview" value={data.hiluch?.nextSession} onChange={v => setNested("hiluch", "nextSession", v)} />
      </div>

      {/* Media slots */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "20px", marginBottom: 20 }}>
        <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 14 }}>
          Media — Add After Export from NotebookLM
        </div>
        <FieldEditor label="Podcast audio URL (NotebookLM export)" value={data.audioUrl} onChange={v => set("audioUrl", v)} hint="Google Drive / SoundCloud / direct MP3 link" />
        <FieldEditor label="Video URL (YouTube embed or Drive)" value={data.videoUrl} onChange={v => set("videoUrl", v)} hint="Use youtube.com/embed/... format" />
      </div>

      {/* Publish */}
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 12, paddingTop: 8 }}>
        {!canPublish && (
          <div style={{ fontSize: 12, color: T.muted, fontFamily: "DM Mono, monospace", alignSelf: "center" }}>
            {integrityIssues > 0 ? `Fix ${integrityIssues} source issue${integrityIssues > 1 ? "s" : ""} first` : "Fill required fields to publish"}
          </div>
        )}
        <button onClick={() => canPublish && onPublish(data)} style={{
          background: canPublish ? T.terra : "rgba(255,255,255,0.06)",
          border: `1px solid ${canPublish ? T.terra : T.border}`,
          borderRadius: 8, padding: "12px 28px", color: canPublish ? T.white : T.muted,
          fontFamily: "DM Mono, monospace", fontSize: 12, letterSpacing: "0.12em",
          cursor: canPublish ? "pointer" : "not-allowed", transition: "all 0.15s",
        }}>
          {canPublish ? "✓ Publish Session" : "Complete all fields first"}
        </button>
      </div>
    </div>
  );
}

// ─── UPLOAD SCREEN ───────────────────────────────────────────────────────────
function UploadScreen({ onExtracted }) {
  const [dragOver, setDragOver] = useState(false);
  const [status, setStatus] = useState("idle"); // idle | reading | extracting | done | error
  const [errorMsg, setErrorMsg] = useState("");
  const [progress, setProgress] = useState("");
  const inputRef = useRef(null);

  const processFile = useCallback(async (file) => {
    if (!file || file.type !== "application/pdf") {
      setStatus("error"); setErrorMsg("Please upload a PDF file."); return;
    }

    setStatus("reading"); setProgress("Reading your source sheet...");

    // Read PDF as base64
    const base64 = await new Promise((res, rej) => {
      const reader = new FileReader();
      reader.onload = () => res(reader.result.split(",")[1]);
      reader.onerror = () => rej(new Error("Could not read file"));
      reader.readAsDataURL(file);
    });

    setStatus("extracting"); setProgress("Extracting sources and content...");

    try {
      // Send to Claude for extraction
      const res = await fetch("https://api.anthropic.com/v1/messages", {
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
          messages: [{
            role: "user",
            content: [
              {
                type: "document",
                source: { type: "base64", media_type: "application/pdf", data: base64 }
              },
              {
                type: "text",
                text: buildExtractionPrompt("")
              }
            ]
          }]
        })
      });

      const data = await res.json();
      const raw = data.content?.[0]?.text || "";

      // Parse the JSON response
      let parsed;
      try {
        const clean = raw.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
        parsed = JSON.parse(clean);
      } catch {
        throw new Error("Could not parse the extracted content. Try again.");
      }

      setStatus("done");
      onExtracted(parsed);

    } catch (err) {
      setStatus("error");
      setErrorMsg(err.message || "Something went wrong. Please try again.");
    }
  }, [onExtracted]);

  const onDrop = useCallback((e) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  }, [processFile]);

  return (
    <div style={{ maxWidth: 560, margin: "0 auto", padding: "40px 16px" }}>
      <div style={{ textAlign: "center", marginBottom: 36 }}>
        <div style={{ fontFamily: "Frank Ruhl Libre, serif", fontSize: 32, fontWeight: 900, color: T.cream, marginBottom: 6 }}>
          Upload Source Sheet
        </div>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: 16, fontStyle: "italic", color: T.creamD, lineHeight: 1.6 }}>
          Upload your compiled PDF source sheet.<br/>
          We'll extract the sources and session structure for you to review.
        </div>
      </div>

      {/* Drop zone */}
      {(status === "idle" || status === "error") && (
        <div
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          style={{
            border: `2px dashed ${dragOver ? T.terra : T.border}`,
            borderRadius: 16, padding: "48px 24px", textAlign: "center",
            background: dragOver ? `${T.terra}0a` : T.card,
            cursor: "pointer", transition: "all 0.18s",
          }}
        >
          <div style={{ fontSize: 40, marginBottom: 12 }}>📄</div>
          <div style={{ fontFamily: "Fraunces, serif", fontSize: 18, color: T.cream, marginBottom: 6 }}>
            Drop your source sheet here
          </div>
          <div style={{ fontSize: 12, color: T.muted, fontFamily: "DM Mono, monospace", marginBottom: 16 }}>
            PDF format · Your compiled session document
          </div>
          <div style={{ display: "inline-block", background: T.terra, borderRadius: 8, padding: "8px 20px", color: T.white, fontFamily: "DM Mono, monospace", fontSize: 11, letterSpacing: "0.1em" }}>
            Browse files
          </div>
          {status === "error" && (
            <div style={{ marginTop: 14, fontSize: 12, color: T.red, fontFamily: "DM Mono, monospace" }}>⚠ {errorMsg}</div>
          )}
          <input ref={inputRef} type="file" accept="application/pdf" style={{ display: "none" }}
            onChange={e => { const f = e.target.files?.[0]; if (f) processFile(f); }} />
        </div>
      )}

      {/* Processing state */}
      {(status === "reading" || status === "extracting") && (
        <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 16, padding: "48px 24px", textAlign: "center" }}>
          <div style={{ display: "flex", justifyContent: "center", gap: 6, marginBottom: 18 }}>
            {[0,1,2].map(i => (
              <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: T.terra, animation: `typingDot 1.2s ease-in-out ${i * 0.2}s infinite` }}/>
            ))}
          </div>
          <div style={{ fontFamily: "Fraunces, serif", fontSize: 18, color: T.cream, marginBottom: 6 }}>
            {status === "reading" ? "Reading your source sheet" : "Extracting sources"}
          </div>
          <div style={{ fontSize: 12, color: T.muted, fontFamily: "DM Mono, monospace" }}>{progress}</div>
        </div>
      )}

      {/* What gets extracted */}
      {status === "idle" && (
        <div style={{ marginTop: 28 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.muted, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 12, textAlign: "center" }}>
            What gets extracted from your PDF
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
            {[
              ["📖","Full Hebrew text","copied exactly as written"],
              ["🌐","English translation","copied exactly from your sheet"],
              ["💬","Your commentary","contextual notes you wrote"],
              ["🌅","Opening question","bilingual if present"],
              ["📜","Topic framing","your framing paragraph"],
              ["🚶","Hiluch","closing thread"],
              ["⬡","In-depth tracks","all four lenses"],
              ["🔗","Sefaria links","if included in your sheet"],
            ].map(([icon, label, sub]) => (
              <div key={label} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 12px", display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ fontSize: 16, flexShrink: 0 }}>{icon}</span>
                <div>
                  <div style={{ fontSize: 12, color: T.cream, fontFamily: "DM Mono, monospace", marginBottom: 2 }}>{label}</div>
                  <div style={{ fontSize: 11, color: T.muted }}>{sub}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── SUCCESS SCREEN ──────────────────────────────────────────────────────────
function SuccessScreen({ session, onAddAnother }) {
  const output = JSON.stringify(session, null, 2);
  const [copied, setCopied] = useState(false);

  const copy = () => {
    navigator.clipboard.writeText(output);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div style={{ maxWidth: 680, margin: "0 auto", padding: "40px 16px" }}>
      <div style={{ textAlign: "center", marginBottom: 36 }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>✓</div>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: 28, fontWeight: 600, color: T.cream, marginBottom: 8 }}>
          Session Ready
        </div>
        <div style={{ fontSize: 14, color: T.creamD, fontFamily: "Fraunces, serif", fontStyle: "italic" }}>
          "{session.titleEn}" has been extracted and reviewed.
        </div>
      </div>

      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, overflow: "hidden", marginBottom: 20 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "12px 16px", borderBottom: `1px solid ${T.border}` }}>
          <div style={{ fontSize: 10, letterSpacing: "0.18em", color: T.terra, fontFamily: "DM Mono, monospace", textTransform: "uppercase" }}>
            Session JSON — paste into SESSION_DATABASE
          </div>
          <button onClick={copy} style={{ background: copied ? T.green : "transparent", border: `1px solid ${copied ? T.green : T.border}`, borderRadius: 6, padding: "5px 12px", color: copied ? T.white : T.muted, fontFamily: "DM Mono, monospace", fontSize: 10, cursor: "pointer", transition: "all 0.15s", letterSpacing: "0.1em" }}>
            {copied ? "✓ Copied" : "Copy JSON"}
          </button>
        </div>
        <pre style={{ padding: "16px", fontSize: 11, color: T.creamD, fontFamily: "DM Mono, monospace", overflowX: "auto", maxHeight: 320, margin: 0, lineHeight: 1.6 }}>
          {output}
        </pre>
      </div>

      <div style={{ background: "rgba(76,175,125,0.08)", border: `1px solid ${T.green}33`, borderRadius: 12, padding: "18px 20px", marginBottom: 24 }}>
        <div style={{ fontSize: 12, color: T.green, fontFamily: "DM Mono, monospace", lineHeight: 1.7 }}>
          <strong>Next steps:</strong><br/>
          1. Copy the JSON above<br/>
          2. Paste it into the SESSION_DATABASE array in the app<br/>
          3. Add your NotebookLM audio/video links in the media fields<br/>
          4. Run npm run build → upload to Google Cloud Storage
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
        <button onClick={onAddAnother} style={{ background: "transparent", border: `1px solid ${T.terra}`, borderRadius: 8, padding: "10px 22px", color: T.terra, fontFamily: "DM Mono, monospace", fontSize: 12, cursor: "pointer", letterSpacing: "0.1em" }}>
          + Upload another session
        </button>
      </div>
    </div>
  );
}

// ─── MAIN ADMIN APP ──────────────────────────────────────────────────────────
export default function AdminApp() {
  const [screen, setScreen] = useState("upload"); // upload | review | success
  const [extracted, setExtracted] = useState(null);
  const [published, setPublished] = useState(null);

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@400;700;900&family=Fraunces:ital,opsz,wght@0,9..144,600;1,9..144,300&family=DM+Mono:wght@300;400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${T.bg}; min-height: 100vh; }
        ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: ${T.terra}44; border-radius: 4px; }
        @keyframes typingDot { 0%,80%,100%{transform:scale(0.6);opacity:0.4;} 40%{transform:scale(1);opacity:1;} }
      `}</style>

      {/* Header */}
      <div style={{ background: T.surface, borderBottom: `1px solid ${T.border}`, padding: "14px 24px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 50 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ fontFamily: "Frank Ruhl Libre, serif", fontSize: 20, fontWeight: 900, color: T.terra }}>בית מדרש</div>
          <div style={{ width: 1, height: 20, background: T.border }}/>
          <div style={{ fontSize: 11, color: T.muted, fontFamily: "DM Mono, monospace", letterSpacing: "0.14em", textTransform: "uppercase" }}>Session Admin</div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          {["upload","review","publish"].map((s, i) => (
            <div key={s} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <div style={{
                width: 22, height: 22, borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 10, fontFamily: "DM Mono, monospace", fontWeight: "bold",
                background: screen === s ? T.terra : (screen === "review" && s === "upload") || screen === "success" ? T.green : "transparent",
                border: `1px solid ${screen === s ? T.terra : T.border}`,
                color: screen === s || (screen === "review" && s === "upload") || screen === "success" ? T.white : T.muted,
              }}>
                {(screen === "review" && s === "upload") || screen === "success" ? "✓" : i + 1}
              </div>
              <div style={{ fontSize: 10, color: screen === s ? T.terra : T.muted, fontFamily: "DM Mono, monospace", textTransform: "uppercase", letterSpacing: "0.1em" }}>
                {s === "upload" ? "Upload" : s === "review" ? "Review" : "Publish"}
              </div>
              {i < 2 && <div style={{ width: 16, height: 1, background: T.border, marginLeft: 2 }}/>}
            </div>
          ))}
        </div>
      </div>

      {/* Screens */}
      {screen === "upload" && (
        <UploadScreen onExtracted={data => { setExtracted(data); setScreen("review"); }} />
      )}
      {screen === "review" && extracted && (
        <ReviewPanel
          extracted={extracted}
          onBack={() => setScreen("upload")}
          onPublish={data => { setPublished(data); setScreen("success"); }}
        />
      )}
      {screen === "success" && published && (
        <SuccessScreen
          session={published}
          onAddAnother={() => { setExtracted(null); setPublished(null); setScreen("upload"); }}
        />
      )}
    </>
  );
}
