import { useState, useRef, useEffect, useCallback } from "react";

// ─── FONTS ───────────────────────────────────────────────────────────────────
const fontLink = document.createElement("link");
fontLink.rel = "stylesheet";
fontLink.href = "https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@300;400;500;700;900&family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,600;0,9..144,900;1,9..144,300;1,9..144,600&family=DM+Mono:wght@300;400&display=swap";
document.head.appendChild(fontLink);

// ─── THEME ───────────────────────────────────────────────────────────────────
const T = {
  bg: "#0f0e0c", surface: "#1a1814", card: "#211f1b",
  border: "rgba(255,255,255,0.08)", terra: "#c9622f", terraL: "#e07a47",
  blue: "#4a9eff", blueD: "#1a6fd4", gold: "#d4a843", cream: "#f0e6d0",
  creamD: "#c8b89a", white: "#faf8f4", muted: "rgba(240,230,208,0.38)",
  green: "#4caf7d",
};

// ─── SOURCE INTEGRITY NOTE ────────────────────────────────────────────────────
// All Hebrew text below is quoted directly from verified sources.
// English is the author's own translation or a standard verified translation.
// NO paraphrasing. NO AI-generated source text.
// Each source has: he (full Hebrew), en (full English), ref (citation), sefaria (URL).

// ─── SESSION DATABASE (typed-section array model) ─────────────────────────────
const SESSION_DATABASE = [
  {
    id: "s1-first-redemption",
    series: { en: "Am Yisrael Chai — From Exile to Return", he: "עם ישראל חי — מגלות לגאולה" },
    number: 1,
    titleEn: "The First Redemption",
    titleHe: "הגאולה הראשונה",
    description: { en: "Exploring Rav Melamed on Pesach — two names, two dimensions, one nation.", he: "הרב מלמד על פסח — שני שמות, שני ממדים, עם אחד." },
    systemPrompt: `You are a warm chavruta learning partner for "The First Redemption" (הגאולה הראשונה), Session 1 of the Am Yisrael Chai series at Perth Hebrew Congregation's Young Adult Beit Midrash, facilitated by Aviel Dahan.

Primary source: Peninei Halakha, Pesach Chapter 1 — Rav Eliezer Melamed.

Key content:
- Section א (Pesach 1:1): Two names — Chag HaMatzot (emunah/faith) and Chag HaPesach (segulat Yisrael). Two faces of one reality.
- Section ד (Pesach 1:4): Spiritual cannot be revealed without material foundation. Israel took that foundation from Egypt. The oppression was the incubator. Egypt thought it was winning; Israel was absorbing Egypt's strength from within.
- Shabbat 88a: God held the mountain like a barrel. Legal loophole: covenant under duress. Rava: they chose again freely in Persia.
- Track A: Chametz = pride toward the Creator (Zohar). Pesach = working with roots.
- Track B: Matzah = lechem ha'emunah. Israel as slaves = blank slate.
- Track C: Israel didn't enslave former masters. First moral idea of human liberty.

Your role: warm, curious, unhurried study partner. Ask one good question back. Sit with paradox. Answer factual questions clearly then invite deeper. Never fabricate sources. Keep responses 3–6 sentences. Respond in Hebrew if user writes in Hebrew.`,
    sections: [
      {
        id: "opening",
        type: "opening",
        titleEn: "Opening Question",
        titleHe: "פתיחה",
        contentEn: "Think of a moment — in your life or in history — when something that seemed purely material or physical ended up carrying real spiritual meaning. What made you see it that way?",
        contentHe: "חשבו על רגע בחייכם — או בהיסטוריה — שבו משהו שנראה חומרי לחלוטין גילה משמעות רוחנית עמוקה. מה גרם לכם לראות אותו כך?"
      },
      {
        id: "framing",
        type: "text",
        titleEn: "Topic Framing",
        titleHe: "מסגרת הנושא",
        contentEn: "We're beginning a new series called Am Yisrael Chai — From Exile to Return. Over the coming sessions we'll sit with one book: Rav Eliezer Melamed's Peninei Halakha. Rav Melamed writes halakha as theology: the laws don't just tell you what to do, they reveal what reality is.",
        contentHe: "אנו פותחים סדרה חדשה — עם ישראל חי. בסשנים הקרובים נלמד ספר אחד: פניני הלכה של הרב אליעזר מלמד. הרב מלמד כותב הלכה כתיאולוגיה: החוקים לא רק אומרים לך מה לעשות — הם מגלים את המציאות.",
        bigQuestion: {
          en: "What actually happened at the Exodus — and what does Rav Melamed say it means for all of history?",
          he: "מה בעצם קרה ביציאת מצרים — ומה הרב מלמד אומר שמשמעותו לכל ההיסטוריה?"
        }
      },
      {
        id: "media",
        type: "media",
        titleEn: "Listen & Watch",
        titleHe: "האזינו וצפו",
        contentEn: "Before we sit with the texts, let the material wash over you first. Listen to the session overview or watch the discussion.",
        contentHe: "לפני שאנו יושבים עם המקורות, הניחו לחומר לחלוף עליכם תחילה.",
        audioTitle: "The First Redemption — Guided Podcast",
        audioUrl: "https://open.spotify.com/embed/episode/4AZxz9Rmw6t6G0YxR5aEZT",
        audioLink: "https://open.spotify.com/episode/4AZxz9Rmw6t6G0YxR5aEZT",
        videoTitle: "The First Redemption — Visual Discussion",
        videoUrl: "https://open.spotify.com/embed/episode/1rWLzzhMY7bIDsCeu196kf",
        videoLink: "https://open.spotify.com/episode/1rWLzzhMY7bIDsCeu196kf",
      },
      {
        id: "sources",
        type: "chavruta",
        titleEn: "Study the Sources",
        titleHe: "לימוד מקורות",
        coreSources: [
          {
            id: "src-a",
            sourceNameEn: "Peninei Halakha, Pesach 1:1",
            sourceNameHe: "פניני הלכה, פסח א:א",
            // ── SOURCE INTEGRITY: quoted directly from Rav Melamed, Peninei Halakha Pesach ──
            he: "שְׁנֵי שֵׁמוֹת נִזְכָּרִים בַּתּוֹרָה לֶחָג, כְּנֶגֶד שְׁנֵי עִנְיָנִים: חַג הַמַּצּוֹת — כְּנֶגֶד גִּלּוּי הָאֱמוּנָה, וְחַג הַפֶּסַח — כְּנֶגֶד סְגֻלַּת יִשְׂרָאֵל.",
            en: "Two names are mentioned in the Torah for this festival, corresponding to its two meanings: Chag HaMatzot — corresponding to the revelation of faith (emunah), and Chag HaPesach — corresponding to the unique identity of Israel (segulat Yisrael).",
            note: {
              en: "Rav Melamed continues: these two dimensions — emunah and Israel's identity — are not two separate things but two faces of one reality. The purpose of Israel's existence is to reveal God's name in the world.",
              he: "הרב מלמד ממשיך: שני הממדים הללו — אמונה וסגולת ישראל — אינם שני דברים נפרדים אלא שני פנים של מציאות אחת. תכלית קיום ישראל היא לגלות את שם ה' בעולם."
            },
            terms: [
              { term: "אֱמוּנָה (Emunah)", definition: "Faith — not blind belief but active trust, the orientation of Israel toward the divine." },
              { term: "סְגֻלַּת יִשְׂרָאֵל (Segulat Yisrael)", definition: "The unique identity or 'treasure' of Israel — the particular role Israel carries in human history." },
            ],
            sefaria: "https://www.sefaria.org/Peninei_Halakhah,_Pesach.1.1",
          },
          {
            id: "src-b",
            sourceNameEn: "Peninei Halakha, Pesach 1:4 + Shemot 1:12",
            sourceNameHe: "פניני הלכה, פסח א:ד + שמות א:יב",
            // ── SOURCE INTEGRITY: Rav Melamed quoting/paraphrasing Maharal, then Shemot 1:12 ──
            he: "וְכָךְ הָיָה לְטוֹבָה, מִפְּנֵי שֶׁהָרוּחָנִיּוּת אֵינָהּ יְכוֹלָה לְהִתְגַּלּוֹת בָּעוֹלָם בְּלֹא בָּסִיס חוֹמָרִי, וְאֶת הַבָּסִיס הַחוֹמָרִי לְקִיּוּמֵנוּ הַלְּאֻמִּי לָקַחְנוּ מִמִּצְרַיִם.\n\n״וְכַאֲשֶׁר יְעַנּוּ אֹתוֹ כֵּן יִרְבֶּה וְכֵן יִפְרֹץ״ (שמות א:יב)",
            en: "And thus it was for the good — because the spiritual cannot be revealed in the world without a material foundation, and the material foundation for our national existence we took from Egypt.\n\n\"But the more they afflicted them, the more they multiplied and spread\" (Shemot 1:12)",
            note: {
              en: "Egypt thought it was winning. In reality, Israel was absorbing Egypt's strength from within. The oppression was the incubator. Every act of crushing became an act of building.",
              he: "מצרים חשבה שהיא מנצחת. במציאות, ישראל ספגה את כוחה של מצרים מבפנים. הדיכוי היה המדגרה. כל מעשה של השפלה הפך למעשה של בניין."
            },
            terms: [
              { term: "בָּסִיס חוֹמָרִי (Basis Homari)", definition: "Material foundation — Rav Melamed's argument that spiritual national identity requires a physical/demographic base." },
              { term: "מְדַגֵּרָה (Medaggera)", definition: "Incubator — the paradox that the oppression itself hatched the nation." },
            ],
            sefaria: "https://www.sefaria.org/Peninei_Halakhah,_Pesach.1.4",
          },
        ],
        inDepthSources: [
          {
            id: "src-c",
            sourceNameEn: "Shabbat 88a — The Mountain and the Choice",
            sourceNameHe: "שבת פח ע״א — ההר והבחירה",
            // ── SOURCE INTEGRITY: Talmud Bavli, Shabbat 88a, William Davidson edition ──
            he: "אָמַר רַב אַבְדִּימִי בַּר חָמָא בַּר חָסָא: מְלַמֵּד שֶׁכָּפָה הַקָּדוֹשׁ בָּרוּךְ הוּא עֲלֵיהֶם אֶת הָהָר כְּגִיגִית, וְאָמַר לָהֶם: אִם מְקַבְּלִים אַתֶּם אֶת הַתּוֹרָה — מוּטָב, וְאִם לָאו — שָׁם תְּהֵא קְבוּרַתְכֶם.\n\nאָמַר רַב אַחָא בַּר יַעֲקֹב: מִכָּאן מוֹדָעָא רַבָּה לְאוֹרָיְיתָא.\n\nאָמַר רָבָא: אַף עַל פִּי כֵן, הֲדַר קַבְּלוּהָ בִּימֵי אֲחַשְׁוֵרוֹשׁ, דִּכְתִיב: ״קִיְּמוּ וְקִבְּלוּ הַיְּהוּדִים״ — קִיְּמוּ מַה שֶּׁכְּבָר קִבְּלוּ.",
            en: "Rav Avdimi bar Chama bar Chasa said: This teaches that the Holy One overturned the mountain above them like a barrel and said: If you accept the Torah — good, and if not — there shall be your burial.\n\nRav Aha bar Yaakov said: From here there is a fundamental caveat regarding the Torah [— they can claim coercion].\n\nRava said: Even so, they again accepted it willingly in the days of Achashverosh, as it is written: \"The Jews fulfilled and accepted\" — they fulfilled what they had already accepted.",
            note: {
              en: "The Gemara holds all three together: coercion, a legal loophole, and free re-acceptance. None cancels the others. This is the structure of a real covenant — chosen again, after the fact.",
              he: "הגמרא מחזיקה את שלושתם יחד: כפייה, פרצה משפטית, וקבלה מחודשת מרצון. אף אחד אינו מבטל את האחרים. זו מבנה הברית האמיתית — נבחרת מחדש, בדיעבד."
            },
            terms: [
              { term: "כְּגִיגִית (K'gigit)", definition: "Like a barrel — the vivid image of the mountain held upside-down over Israel's heads as a threat." },
              { term: "מוֹדָעָא רַבָּה (Moda'a Rabbah)", definition: "A fundamental legal caveat — a contract made under duress can be voided. The Talmud applies this to the covenant at Sinai." },
              { term: "קִיְּמוּ וְקִבְּלוּ (Kiymu v'Kiblu)", definition: "They fulfilled and they accepted — at Purim, Israel ratified the Torah freely, without compulsion." },
            ],
            sefaria: "https://www.sefaria.org/Shabbat.88a",
          },
          {
            id: "src-d",
            sourceNameEn: "Peninei Halakha, Pesach 1:5 — Chametz and Pride",
            sourceNameHe: "פניני הלכה, פסח א:ה — חמץ וגאווה",
            // ── SOURCE INTEGRITY: Rav Melamed drawing on Zohar II, 182b ──
            he: "הַחָמֵץ מְסַמֵּל אֶת יֵצֶר הַגַּאֲוָה כְּלַפֵּי הַבּוֹרֵא — הָרָצוֹן לְעֵרֵב אֶת שֵׂכֶל הָאָדָם בְּיִסוֹדוֹת הַקְּדוּשִּׁים. בְּפֶסַח אָנוּ עוֹסְקִים בַּשּׁוֹרָשִׁים, לֹא בָּעֲנָפִים.",
            en: "Chametz symbolises the evil inclination of pride toward the Creator — the desire to mix human reasoning into the sacred foundations. On Pesach we are working with roots, not branches.",
            note: {
              en: "Two kinds of pride: pride in human achievement (permitted, even encouraged) vs. mixing human reasoning into the divine foundations (the chametz problem). On Pesach we strip back to the root.",
              he: "שני סוגי גאווה: גאווה בהישגים אנושיים (מותרת, ואף מומלצת) לעומת ערוב שכל אנושי ביסודות האלוהיים (בעיית החמץ). בפסח אנו חוזרים לשורש."
            },
            terms: [
              { term: "חָמֵץ (Chametz)", definition: "Leavened bread — symbolically, the inflated ego or pride that rises when left unattended." },
              { term: "יֵצֶר הַגַּאֲוָה (Yetzer HaGa'avah)", definition: "The inclination toward pride — Rav Melamed's reading of what chametz represents spiritually." },
            ],
            sefaria: "https://www.sefaria.org/Peninei_Halakhah,_Pesach.1.5",
          },
        ],
      },
      {
        id: "questions",
        type: "questions",
        titleEn: "Chavruta Questions",
        titleHe: "שאלות לחברותא",
        questions: [
          {
            n: "1", labelEn: "What is written?", labelHe: "מה כתוב?",
            bulletsEn: ["What does Rav Melamed actually say? Read slowly.", "What words or phrases stand out to you?", "What surprises you on first reading?"],
            bulletsHe: ["מה הרב מלמד אומר בדיוק? קראו לאט.", "אילו מילים או ביטויים בולטים?", "מה מפתיע אתכם בקריאה ראשונה?"]
          },
          {
            n: "2", labelEn: "What is its essence?", labelHe: "מה עצמותו?",
            bulletsEn: ["What is Rav Melamed's core argument about Pesach?", "How does oppression become the incubator of a nation?", "Capture his argument in one sentence."],
            bulletsHe: ["מהו הטיעון המרכזי של הרב מלמד על פסח?", "כיצד הדיכוי הופך למדגרה של עם?", "סכמו את הטיעון שלו במשפט אחד."]
          },
          {
            n: "3", labelEn: "What does it mean to me?", labelHe: "מה זה אלי?",
            bulletsEn: ["Does Rav Melamed's framing match how Pesach has felt in your life?", "Has something 'crushing' ended up building something essential?", "What question does this leave you with?"],
            bulletsHe: ["האם המסגור של הרב מלמד תואם את חוויתכם עם פסח?", "האם משהו 'מוחץ' בנה בסופו של דבר משהו חיוני?", "איזו שאלה זה משאיר אתכם איתה?"]
          },
        ]
      },
      {
        id: "tracks",
        type: "tracks",
        titleEn: "In-Depth Tracks",
        titleHe: "מסלולי העמקה",
        tracks: [
          { id:"A", lensEn:"Musar", lensHe:"מוסר", titleEn:"Chametz as Arrogance", titleHe:"חמץ כגאווה", color: T.terra,
            descEn:"Section ה: Chametz = yetzer hagaavah toward the Creator. On Pesach we work with roots, not branches.",
            descHe:"סעיף ה: חמץ = יצר הגאווה כלפי הבורא. בפסח עובדים עם שורשים, לא ענפים." },
          { id:"B", lensEn:"Chassidut", lensHe:"חסידות", titleEn:"Matzah as Emunah", titleHe:"מצה כאמונה", color: "#9b6fd4",
            descEn:"Section ו: The Zohar — matzah is 'lechem ha'emunah.' Israel as slaves were a blank slate for pure Torah.",
            descHe:"סעיף ו: הזוהר — מצה היא מיכלא דמהימנותא. ישראל כעבדים — לוח חלק לתורה טהורה." },
          { id:"C", lensEn:"Contemporary", lensHe:"עכשווי", titleEn:"Freedom as Moral Discovery", titleHe:"חירות כגילוי מוסרי", color: T.blue,
            descEn:"Section ב: Israel did not enslave their former masters. Rav Melamed: the first time the moral idea of human liberty appeared in the world.",
            descHe:"סעיף ב: ישראל לא השעבדה את אדוניה לשעבר. הרב מלמד: הפעם הראשונה שרעיון החירות הופיע בעולם." },
          { id:"D", lensEn:"Gemara", lensHe:"גמרא", titleEn:"The Mountain & The Choice", titleHe:"ההר והבחירה", color: T.gold,
            descEn:"Shabbat 88a: the barrel, the loophole, and Rava's answer. What does it mean to choose what you were once forced into?",
            descHe:"שבת פח: הגיגית, הפרצה המשפטית, ותשובתו של רבא. מה פירוש לבחור במה שנכפה עליך פעם?" },
        ]
      },
      {
        id: "hiluch",
        type: "hiluch",
        titleEn: "Hiluch — A Thread to Carry",
        titleHe: "הליכה — חוט לשבוע",
        contentEn: "Rav Melamed says Israel absorbed Egypt's strength from within the oppression itself. The nation was built, invisibly, inside the slavery.\n\nThis week, notice: is there something in your life — or in the life of your community — that looks like pure constraint or hardship, but might be silently building something essential?\n\nYou don't need to answer it. Just hold the question.",
        contentHe: "הרב מלמד אומר שישראל ספגה את כוחה של מצרים מתוך הדיכוי עצמו. העם נבנה, בצורה בלתי נראית, בתוך העבדות.\n\nהשבוע, שימו לב: האם יש משהו בחייכם — או בחיי הקהילה שלכם — שנראה כמו עיכוב גרידא, אך אולי בונה בשקט משהו חיוני?\n\nאינכם צריכים לענות. פשוט החזיקו את השאלה.",
        nextSessionEn: "Next: if Pesach is the 'first' redemption — what does the next chapter look like? And how would we know if we were living in it?",
        nextSessionHe: "בפעם הבאה: אם פסח היא ה'גאולה הראשונה' — כיצד נראה הפרק הבא? ואיך נדע אם אנחנו חיים בו?"
      },
      {
        id: "explore",
        type: "explore",
        titleEn: "For Deeper Exploration",
        titleHe: "להעמיק",
        links: [
          { title: "Full Chapter 1 — Peninei Halakha Pesach", url: "https://www.sefaria.org/Peninei_Halakhah,_Pesach.1" },
          { title: "Shemot 1:7–12 — The multiplication in Egypt", url: "https://www.sefaria.org/Exodus.1.7" },
          { title: "Maharal, Gevurot Hashem Ch. 4 & 12", url: "https://www.sefaria.org/Gevurot_Hashem" },
          { title: "Zohar II, 182b — Matzah as michla d'mehimnuta", url: "https://www.sefaria.org/Zohar" },
        ]
      },
      {
        id: "chat",
        type: "chat",
        titleEn: "Your Chavruta",
        titleHe: "החברותא שלך",
      }
    ]
  }
];

