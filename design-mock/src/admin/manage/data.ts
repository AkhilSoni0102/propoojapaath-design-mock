// Sample data for the manage package (portal content, insight and settings pages).
// Every number here is SAMPLE data for the mock; the screens label it so.
import { SHLOKAS } from "../../data/shlokas";
import { PUJAS } from "../../data/pujas";
import type { Tone } from "../../data/status";
import type { IconName } from "../../kit";

/* ---------- Shlokas: versions, readings, gate, pass mark ---------- */
// Everything here is kept PER SHLOKA: each one has its own versions, readings and publish-gate result.
// What content and the expert do in this visit is stored in the mock's scratch under the shloka's slug
// (mg.sent.<slug>, mg.decided.<item id>, mg.readings, mg.rec.<item id>, mg.askrec.<slug>).

export type ShlokaStatus = "live" | "expert" | "draft" | "gate" | "back";
export const SHLOKA_STATUS: Record<ShlokaStatus, { label: string; tone: Tone; icon: IconName }> = {
  live: { label: "Live", tone: "good", icon: "check" },
  expert: { label: "With the expert", tone: "waiting", icon: "star" },
  draft: { label: "Draft", tone: "neutral", icon: "edit" },
  gate: { label: "Gate not passed", tone: "attention", icon: "alert" },
  back: { label: "Sent back", tone: "attention", icon: "back" },
};
export type Mode = "shadow" | "assist" | "auto";
export const MODES: { id: Mode; label: string; icon: IconName; line: string }[] = [
  { id: "shadow", label: "Shadow", icon: "users", line: "People decide. The score is only recorded." },
  { id: "assist", label: "Assist", icon: "scale", line: "Passes at the mark at once. Below it, people listen." },
  { id: "auto", label: "Automatic", icon: "check", line: "The score decides. People audit a sample." },
];

export interface GateRun { reference: number; controls: { slug: string; score: number }[] }
export interface ShlokaRow {
  slug: string; version: number; status: ShlokaStatus; mode: Mode; passMark: number; pujas: number;
  /** When the newest approved version was approved (and its reference recorded). */
  approvedOn: string;
  /** The open version (a draft, with the expert, or stopped at the gate). */
  draftOn?: string; draftBy?: string; draftNote?: string;
  /** The publish gate's last run: on the expert's recording of the newest version he recorded. */
  gate: GateRun;
}

/** Shlokas with a newer version open. Every other shloka is live. */
const OPEN: Record<string, { status: ShlokaStatus; on: string; note: string }> = {
  ganesh_dvadasha_nama: { status: "draft", on: "23 Nov 2026, 17:05", note: "Line 3 spelling fixed" },
  swasti_vachan: { status: "draft", on: "22 Nov 2026, 15:40", note: "Verse 2 split into two lines" },
  shuklambaradharam: { status: "expert", on: "21 Nov 2026, 11:30", note: "Opening word corrected" },
  mahalakshmi_ashtakam: { status: "expert", on: "20 Nov 2026, 16:15", note: "Verse 3 added" },
  navagraha_brahma_murari: { status: "gate", on: "19 Nov 2026, 10:00", note: "Second line reworded" },
};
const MODE_BY_SLUG: Record<string, Mode> = { gayatri: "assist", mahamrityunjaya: "assist", navagraha_brahma_murari: "shadow", kali_pranam: "shadow" };
const CONTROL_POOL = ["gayatri", "mahamrityunjaya", "navagraha_brahma_murari", "mangalam_bhagavan_vishnu", "shantakaram"];
const hash = (x: string) => [...x].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);