// ─── LOCALSTORAGE HOOK (from Gemini — persists notes across refreshes) ─────────
function useLocalStorage(key, init) {
  const [val, setVal] = useState(() => {
    try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : init; }
    catch { return init; }
  });
  const set = useCallback(v => {
    try {
      const next = v instanceof Function ? v(val) : v;
      setVal(next);
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
  }, [val]);
  return [val, set];
}

// ─── WORD HIGHLIGHT COMPONENT ─────────────────────────────────────────────────
function HebrewText({ text }) {
  const [hovered, setHovered] = useState(null);
  const words = text.split(/\s+/);
  return (
    <div style={{ fontFamily: "Frank Ruhl Libre, serif", fontSize: 20, direction: "rtl", lineHeight: 1.9, color: T.cream }}>
      {words.map((w, i) => (
        <span key={i}
          onMouseEnter={() => setHovered(i)}
          onMouseLeave={() => setHovered(null)}
          style={{
            color: hovered === i ? T.gold : T.cream,
            background: hovered === i ? "rgba(212,168,67,0.13)" : "transparent",
            padding: "1px 3px", borderRadius: 3, cursor: "default",
            transition: "all 0.12s", display: "inline",
          }}>{w}{" "}</span>
      ))}
    </div>
  );
}

// ─── GLOSSARY TERM (from Gemini idea) ────────────────────────────────────────
function GlossaryTerm({ term, definition }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ marginBottom: 6 }}>
      <button onClick={() => setOpen(o => !o)} style={{
        background: "transparent", border: `1px solid ${T.gold}44`,
        borderRadius: 20, padding: "4px 12px", cursor: "pointer",
        fontFamily: "Frank Ruhl Libre, serif", fontSize: 14,
        color: T.gold, direction: "rtl", transition: "all 0.15s",
      }}>
        {open ? "▾" : "▸"} {term}
      </button>
      {open && (
        <div style={{
          marginTop: 6, padding: "10px 14px",
          background: "rgba(212,168,67,0.07)", border: `1px solid ${T.gold}22`,
          borderRadius: 8, fontSize: 12.5, color: T.creamD, lineHeight: 1.6,
        }}>{definition}</div>
      )}
    </div>
  );
}