export const SHLOKA_ROWS: ShlokaRow[] = Object.values(SHLOKAS).map((s, i) => {
  const open = OPEN[s.slug];
  const version = open ? 2 : 1 + (i % 2);
  const controls = CONTROL_POOL.filter((c) => c !== s.slug).slice(0, 4).map((c, k) => ({ slug: c, score: [31, 24, 18, 12][k] - (hash(s.slug) % 5) }));
  return {
    slug: s.slug, version, status: open?.status ?? "live",
    mode: MODE_BY_SLUG[s.slug] ?? (i % 4 === 1 ? "shadow" : "assist"),
    passMark: s.slug === "mahamrityunjaya" ? 82 : 80,
    pujas: PUJAS.filter((p) => p.shlokaOptions.includes(s.slug)).length,
    approvedOn: version === 2 && !open ? "14 Nov 2026, 17:30" : "2 Nov 2026, 18:45",
    draftOn: open?.on, draftBy: open ? "Kavita Rao" : undefined, draftNote: open?.note,
    gate: { reference: open?.status === "gate" ? 71 : 90 + (hash(s.slug) % 7), controls },
  };
});
export const rowOf = (slug: string): ShlokaRow => SHLOKA_ROWS.find((r) => r.slug === slug) ?? SHLOKA_ROWS[0];

export const DEFAULT_SHLOKA = "ganesh_dvadasha_nama";
/** The shloka the "gate-failed" state opens when no shloka stopped at the gate is chosen. */
export const GATE_SHLOKA = "navagraha_brahma_murari";

type Scratch = Record<string, unknown>;
export interface SentFact { by: string; t: number }

/** One shloka as it stands now: its base row plus what content and the expert did in this visit. */
export interface ShlokaNow {
  row: ShlokaRow;
  status: ShlokaStatus;
  /** The newest version (draft, with the expert, stopped, or live). */
  version: number;
  /** The version pandits recite now (0 if none is approved yet). */
  liveVersion: number;
  /** The expert-queue item of the newest version. */
  itemId: string;
  sent?: SentFact;
  verdict?: "approved" | "sent-back";
  /** The expert's note when he sent it back. */
  note?: string;
  /** Content asked the expert for a new recording (after the gate stopped it). */
  askedRec: boolean;
}
export function shlokaNow(sc: Scratch, slug: string): ShlokaNow {
  const row = rowOf(slug);
  const itemId = `x-${row.slug}-v${row.version}`;
  const sent = sc[`mg.sent.${row.slug}`] as SentFact | undefined;
  const verdict = sc[`mg.decided.${itemId}`] as ShlokaNow["verdict"] | undefined;
  const status: ShlokaStatus = verdict === "approved" ? "live" : verdict === "sent-back" ? "back"
    : row.status === "draft" && sent ? "expert" : row.status;
  const liveVersion = status === "live" ? row.version : row.version - 1;
  return { row, status, version: row.version, liveVersion, itemId, sent, verdict, note: sc[`mg.note.${itemId}`] as string | undefined, askedRec: !!sc[`mg.askrec.${row.slug}`] };
}

/** Variant readings, per shloka. Every shloka has its standard reading. */
export interface Reading { id: string; slug: string; name: string; region: string; status: "approved" | "expert"; lines: number[]; author?: string; t?: number }
const EXTRA_READINGS: Record<string, Omit<Reading, "slug">[]> = {
  ganesh_dvadasha_nama: [
    { id: "ganesh_dvadasha_nama:south", name: "South Indian pronunciation", region: "Karnataka, Tamil Nadu", status: "approved", lines: [90, 80, 84, 60] },
    { id: "ganesh_dvadasha_nama:bengali", name: "Bengali pronunciation", region: "West Bengal, Assam", status: "expert", lines: [88, 74, 90, 58], author: "Kavita Rao" },
  ],
  sarvamangala: [
    { id: "sarvamangala:bengali", name: "Bengali pronunciation", region: "West Bengal, Assam", status: "approved", lines: [86, 80, 88, 62] },
  ],
};
export const baseReadings = (slug: string): Reading[] => [
  { id: `${slug}:std`, slug, name: "Standard reading", region: "All India", status: "approved", lines: [92, 78, 88, 64] },
  ...(EXTRA_READINGS[slug] ?? []).map((r) => ({ ...r, slug })),
];
/** Readings content added in this visit, each on its own shloka. */
export const addedReadings = (sc: Scratch, slug?: string): Reading[] =>
  ((sc["mg.readings"] as Reading[] | undefined) ?? []).filter((r) => !!r.slug && (!slug || r.slug === slug));