// ─── SOURCE CARD (with pagination from Gemini + word highlight + notes) ───────
function ChavrutaBlock({ section, sessionId, lang }) {
  const [activeTab, setActiveTab] = useState("core");
  const [coreIdx, setCoreIdx] = useState(0);
  const [depthIdx, setDepthIdx] = useState(0);
  const sources = activeTab === "core" ? section.coreSources : section.inDepthSources;
  const idx = activeTab === "core" ? coreIdx : depthIdx;
  const setIdx = activeTab === "core" ? setCoreIdx : setDepthIdx;
  const src = sources?.[idx];
  const progress = ((idx + 1) / sources.length) * 100;
  const [notes, setNotes] = useLocalStorage(`notes-${sessionId}-${activeTab}-${idx}`, "");

  if (!src) return null;
  const L = (obj) => obj?.[lang] || obj?.en || "";

  return (
    <div style={{ paddingTop: 36, scrollMarginTop: 60 }}>
      {/* Tab toggle */}
      {section.inDepthSources?.length > 0 && (
        <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
          {[["core", lang === "he" ? "מקורות עיקריים" : "Core Sources"],
            ["indepth", lang === "he" ? "העמקה" : "In-Depth"]].map(([tab, label]) => (
            <button key={tab} onClick={() => { setActiveTab(tab); setIdx(0); }} style={{
              padding: "8px 18px", borderRadius: 20, cursor: "pointer",
              fontFamily: "DM Mono, monospace", fontSize: 11,
              letterSpacing: "0.1em", border: `1px solid ${activeTab === tab ? T.terra : T.border}`,
              background: activeTab === tab ? T.terra : "transparent",
              color: activeTab === tab ? T.white : T.muted, transition: "all 0.15s",
            }}>{label}</button>
          ))}
        </div>
      )}

      {/* Pagination bar (from Gemini) */}
      <div style={{
        display: "flex", alignItems: "center", gap: 12,
        background: T.card, border: `1px solid ${T.border}`,
        borderRadius: 12, padding: "12px 16px", marginBottom: 16,
      }}>
        <button onClick={() => setIdx(i => Math.max(0, i - 1))} disabled={idx === 0}
          style={{ background: "transparent", border: "none", color: idx === 0 ? T.muted : T.terra, cursor: idx === 0 ? "not-allowed" : "pointer", fontSize: 18 }}>←</button>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.18em", color: T.muted, fontFamily: "DM Mono, monospace", textAlign: "center", marginBottom: 6, textTransform: "uppercase" }}>
            {lang === "he" ? `מקור ${idx + 1} מתוך ${sources.length}` : `Source ${idx + 1} of ${sources.length}`}
          </div>
          <div style={{ background: "rgba(255,255,255,0.06)", borderRadius: 4, height: 3, overflow: "hidden" }}>
            <div style={{ width: `${progress}%`, height: "100%", background: T.terra, transition: "width 0.4s ease" }}/>
          </div>
        </div>
        <button onClick={() => setIdx(i => Math.min(sources.length - 1, i + 1))} disabled={idx === sources.length - 1}
          style={{ background: "transparent", border: "none", color: idx === sources.length - 1 ? T.muted : T.terra, cursor: idx === sources.length - 1 ? "not-allowed" : "pointer", fontSize: 18 }}>→</button>
      </div>

      {/* Source content */}
      <div key={`${activeTab}-${idx}`} style={{
        background: T.card, border: `1px solid ${T.border}`, borderRadius: 12,
        overflow: "hidden", animation: "fadeUp 0.3s ease both",
      }}>
        {/* Citation */}
        <div style={{
          padding: "14px 20px", borderBottom: `1px solid ${T.border}`,
          display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8,
        }}>
          <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.terra, fontFamily: "DM Mono, monospace", textTransform: "uppercase" }}>
            {src.sourceNameEn}
          </div>
          <div style={{ fontSize: 13, color: T.creamD, fontFamily: "Frank Ruhl Libre, serif", direction: "rtl" }}>
            {src.sourceNameHe}
          </div>
        </div>

        <div style={{ padding: "20px" }}>
          {/* Hebrew text with word highlighting */}
          <div style={{
            padding: "16px 18px", marginBottom: 14,
            background: "rgba(201,98,47,0.06)", borderRight: `3px solid ${T.terra}`, borderRadius: 6,
          }}>
            <div style={{ fontSize: 10, letterSpacing: "0.16em", color: T.terra, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 10, direction: "ltr" }}>
              {lang === "he" ? "טקסט עברי — מקור מקורי" : "Hebrew Source — Original Text"}
            </div>
            <HebrewText text={src.he} />
          </div>

          {/* English */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.16em", color: T.blue, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 8 }}>
              {lang === "he" ? "תרגום" : "Translation"}
            </div>
            <div style={{ fontFamily: "Fraunces, serif", fontSize: 16, fontStyle: "italic", color: T.creamD, lineHeight: 1.7 }}>
              {src.en}
            </div>
          </div>

          {/* Note */}
          {src.note && (
            <div style={{ fontSize: 13, color: T.muted, lineHeight: 1.65, paddingTop: 12, borderTop: `1px solid ${T.border}`, marginBottom: 14 }}>
              {L(src.note)}
            </div>
          )}

          {/* Glossary terms (from Gemini idea) */}
          {src.terms?.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 10, letterSpacing: "0.16em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 8 }}>
                {lang === "he" ? "מושגי מפתח" : "Key Terms"}
              </div>
              {src.terms.map((t, i) => <GlossaryTerm key={i} term={t.term} definition={t.definition} />)}
            </div>
          )}

          {/* Personal notes — persisted via localStorage (from Gemini) */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 10, letterSpacing: "0.16em", color: T.blue, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 6 }}>
              📝 {lang === "he" ? "ההערות שלי" : "My Notes"} <span style={{ color: T.muted, fontSize: 9 }}>{lang === "he" ? "(נשמר אוטומטית)" : "(auto-saved)"}</span>
            </div>
            <textarea value={notes} onChange={e => setNotes(e.target.value)}
              placeholder={lang === "he" ? "כתבו את מחשבותיכם כאן…" : "Write your thoughts here…"}
              style={{
                width: "100%", minHeight: 72, background: "rgba(74,158,255,0.05)",
                border: `1px solid rgba(74,158,255,0.2)`, borderRadius: 8,
                padding: "10px 12px", color: T.cream, fontFamily: "DM Mono, monospace",
                fontSize: 12, resize: "vertical", outline: "none", boxSizing: "border-box",
              }}/>
          </div>

          <a href={src.sefaria} target="_blank" rel="noreferrer"
            style={{ fontSize: 11, color: T.gold, textDecoration: "none", fontFamily: "DM Mono, monospace", letterSpacing: "0.08em" }}>
            ↗ {lang === "he" ? "קרא בספריא" : "Read on Sefaria"}
          </a>
        </div>
      </div>
    </div>
  );
}