/* ---------- Expert approvals queue ---------- */

/** The publish gate's result as the expert sees it on the card. */
export interface GateResult { reference: number; top: number }

export type ExpertItem =
  | { id: string; kind: "shloka"; slug: string; version: number; pujas: string[]; seconds: number; lines: number[]; author: string; gate: GateResult }
  /** A new reading has no reference yet: the expert records it on the card, the gate runs on that
   *  recording (`gate` is what it will score), and only then may it be approved. */
  | { id: string; kind: "reading"; slug: string; name: string; region: string; seconds: number; lines: number[]; author: string; gate: GateResult; needsRecording: true }
  | { id: string; kind: "puja"; slug: string; author: string };

const gateOf = (slug: string): GateResult => { const g = rowOf(slug).gate; return { reference: g.reference, top: Math.max(...g.controls.map((c) => c.score)) }; };
export const shlokaItem = (slug: string, author: string): ExpertItem => {
  const row = rowOf(slug);
  return { id: `x-${slug}-v${row.version}`, kind: "shloka", slug, version: row.version, pujas: PUJAS.filter((p) => p.shlokaOptions.includes(slug)).map((p) => p.slug),
    seconds: 40 + (hash(slug) % 22), lines: [92, 78, 88, 64], author, gate: gateOf(slug) };
};
export const readingItem = (r: Reading): ExpertItem => ({
  id: `x-reading-${r.id}`, kind: "reading", slug: r.slug, name: r.name, region: r.region, seconds: 46, lines: r.lines, author: r.author ?? "Kavita Rao",
  gate: { reference: 93, top: 29 }, needsRecording: true,
});
export const pujaItem = (slug: string, author: string): ExpertItem => ({ id: `x-puja-${slug}`, kind: "puja", slug, author });
/** Pujas waiting for the expert before this visit. */
export const PUJAS_WITH_EXPERT = ["annaprashan"];

/** The expert's queue, from the same facts the content pages show: what content sent in this visit
 *  first (newest first), then what was already waiting. Items the expert decided leave the queue. */
export function expertQueue(sc: Scratch): ExpertItem[] {
  const sentAt = (k: string) => (sc[k] as SentFact).t;
  const sentShlokas = SHLOKA_ROWS.filter((r) => r.status === "draft" && sc[`mg.sent.${r.slug}`])
    .sort((a, b) => sentAt(`mg.sent.${b.slug}`) - sentAt(`mg.sent.${a.slug}`))
    .map((r) => shlokaItem(r.slug, (sc[`mg.sent.${r.slug}`] as SentFact).by));
  const added = [...addedReadings(sc)].sort((a, b) => (b.t ?? 0) - (a.t ?? 0)).map(readingItem);
  const sentPujas = Object.keys(sc).filter((k) => k.startsWith("mg.pujaSent.") && sc[k]).sort((a, b) => sentAt(b) - sentAt(a))
    .map((k) => pujaItem(k.slice("mg.pujaSent.".length), (sc[k] as SentFact).by));
  const waitingReadings = SHLOKA_ROWS.flatMap((r) => baseReadings(r.slug)).filter((r) => r.status === "expert").map(readingItem);
  const waitingShlokas = SHLOKA_ROWS.filter((r) => r.status === "expert").map((r) => shlokaItem(r.slug, r.draftBy ?? "Kavita Rao"));
  const waitingPujas = PUJAS_WITH_EXPERT.filter((p) => !sc[`mg.pujaSent.${p}`]).map((p) => pujaItem(p, "Kavita Rao"));
  return [...sentShlokas, ...added, ...sentPujas, ...waitingReadings, ...waitingShlokas, ...waitingPujas].filter((x) => !sc[`mg.decided.${x.id}`]);
}

/* ---------- Festivals ---------- */