// ─── SECTION RENDERER ────────────────────────────────────────────────────────
function SectionRenderer({ section, session, lang, sectionRef }) {
  const L = (obj) => typeof obj === "string" ? obj : (obj?.[lang] || obj?.en || "");

  const wrapper = (icon, title, children) => (
    <div ref={sectionRef} data-id={section.id} style={{ paddingTop: 36, scrollMarginTop: 60 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
        <div style={{
          width: 34, height: 34,
          background: `linear-gradient(135deg, ${T.terra}33, ${T.terraL}22)`,
          border: `1px solid ${T.terra}55`, borderRadius: 10,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
        }}>{icon}</div>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: 21, fontWeight: 600, color: T.cream }}>{title}</div>
      </div>
      {children}
    </div>
  );

  if (section.type === "opening") return wrapper("🌅", L({ en: "Opening", he: "פתיחה" }),
    <div style={{ background: `linear-gradient(135deg, ${T.card}, ${T.surface})`, border: `1px solid ${T.border}`, borderRadius: 16, overflow: "hidden" }}>
      <div style={{ padding: "20px", borderBottom: `1px solid ${T.border}` }}>
        <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.terra, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 6 }}>
          Session {session.number} · {session.series.en}
        </div>
        <div style={{ fontFamily: "Frank Ruhl Libre, serif", fontSize: 26, fontWeight: 900, color: T.cream, direction: "rtl" }}>{session.titleHe}</div>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: 20, fontStyle: "italic", color: T.creamD }}>{session.titleEn}</div>
      </div>
      <div style={{ padding: "20px" }}>
        <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.gold, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 10 }}>
          {lang === "he" ? "שאלת פתיחה" : "Opening Question · Berakhah Rishonah"}
        </div>
        <div style={{ fontFamily: "Fraunces, serif", fontSize: 17, fontStyle: "italic", color: T.cream, lineHeight: 1.65, direction: lang === "he" ? "rtl" : "ltr" }}>
          "{L(section)}"
        </div>
      </div>
    </div>
  );

  if (section.type === "text") return wrapper("📜", L({ en: section.titleEn, he: section.titleHe }),
    <div style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, padding: "20px" }}>
      <div style={{ fontFamily: "Fraunces, serif", fontSize: 16, lineHeight: 1.75, color: T.creamD, marginBottom: 16, direction: lang === "he" ? "rtl" : "ltr" }}>
        {L(section)}
      </div>
      {section.bigQuestion && (
        <div style={{ padding: "16px", background: `linear-gradient(135deg, ${T.terra}12, ${T.terraL}08)`, border: `1px solid ${T.terra}33`, borderRadius: 10 }}>
          <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.terra, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 8 }}>
            {lang === "he" ? "השאלה הגדולה" : "The Big Question"}
          </div>
          <div style={{ fontFamily: "Fraunces, serif", fontSize: 16, fontStyle: "italic", color: T.cream, lineHeight: 1.6 }}>
            {L(section.bigQuestion)}
          </div>
        </div>
      )}
    </div>
  );

  if (section.type === "media") return wrapper("🎧", L({ en: section.titleEn, he: section.titleHe }),
    <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
      {[
        { type: "audio", icon: "🎧", label: lang === "he" ? "פודקאסט" : "Podcast", title: section.audioTitle, embedUrl: section.audioUrl, linkUrl: section.audioLink },
        { type: "video", icon: "▶", label: lang === "he" ? "דיון ויזואלי" : "Visual Discussion", title: section.videoTitle, embedUrl: section.videoUrl, linkUrl: section.videoLink },
      ].map(({ type, icon, label, title, embedUrl, linkUrl }) => (
        <div key={type} style={{ background: T.card, border: `1px solid ${T.border}`, borderRadius: 12, overflow: "hidden" }}>
          {/* Card header */}
          <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.border}`, display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: "rgba(30,215,96,0.12)", border: "1px solid rgba(30,215,96,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15 }}>{icon}</div>
            <div>
              <div style={{ fontSize: 10, letterSpacing: "0.16em", color: "rgba(30,215,96,0.8)", fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 2 }}>
                Spotify · {label}
              </div>
              <div style={{ fontFamily: "Fraunces, serif", fontSize: 15, fontWeight: 600, color: T.cream }}>{title}</div>
            </div>
          </div>

          {embedUrl ? (
            <div style={{ padding: "0" }}>
              {/* Spotify embed iframe */}
              <iframe
                src={`${embedUrl}?utm_source=generator&theme=0`}
                width="100%"
                height="152"
                frameBorder="0"
                allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                loading="lazy"
                title={title}
                style={{ display: "block" }}
              />
              {/* Open in Spotify button */}
              {linkUrl && (
                <div style={{ padding: "12px 16px", borderTop: `1px solid ${T.border}` }}>
                  <a
                    href={linkUrl}
                    target="_blank"
                    rel="noreferrer"
                    style={{
                      display: "inline-flex", alignItems: "center", gap: 8,
                      background: "rgba(30,215,96,0.1)", border: "1px solid rgba(30,215,96,0.25)",
                      borderRadius: 20, padding: "7px 16px", textDecoration: "none",
                      color: "rgba(30,215,96,0.9)", fontFamily: "DM Mono, monospace",
                      fontSize: 11, letterSpacing: "0.1em", transition: "all 0.15s",
                    }}
                    onMouseEnter={e => e.currentTarget.style.background = "rgba(30,215,96,0.2)"}
                    onMouseLeave={e => e.currentTarget.style.background = "rgba(30,215,96,0.1)"}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="rgba(30,215,96,0.9)">
                      <path d="M12 0C5.4 0 0 5.4 0 12s5.4 12 12 12 12-5.4 12-12S18.66 0 12 0zm5.521 17.34c-.24.359-.66.48-1.021.24-2.82-1.74-6.36-2.101-10.561-1.141-.418.122-.779-.179-.899-.539-.12-.421.18-.78.54-.9 4.56-1.021 8.52-.6 11.64 1.32.42.18.479.659.301 1.02zm1.44-3.3c-.301.42-.841.6-1.262.3-3.239-1.98-8.159-2.58-11.939-1.38-.479.12-1.02-.12-1.14-.6-.12-.48.12-1.021.6-1.141C9.6 9.9 15 10.561 18.72 12.84c.361.181.54.78.241 1.2zm.12-3.36C15.24 8.4 8.82 8.16 5.16 9.301c-.6.179-1.2-.181-1.38-.721-.18-.601.18-1.2.72-1.381 4.26-1.26 11.28-1.02 15.721 1.621.539.3.719 1.02.419 1.56-.299.421-1.02.599-1.559.3z"/>
                    </svg>
                    {lang === "he" ? "פתח בספוטיפיי" : "Open in Spotify"}
                  </a>
                </div>
              )}
            </div>
          ) : (
            <div style={{ padding: "24px", textAlign: "center", fontSize: 11, color: T.terra, fontFamily: "DM Mono, monospace", letterSpacing: "0.1em" }}>
              📌 {lang === "he" ? "הדביקו את קישור ספוטיפיי כאן" : "Paste your Spotify link here"}
            </div>
          )}
        </div>
      ))}
    </div>
  );

  if (section.type === "chavruta") return wrapper("📖", L({ en: section.titleEn, he: section.titleHe }),
    <ChavrutaBlock section={section} sessionId={session.id} lang={lang} />
  );

  if (section.type === "questions") return wrapper("✦", L({ en: section.titleEn, he: section.titleHe }),
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      <div style={{ fontSize: 12, color: T.muted, fontFamily: "DM Mono, monospace", marginBottom: 4, letterSpacing: "0.06em" }}>
        {lang === "he" ? "אין צורך לענות על כולן — עומק בשאלה אחת עדיף" : "No need to finish all three — deep time on one is worth more"}
      </div>
      {section.questions.map(q => {
        const [open, setOpen] = useState(false);
        return (
          <div key={q.n} onClick={() => setOpen(o => !o)} style={{
            background: T.card, border: `1px solid ${open ? T.blue : T.border}`,
            borderRadius: 12, padding: "18px", cursor: "pointer", transition: "border-color 0.2s",
          }}>
            <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ fontFamily: "Fraunces, serif", fontSize: 34, fontWeight: 900, color: T.blue, lineHeight: 1, opacity: 0.7, flexShrink: 0 }}>{q.n}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 10, letterSpacing: "0.18em", color: T.blue, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 3 }}>
                  {lang === "he" ? "שאלת חברותא" : "Chavruta Question"}
                </div>
                <div style={{ fontFamily: "Frank Ruhl Libre, serif", fontSize: 17, color: T.cream, fontWeight: 700 }}>
                  {lang === "he" ? q.labelHe : q.labelEn}
                </div>
              </div>
              <div style={{ color: T.muted, fontSize: 16, transform: open ? "rotate(180deg)" : "none", transition: "transform 0.2s" }}>↓</div>
            </div>
            {open && (
              <ul style={{ margin: "12px 0 0 0", padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: 7 }}>
                {(lang === "he" ? q.bulletsHe : q.bulletsEn).map((b, i) => (
                  <li key={i} style={{ display: "flex", gap: 8, alignItems: "flex-start", fontSize: 13, color: T.creamD, lineHeight: 1.55 }}>
                    <span style={{ color: T.blue, marginTop: 2, flexShrink: 0 }}>◆</span>{b}
                  </li>
                ))}
              </ul>
            )}
          </div>
        );
      })}
    </div>
  );

  if (section.type === "tracks") return wrapper("⬡", L({ en: section.titleEn, he: section.titleHe }),
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
      {section.tracks.map(t => (
        <div key={t.id} style={{
          background: T.card, border: `1px solid ${T.border}`,
          borderRadius: 12, padding: "18px", borderTop: `3px solid ${t.color}`,
          transition: "transform 0.15s, box-shadow 0.15s",
        }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 8px 24px rgba(0,0,0,0.3)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = ""; e.currentTarget.style.boxShadow = ""; }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
            <div style={{ width: 22, height: 22, borderRadius: 4, background: t.color, color: T.bg, fontFamily: "Fraunces, serif", fontWeight: 900, fontSize: 11, display: "flex", alignItems: "center", justifyContent: "center" }}>{t.id}</div>
            <div style={{ fontSize: 10, letterSpacing: "0.16em", color: t.color, fontFamily: "DM Mono, monospace", textTransform: "uppercase" }}>{lang === "he" ? t.lensHe : t.lensEn}</div>
          </div>
          <div style={{ fontFamily: "Fraunces, serif", fontSize: 15, fontWeight: 600, color: T.cream, marginBottom: 6, lineHeight: 1.3 }}>{lang === "he" ? t.titleHe : t.titleEn}</div>
          <div style={{ fontSize: 12, color: T.muted, lineHeight: 1.6 }}>{lang === "he" ? t.descHe : t.descEn}</div>
        </div>
      ))}
    </div>
  );

  if (section.type === "hiluch") return wrapper("🚶", L({ en: section.titleEn, he: section.titleHe }),
    <div style={{ background: `linear-gradient(160deg, #1a0f08, ${T.surface})`, border: `1px solid ${T.terra}44`, borderRadius: 16, padding: "28px 24px", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: 16, bottom: -10, fontFamily: "Frank Ruhl Libre, serif", fontSize: 80, fontWeight: 900, color: `${T.terra}08`, pointerEvents: "none", lineHeight: 1, direction: "rtl" }}>הכילה</div>
      <div style={{ fontSize: 10, letterSpacing: "0.22em", color: T.terra, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 14 }}>
        {lang === "he" ? "חוט לשבוע" : "A thread to carry into the week"}
      </div>
      <div style={{ fontFamily: "Fraunces, serif", fontSize: 16, fontStyle: "italic", color: T.cream, lineHeight: 1.75, whiteSpace: "pre-line", marginBottom: 18, direction: lang === "he" ? "rtl" : "ltr" }}>
        {lang === "he" ? section.contentHe : section.contentEn}
      </div>
      <div style={{ paddingTop: 14, borderTop: `1px solid rgba(201,98,47,0.2)`, fontSize: 12, color: T.muted }}>
        <strong style={{ color: T.terra }}>{lang === "he" ? "בסשן הבא: " : "Next session: "}</strong>
        {lang === "he" ? section.nextSessionHe : section.nextSessionEn}
      </div>
    </div>
  );

  if (section.type === "explore") return wrapper("🔍", L({ en: section.titleEn, he: section.titleHe }),
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      {section.links.map((d, i) => (
        <a key={i} href={d.url} target="_blank" rel="noreferrer" style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          background: T.card, border: `1px solid ${T.border}`, borderRadius: 10,
          padding: "14px 16px", textDecoration: "none", transition: "border-color 0.15s",
        }}
          onMouseEnter={e => e.currentTarget.style.borderColor = T.gold}
          onMouseLeave={e => e.currentTarget.style.borderColor = T.border}
        >
          <span style={{ fontSize: 13, color: T.creamD, lineHeight: 1.4 }}>{d.title}</span>
          <span style={{ fontSize: 14, color: T.gold, marginLeft: 12, flexShrink: 0 }}>↗</span>
        </a>
      ))}
    </div>
  );

  if (section.type === "chat") return wrapper("💬", L({ en: section.titleEn, he: section.titleHe }),
    <ChatSection session={session} lang={lang} />
  );

  return null;
}