export const REGIONS = ["All India", "North", "East", "South", "West", "Maharashtra", "Bengal", "Bihar"];
export const TRADITIONS = ["Sanatan", "Shaiva", "Vaishnava", "Shakta", "Smarta", "Jain"];
export const FESTIVAL_ICON: Record<string, IconName> = {
  sun: "sun", trident: "flame", colours: "sunrise", bow: "star", kalash: "gift", thread: "link",
  flute: "wave", ganesha: "lotus", water: "diya", goddess: "lotus", lamp: "diya",
};
export const FESTIVAL_PUJAS: Record<string, number> = { diwali: 2, "maha-shivaratri": 2, navratri: 1, "ganesh-chaturthi": 1, "pitru-paksha": 1 };
export const DIWALI_DATES = [
  { year: 2027, region: "All India", date: "29 Oct 2027" },
  { year: 2027, region: "South (Naraka Chaturdashi)", date: "28 Oct 2027" },
  { year: 2028, region: "All India", date: "17 Oct 2028" },
];

/* ---------- Translations ---------- */

export const FEEDBACK = [
  { id: "f1", lang: "Hindi", code: "hi", screen: "Recite", icon: "mic" as IconName, now: "पाठ रिकॉर्ड करें", better: "श्लोक रिकॉर्ड करें", from: "Pandit, Varanasi", when: "Today" },
  { id: "f2", lang: "Malayalam", code: "ml", screen: "Home", icon: "home" as IconName, now: "അടുത്ത പടി", better: "അടുത്ത ഘട്ടം", from: "Pandit, Thrissur", when: "Today" },
  { id: "f3", lang: "Hindi", code: "hi", screen: "Days off", icon: "calendar" as IconName, now: "छुट्टी के दिन", better: "अवकाश के दिन", from: "Pandit, Indore", when: "Yesterday" },
  { id: "f4", lang: "Marathi", code: "mr", screen: "Payout", icon: "bank" as IconName, now: "बँक खाते", better: "बँक खाते क्रमांक", from: "Pandit, Pune", when: "22 Nov" },
  { id: "f5", lang: "Hindi", code: "hi", screen: "Welcome", icon: "lotus" as IconName, now: "शुरू करें", better: "आरंभ करें", from: "Pandit, Prayagraj", when: "21 Nov" },
];
/** Sample share of strings reviewed by a person, per language. */
export const REVIEWED: Record<string, number> = { en: 100, hi: 96, mr: 41, gu: 38, bn: 52, ta: 47, te: 35, kn: 33, ml: 88, or: 22, pa: 30, as: 18 };

/* ---------- Media ---------- */

export const VIDEOS = [
  { id: "v1", title: "How to record your shloka", screen: "Recite", min: "1:40", langs: 12, icon: "mic" as IconName },
  { id: "v2", title: "Verify with DigiLocker", screen: "Identity", min: "1:15", langs: 12, icon: "idcard" as IconName },
  { id: "v3", title: "Set your service areas", screen: "Service areas", min: "0:55", langs: 9, icon: "pin" as IconName },
  { id: "v4", title: "Add your bank or UPI", screen: "Payout", min: "1:05", langs: 6, icon: "bank" as IconName },
];
export const VOICE_MISSING: Record<string, string[]> = {
  "name-photo": [], experience: ["as"], tradition: ["as", "or"], education: [], intro: ["or"],
  "choose-pujas": [], "puja-details": ["as", "pa"], "service-areas": ["as"], weekly: [], identity: ["or", "as", "pa"],
};

export type DltState = "registered" | "submitted" | "draft" | "later";
export const DLT: Record<DltState, { label: string; icon: IconName; tone: Tone }> = {
  registered: { label: "Registered", icon: "check", tone: "good" },
  submitted: { label: "Submitted", icon: "clock", tone: "waiting" },
  draft: { label: "Text ready", icon: "edit", tone: "neutral" },
  later: { label: "After review", icon: "minus", tone: "neutral" },
};
export const ALERTS: { id: string; name: string; when: string; icon: IconName; email: boolean }[] = [
  { id: "PPP_OTP", name: "Sign-in code", when: "Every sign-in", icon: "key", email: false },
  { id: "A1", name: "Profile received", when: "He submits", icon: "inbox", email: true },
  { id: "A2", name: "Profile approved", when: "Reviewer approves", icon: "check", email: true },
  { id: "A3", name: "Changes needed", when: "Reviewer asks", icon: "edit", email: true },
  { id: "A4", name: "Not approved", when: "Reviewer rejects", icon: "info", email: true },
  { id: "A5", name: "Puja verified", when: "A recitation passes", icon: "lotus", email: true },
  { id: "A6", name: "Recite again", when: "Team listened", icon: "mic", email: true },
  { id: "A7", name: "Identity verified", when: "Identity done", icon: "idcard", email: true },
  { id: "A8", name: "Identity: try again", when: "Identity not matched", icon: "refresh", email: true },
  { id: "A9", name: "Help request", when: "Support asks to help", icon: "headset", email: false },
  { id: "A10", name: "Profile paused", when: "Suspended", icon: "pausecircle", email: true },
  { id: "A11", name: "Profile active", when: "Reinstated", icon: "sunrise", email: true },
  { id: "A12", name: "Deletion notice", when: "He asks to delete", icon: "trash", email: true },
  { id: "A13", name: "Finish your profile", when: "3 days after an unfinished sign-up", icon: "clock", email: false },
];
export function dltState(alertIndex: number, code: string): DltState {
  if (code === "en" || code === "hi") return alertIndex === 0 ? "submitted" : alertIndex < 4 ? "submitted" : "draft";
  if (code === "ml" && alertIndex < 6) return "draft";
  return "later";
}

/* ---------- Staff and roles ---------- */

export type Cell = "yes" | "no" | string;
/** The capability matrix from docs/phase-1-plan.md, with the Expert column added on 24 Nov 2026. */
export const MATRIX: { cap: string; icon: IconName; cells: [Cell, Cell, Cell, Cell, Cell, Cell] }[] = [
  { cap: "Pandit search and detail", icon: "users", cells: ["yes", "yes", "yes", "no", "no", "no"] },
  { cap: "Identity details (logged)", icon: "idcard", cells: ["yes", "yes", "masked", "no", "no", "no"] },
  { cap: "Payout details (logged)", icon: "bank", cells: ["yes", "masked", "no", "no", "no", "no"] },
  { cap: "Approve, changes, reject", icon: "check", cells: ["yes", "yes", "no", "no", "no", "no"] },
  { cap: "Identity manual review", icon: "shield", cells: ["yes", "yes", "no", "no", "no", "no"] },
  { cap: "Listening queue and audit", icon: "wave", cells: ["yes", "yes", "no", "no", "no", "no"] },
  { cap: "Suspend and reinstate", icon: "pausecircle", cells: ["yes", "yes", "no", "no", "no", "no"] },
  { cap: "Help a pandit sign up", icon: "headset", cells: ["yes", "no", "yes", "no", "no", "no"] },
  { cap: "Pujas, shlokas, festivals", icon: "book", cells: ["yes", "no", "no", "yes", "no", "no"] },
  { cap: "Translations, videos, voice, alerts", icon: "globe", cells: ["yes", "no", "no", "yes", "no", "no"] },
  { cap: "Approve puja and shloka texts", icon: "star", cells: ["no", "no", "no", "no", "no", "yes"] },
  { cap: "Pass mark and scoring mode", icon: "sliders", cells: ["yes", "no", "no", "no", "no", "no"] },
  { cap: "Staff, audit log, deletions", icon: "lock", cells: ["yes", "no", "no", "no", "no", "no"] },
  { cap: "Analytics", icon: "chart", cells: ["yes", "own", "no", "content", "yes", "no"] },
];
export const ROLE_ICON: Record<string, IconName> = { super: "key", reviewer: "eye", support: "headset", content: "book", analyst: "chart", expert: "star" };

/* ---------- Audit log ---------- */