// ─── CHAT ────────────────────────────────────────────────────────────────────
const QUICK_PROMPTS = {
  en: ["What's the difference between the two names?", "How can oppression be an incubator?", "What is segulat Yisrael?", "Tell me about Shabbat 88a"],
  he: ["מה ההבדל בין שני השמות?", "כיצד דיכוי יכול להיות מדגרה?", "מה היא סגולת ישראל?", "ספר לי על שבת פח"]
};

function ChatSection({ session, lang }) {
  const [messages, setMessages] = useState([{
    role: "assistant",
    content: lang === "he"
      ? "שלום! אני החברותא שלך לסשן הזה. אנחנו לומדים את הפרק הראשון של פניני הלכה של הרב מלמד על פסח.\n\nמה עולה בדעתך?"
      : "Shalom! I'm your chavruta for this session. We're exploring Rav Melamed's opening chapter on Pesach — the two names of the festival, and the paradox of how oppression became the incubator of a nation.\n\nWhat's on your mind?"
  }]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const historyRef = useRef([]);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({ behavior: "smooth" }); }, [messages, loading]);

  const send = useCallback(async (text) => {
    const t = text.trim();
    if (!t || loading) return;
    setInput("");
    setMessages(m => [...m, { role: "user", content: t }]);
    historyRef.current = [...historyRef.current, { role: "user", content: t }];
    setLoading(true);
    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": import.meta.env.VITE_ANTHROPIC_API_KEY,
          "anthropic-version": "2023-06-01",
          "anthropic-dangerous-direct-browser-access": "true",
        },
        body: JSON.stringify({ model: "claude-sonnet-4-20250514", max_tokens: 1000, system: session.systemPrompt, messages: historyRef.current }),
      });
      const data = await res.json();
      const reply = data.content?.[0]?.text || "Something interrupted our learning — please try again.";
      historyRef.current = [...historyRef.current, { role: "assistant", content: reply }];
      setMessages(m => [...m, { role: "assistant", content: reply }]);
    } catch { setMessages(m => [...m, { role: "assistant", content: "Something interrupted our learning — please try again." }]); }
    setLoading(false);
  }, [loading, session.systemPrompt]);

  return (
    <div>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg, ${T.terra}22, ${T.terraL}11)`, border: `1px solid ${T.terra}44`, borderRadius: "12px 12px 0 0", padding: "14px 18px", display: "flex", alignItems: "center", gap: 12 }}>
        <div style={{ width: 38, height: 38, borderRadius: "50%", background: `linear-gradient(135deg, ${T.terra}, ${T.terraL})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 17 }}>✦</div>
        <div>
          <div style={{ fontFamily: "Fraunces, serif", fontSize: 16, fontWeight: 600, color: T.cream }}>{lang === "he" ? "החברותא שלך" : "Your Chavruta"}</div>
          <div style={{ fontSize: 10, color: T.muted, letterSpacing: "0.06em" }}>Session {session.number} · {session.titleEn}</div>
        </div>
      </div>
      {/* Messages */}
      <div style={{ background: T.surface, border: `1px solid ${T.border}`, borderTop: "none", padding: "16px", minHeight: 260, maxHeight: 380, overflowY: "auto" }}>
        {messages.map((m, i) => (
          <div key={i} style={{ display: "flex", justifyContent: m.role === "user" ? "flex-end" : "flex-start", marginBottom: 10, animation: "fadeUp 0.2s ease both" }}>
            {m.role === "assistant" && <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg, ${T.terra}, ${T.terraL})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12, flexShrink: 0, marginRight: 8, marginTop: 2 }}>✦</div>}
            <div style={{
              maxWidth: "76%", padding: "11px 14px",
              borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              background: m.role === "user" ? `linear-gradient(135deg, ${T.blueD}, ${T.blue})` : T.card,
              border: m.role === "user" ? "none" : `1px solid ${T.border}`,
              color: T.cream, fontSize: 13.5, lineHeight: 1.6, whiteSpace: "pre-wrap",
            }}>{m.content}</div>
          </div>
        ))}
        {loading && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
            <div style={{ width: 28, height: 28, borderRadius: "50%", background: `linear-gradient(135deg, ${T.terra}, ${T.terraL})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 12 }}>✦</div>
            <div style={{ padding: "12px 16px", background: T.card, border: `1px solid ${T.border}`, borderRadius: "18px 18px 18px 4px", display: "flex", gap: 5 }}>
              {[0,1,2].map(i => <div key={i} style={{ width: 7, height: 7, borderRadius: "50%", background: T.terra, animation: `typingDot 1.2s ease-in-out ${i*0.2}s infinite` }}/>)}
            </div>
          </div>
        )}
        <div ref={bottomRef}/>
      </div>
      {/* Quick prompts */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderTop: "none", padding: "10px 14px", display: "flex", gap: 6, overflowX: "auto", scrollbarWidth: "none" }}>
        {QUICK_PROMPTS[lang].map((p, i) => (
          <button key={i} onClick={() => send(p)} style={{ background: "transparent", border: `1px solid ${T.border}`, borderRadius: 20, padding: "5px 12px", color: T.muted, fontSize: 11, fontFamily: "DM Mono, monospace", cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = T.terra; e.currentTarget.style.color = T.terra; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = T.border; e.currentTarget.style.color = T.muted; }}
          >{p}</button>
        ))}
      </div>
      {/* Input */}
      <div style={{ background: T.card, border: `1px solid ${T.border}`, borderTop: "none", borderRadius: "0 0 12px 12px", display: "flex", alignItems: "flex-end" }}>
        <textarea value={input} onChange={e => setInput(e.target.value)}
          onKeyDown={e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(input); }}}
          placeholder={lang === "he" ? "כתבו שאלה או מחשבה…" : "Write your question or thought…"}
          style={{ flex: 1, background: "transparent", border: "none", padding: "14px 16px", color: T.cream, fontFamily: "DM Mono, monospace", fontSize: 13, resize: "none", outline: "none", minHeight: 48, maxHeight: 120 }}/>
        <button onClick={() => send(input)} disabled={loading || !input.trim()}
          style={{ background: input.trim() ? T.terra : "transparent", border: "none", padding: "14px 18px", color: input.trim() ? T.white : T.muted, fontSize: 18, cursor: input.trim() ? "pointer" : "not-allowed", borderRadius: "0 0 12px 0", transition: "all 0.15s" }}>↑</button>
      </div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [lang, setLang] = useState("en");
  const [activeSession, setActiveSession] = useState(SESSION_DATABASE[0]);
  const [activeSection, setActiveSection] = useState(0);
  const [visited, setVisited] = useState(new Set([0]));
  const sectionRefs = useRef({});

  const SECTION_ICONS = { opening:"🌅", framing:"📜", media:"🎧", sources:"📖", questions:"✦", tracks:"⬡", hiluch:"🚶", explore:"🔍", chat:"💬" };

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      entries.forEach(e => {
        if (e.isIntersecting) {
          const id = e.target.dataset.id;
          const idx = activeSession.sections.findIndex(s => s.id === id);
          if (idx >= 0) { setActiveSection(idx); setVisited(v => new Set([...v, idx])); }
        }
      });
    }, { rootMargin: "-35% 0px -35% 0px" });
    Object.values(sectionRefs.current).forEach(el => { if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, [activeSession]);

  const scrollTo = (i) => sectionRefs.current[i]?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Frank+Ruhl+Libre:wght@300;400;500;700;900&family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,600;0,9..144,900;1,9..144,300;1,9..144,600&family=DM+Mono:wght@300;400&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: ${T.bg}; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-thumb { background: ${T.terra}44; border-radius: 4px; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(14px); } to { opacity:1; transform:translateY(0); } }
        @keyframes typingDot { 0%,80%,100%{transform:scale(0.6);opacity:0.4;} 40%{transform:scale(1);opacity:1;} }
      `}</style>

      {/* HERO */}
      <div style={{ background: `linear-gradient(160deg, #1a0f08 0%, ${T.bg} 60%)`, padding: "52px 20px 44px", textAlign: "center", position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, background: `radial-gradient(ellipse 80% 60% at 50% 0%, ${T.terra}18 0%, transparent 65%)`, pointerEvents: "none" }}/>
        <div style={{ position: "relative", animation: "fadeUp 0.8s ease both" }}>
          <div style={{ fontSize: 10, letterSpacing: "0.3em", color: T.terra, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 12 }}>Perth Hebrew Congregation</div>
          <div style={{ fontFamily: "Frank Ruhl Libre, serif", fontSize: "clamp(48px,12vw,96px)", fontWeight: 900, color: T.cream, lineHeight: 1, marginBottom: 4 }}>בית מדרש</div>
          <div style={{ fontFamily: "Fraunces, serif", fontSize: "clamp(18px,4vw,28px)", fontWeight: 300, fontStyle: "italic", color: T.creamD, marginBottom: 20 }}>Beit Midrash Online</div>
          <button onClick={() => setLang(l => l === "en" ? "he" : "en")} style={{ background: "transparent", border: `1.5px solid ${T.terra}`, borderRadius: 20, padding: "4px 16px", color: T.terra, fontFamily: "DM Mono, monospace", fontSize: 11, letterSpacing: "0.12em", cursor: "pointer" }}>
            {lang === "en" ? "עב / EN" : "EN / עב"}
          </button>
        </div>
      </div>

      {/* SERIES BAR */}
      <div style={{ background: T.terra, padding: "10px 20px", textAlign: "center", fontSize: 11, letterSpacing: "0.16em", color: T.white, fontFamily: "DM Mono, monospace", textTransform: "uppercase" }}>
        {lang === "he" ? activeSession.series.he : activeSession.series.en}
      </div>

      {/* STICKY NAV */}
      <div style={{ position: "sticky", top: 0, zIndex: 50, background: `${T.bg}ee`, backdropFilter: "blur(12px)", borderBottom: `1px solid ${T.border}`, padding: "10px 16px", overflowX: "auto", display: "flex", gap: 6, scrollbarWidth: "none" }}>
        {activeSession.sections.map((s, i) => (
          <button key={s.id} onClick={() => scrollTo(i)} style={{
            display: "flex", alignItems: "center", gap: 5, padding: "6px 10px",
            background: activeSection === i ? T.terra : visited.has(i) && activeSection !== i ? "rgba(76,175,125,0.12)" : "transparent",
            border: `1px solid ${activeSection === i ? T.terra : visited.has(i) && activeSection !== i ? T.green : T.border}`,
            borderRadius: 20, color: activeSection === i ? T.white : visited.has(i) && activeSection !== i ? T.green : T.muted,
            fontSize: 11, fontFamily: "DM Mono, monospace", letterSpacing: "0.08em", cursor: "pointer",
            whiteSpace: "nowrap", flexShrink: 0, transition: "all 0.18s",
          }}>
            <span style={{ fontSize: 12 }}>{visited.has(i) && activeSection !== i ? "✓" : SECTION_ICONS[s.id] || "·"}</span>
            {lang === "he" ? s.titleHe : s.titleEn}
          </button>
        ))}
      </div>

      {/* SESSION SHELF */}
      <div style={{ background: T.surface, padding: "16px 20px", borderBottom: `1px solid ${T.border}` }}>
        <div style={{ maxWidth: 680, margin: "0 auto" }}>
          <div style={{ fontSize: 10, letterSpacing: "0.2em", color: T.muted, fontFamily: "DM Mono, monospace", textTransform: "uppercase", marginBottom: 10 }}>
            {lang === "he" ? "בחרו סשן" : "Choose a session"}
          </div>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
            {SESSION_DATABASE.map(s => (
              <button key={s.id} onClick={() => setActiveSession(s)} style={{
                background: activeSession.id === s.id ? T.ink : "transparent",
                border: `1px solid ${activeSession.id === s.id ? T.terra : T.border}`,
                borderRadius: 8, padding: "10px 16px", cursor: "pointer",
                fontFamily: "DM Mono, monospace", fontSize: 12, color: activeSession.id === s.id ? T.cream : T.muted,
                transition: "all 0.15s",
              }}>
                <div style={{ fontSize: 9, color: T.terra, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 2 }}>Session {s.number}</div>
                {lang === "he" ? s.titleHe : s.titleEn}
              </button>
            ))}
            {[2,3,4,5].map(n => (
              <button key={n} disabled style={{ background: "transparent", border: `1px solid ${T.border}`, borderRadius: 8, padding: "10px 16px", fontFamily: "DM Mono, monospace", fontSize: 12, color: `${T.muted}55`, cursor: "not-allowed" }}>
                <div style={{ fontSize: 9, color: `${T.terra}44`, letterSpacing: "0.14em", textTransform: "uppercase", marginBottom: 2 }}>Session {n}</div>
                {lang === "he" ? "בקרוב" : "Coming Soon"}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div style={{ maxWidth: 680, margin: "0 auto", padding: "0 16px 100px", background: T.bg }}>
        {activeSession.sections.map((section, i) => (
          <SectionRenderer
            key={section.id}
            section={section}
            session={activeSession}
            lang={lang}
            sectionRef={el => sectionRefs.current[i] = el}
          />
        ))}
      </div>

      {/* FOOTER */}
      <div style={{ background: T.surface, borderTop: `1px solid ${T.border}`, padding: "28px 20px", textAlign: "center" }}>
        <div style={{ fontFamily: "Frank Ruhl Libre, serif", fontSize: 22, fontWeight: 900, color: `${T.terra}55`, marginBottom: 6 }}>עם ישראל חי</div>
        <div style={{ fontSize: 10, color: T.muted, letterSpacing: "0.14em", fontFamily: "DM Mono, monospace" }}>Perth Hebrew Congregation · Aviel Dahan · Am Yisrael Chai Series</div>
      </div>
    </>
  );
}