export type AuditKind = "identity" | "payout" | "decision" | "passmark" | "staff" | "content";
export const AUDIT_KINDS: { id: AuditKind | "all"; label: string; icon: IconName }[] = [
  { id: "all", label: "All", icon: "list" },
  { id: "identity", label: "Identity views", icon: "idcard" },
  { id: "payout", label: "Payout views", icon: "bank" },
  { id: "decision", label: "Decisions", icon: "check" },
  { id: "passmark", label: "Pass mark", icon: "sliders" },
  { id: "staff", label: "Staff", icon: "users" },
];
export const AUDIT: { id: string; when: string; who: string; kind: AuditKind; what: string; reason?: string; pandit?: string }[] = [
  { id: "a1", when: "Today 11:42", who: "Arjun Mehta", kind: "identity", what: "Viewed identity of Ramesh Shastri", reason: "Identity check", pandit: "p-1001" },
  { id: "a3", when: "Today 10:58", who: "Nisha Verma", kind: "payout", what: "Viewed payout of Krishnan Namboodiri", reason: "Pandit asked on phone", pandit: "p-1007" },
  { id: "a4", when: "Today 10:15", who: "Meera Iyer", kind: "identity", what: "Viewed masked identity of Jagdish Bhatt", reason: "Helping session", pandit: "p-1012" },
  { id: "a5", when: "Today 09:30", who: "Nisha Verma", kind: "staff", what: "Invited Pooja Nair (Reviewer, Support)" },
  { id: "a6", when: "Yesterday 17:05", who: "Kavita Rao", kind: "content", what: "Made version 2 of Ganesh Dvadasha Nama" },
  { id: "a7", when: "Yesterday 16:20", who: "Arjun Mehta", kind: "decision", what: "Asked Hariprasad Joshi for changes", pandit: "p-1004" },
  { id: "a8", when: "20 Nov 11:02", who: "Nisha Verma", kind: "passmark", what: "Mahamrityunjaya pass mark 80 → 82", reason: "Calibration review" },
  { id: "a9", when: "18 Nov 16:20", who: "Nisha Verma", kind: "decision", what: "Suspended Gopal Sharma", reason: "Complaint from a family", pandit: "p-1009" },
];
export const AUDIT_ICON: Record<AuditKind, IconName> = { identity: "idcard", payout: "bank", decision: "check", passmark: "sliders", staff: "users", content: "book" };

/* ---------- Deletion requests ---------- */

export const DELETIONS = [
  { id: "d1", name: "Shyam Sundar Dubey", phone: "+91 98xxxxxx21", asked: "24 Nov, 08:10", deletes: "26 Nov, 08:10", hoursLeft: 34, status: "scheduled" as const },
  { id: "d2", name: "Ravi Kant Pandey", phone: "+91 97xxxxxx08", asked: "23 Nov, 19:30", deletes: "25 Nov, 19:30", hoursLeft: 21, status: "scheduled" as const },
  { id: "d3", name: "Om Prakash Tripathi", phone: "+91 94xxxxxx56", asked: "22 Nov, 12:00", deletes: "24 Nov, 12:00", hoursLeft: 0, status: "deleted" as const },
  { id: "d4", name: "Naresh Upadhyay", phone: "+91 99xxxxxx13", asked: "21 Nov, 10:45", deletes: "-", hoursLeft: 0, status: "kept" as const },
];

/* ---------- Analytics (sample numbers) ---------- */

/** People who reached each of the 18 sign-up steps (sample). */
export const FUNNEL = [1240, 1180, 1105, 1040, 980, 950, 902, 870, 851, 838, 826, 640, 618, 560, 548, 470, 455, 431];
export const STATUS_COUNTS = {
  application: [{ id: "draft", n: 412 }, { id: "submitted", n: 64 }, { id: "in_review", n: 38 }, { id: "changes_requested", n: 21 }, { id: "approved", n: 286 }, { id: "rejected", n: 17 }],
  identity: [{ id: "not_started", n: 301 }, { id: "digilocker_pending", n: 44 }, { id: "manual_review", n: 12 }, { id: "verified", n: 452 }, { id: "failed", n: 9 }],
  standing: [{ id: "active", n: 790 }, { id: "suspended", n: 6 }, { id: "deletion_pending", n: 2 }, { id: "deactivated", n: 14 }],
};
export const TURNAROUND = [
  { week: "5 Oct", hours: 31 }, { week: "12 Oct", hours: 28 }, { week: "19 Oct", hours: 26 }, { week: "26 Oct", hours: 22 },
  { week: "2 Nov", hours: 19 }, { week: "9 Nov", hours: 21 }, { week: "16 Nov", hours: 17 }, { week: "23 Nov", hours: 15 },
];
export const REVIEWERS = [
  { name: "Arjun Mehta", done: 142, hours: 14 },
  { name: "Pooja Nair", done: 64, hours: 19 },
  { name: "Nisha Verma", done: 38, hours: 11 },
];
export const PASS_SHLOKAS = ["gayatri", "ganesh_dvadasha_nama", "mahamrityunjaya", "shuklambaradharam", "swasti_vachan", "mahalakshmi_ashtakam", "navagraha_brahma_murari"];
/** [passed at once, sent to a listener, not passed] in %, per shloka, adjusted per language (sample). */
export function passRates(slug: string, lang: string): [number, number, number] {
  const base = 58 + ((slug.length * 7) % 25);
  const shift = lang === "all" ? 0 : ((lang.charCodeAt(0) + lang.charCodeAt(1)) % 13) - 6;
  const pass = Math.max(30, Math.min(90, base + shift));
  const review = Math.max(6, Math.min(40, 100 - pass - 8 - (slug.length % 5)));
  return [pass, review, 100 - pass - review];
}
/** Tile map of India (col, row) with sample pandit counts. */
export const STATES: { code: string; name: string; c: number; r: number; n: number }[] = [
  { code: "JK", name: "Jammu and Kashmir", c: 2, r: 0, n: 6 },
  { code: "PB", name: "Punjab", c: 1, r: 1, n: 14 }, { code: "HP", name: "Himachal Pradesh", c: 2, r: 1, n: 9 }, { code: "UK", name: "Uttarakhand", c: 3, r: 1, n: 31 },
  { code: "RJ", name: "Rajasthan", c: 0, r: 2, n: 48 }, { code: "HR", name: "Haryana", c: 1, r: 2, n: 22 }, { code: "DL", name: "Delhi", c: 2, r: 2, n: 57 }, { code: "UP", name: "Uttar Pradesh", c: 3, r: 2, n: 164 }, { code: "BR", name: "Bihar", c: 4, r: 2, n: 71 }, { code: "SK", name: "Sikkim", c: 5, r: 2, n: 1 }, { code: "AS", name: "Assam", c: 6, r: 2, n: 12 },
  { code: "GJ", name: "Gujarat", c: 0, r: 3, n: 53 }, { code: "MP", name: "Madhya Pradesh", c: 1, r: 3, n: 66 }, { code: "CG", name: "Chhattisgarh", c: 2, r: 3, n: 15 }, { code: "JH", name: "Jharkhand", c: 3, r: 3, n: 19 }, { code: "WB", name: "West Bengal", c: 4, r: 3, n: 58 }, { code: "ML", name: "Meghalaya", c: 5, r: 3, n: 0 }, { code: "NL", name: "Nagaland", c: 6, r: 3, n: 0 },
  { code: "MH", name: "Maharashtra", c: 1, r: 4, n: 92 }, { code: "TG", name: "Telangana", c: 2, r: 4, n: 27 }, { code: "OD", name: "Odisha", c: 3, r: 4, n: 24 }, { code: "TR", name: "Tripura", c: 5, r: 4, n: 2 }, { code: "MN", name: "Manipur", c: 6, r: 4, n: 0 },
  { code: "GA", name: "Goa", c: 0, r: 5, n: 4 }, { code: "KA", name: "Karnataka", c: 1, r: 5, n: 61 }, { code: "AP", name: "Andhra Pradesh", c: 2, r: 5, n: 33 },
  { code: "KL", name: "Kerala", c: 1, r: 6, n: 38 }, { code: "TN", name: "Tamil Nadu", c: 2, r: 6, n: 49 },
];
export const TOP_PLACES = [
  { place: "Varanasi", n: 46 }, { place: "Pune", n: 38 }, { place: "Delhi", n: 57 }, { place: "Patna", n: 29 }, { place: "Bengaluru", n: 33 },
];
