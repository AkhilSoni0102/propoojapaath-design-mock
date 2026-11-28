// The portal's facts about each pandit, worked out from the sample data plus what staff did in this
// visit (kept in the mock store's scratch). Every portal page reads a pandit through live(), so the
// Pandits list badge, the review checklist, the Identity / Pujas / Recitations / History tabs, the
// queue counts and the dashboard always agree after any sequence of clicks.
//
// What staff do is stored as facts, never as finished labels:
//   facts.rec      recording id -> Passed / Not passed (Listening), with who and when
//   facts.id       pandit id    -> Verified / Ask again / Not matched (Identity checks)
//   work.decisions pandit id    -> approve / changes / reject (the review card)
//   facts.decided  pandit id    -> who, when and what was asked (the review card)
//   work.views     identity / payout views (Show buttons, opened cases)
import { getState, setScratch, useMock, type MockState } from "../mock/store";
import { PANDITS, type Pandit } from "../data/pandits";
import type { Identity, PujaState, Tone, Application } from "../data/status";
import { pujaBySlug } from "../data/pujas";
import { SHLOKAS } from "../data/shlokas";
import { SIGNED_IN } from "../data/staff";
import { RECORDINGS, ID_CASES, CHANGES, type Recording, type IdCase } from "./work/data";
import { AUDIT } from "./manage/data";

export { NOW, parseWhen, fmtWhen, fmtDay, waited, stamp } from "./time";
import { parseWhen, fmtWhen, stamp } from "./time";
const DAY = 86_400_000;
const MIN = 60_000;

export const me = () => SIGNED_IN[getState().role].name;

// ---------------------------------------------------------------- stored facts

export interface RecFact { result: "pass" | "fail"; label: string; t: number; by: string }
export interface IdFact { result: "ok" | "again" | "fail"; what?: string; reason?: string; t: number; by: string }
export interface DecidedFact { t: number; by: string; fix?: string[]; message?: string; reason?: string }

const rec = (s: MockState) => (s.scratch["facts.rec"] as Record<string, RecFact> | undefined) ?? {};
const ids = (s: MockState) => (s.scratch["facts.id"] as Record<string, IdFact> | undefined) ?? {};
const decisions = (s: MockState) => (s.scratch["work.decisions"] as Record<string, "approve" | "changes" | "reject"> | undefined) ?? {};
const decidedAt = (s: MockState) => (s.scratch["facts.decided"] as Record<string, DecidedFact> | undefined) ?? {};
const chDone = (s: MockState) => (s.scratch["work.chDone"] as string[] | undefined) ?? [];

/** Listening: Passed / Not passed for one recording (undefined takes the decision back). */
export function setRecFact(id: string, f: Omit<RecFact, "t" | "by"> | undefined) {
  const all = { ...rec(getState()) };
  if (f) all[id] = { ...f, t: stamp(), by: me() }; else delete all[id];
  setScratch("facts.rec", all);
}
/** Identity checks: the decision on one pandit's case (undefined takes it back). */
export function setIdFact(pandit: string, f: Omit<IdFact, "t" | "by"> | undefined) {
  const all = { ...ids(getState()) };
  if (f) all[pandit] = { ...f, t: stamp(), by: me() }; else delete all[pandit];
  setScratch("facts.id", all);
}
/** The review card's decision: who and when, and what was asked (undefined takes it back). */
export function setDecidedFact(pandit: string, f: Omit<DecidedFact, "t" | "by"> | undefined) {
  const all = { ...decidedAt(getState()) };
  if (f) all[pandit] = { ...f, t: stamp(), by: me() }; else delete all[pandit];
  setScratch("facts.decided", all);
}
export const recFact = (s: MockState, id: string): RecFact | undefined => rec(s)[id];
export const idFact = (s: MockState, pandit: string): IdFact | undefined => ids(s)[pandit];
export const decidedFact = (s: MockState, pandit: string): DecidedFact | undefined => decidedAt(s)[pandit];

// ---------------------------------------------------------------- recordings and cases

/** The shloka beside a recording is always one the puja requires in the catalogue (its first one if
 *  the sample named any other). */
export function recShloka(r: Recording): string {
  const p = pujaBySlug(r.puja);
  return p && !p.shlokaOptions.includes(r.shloka) ? p.shloka : r.shloka;
}
export const recAt = (r: Recording) => parseWhen(r.at);
/** Recordings still waiting in Listening (To hear or the audit), oldest first. */
export const openRecordings = (s: MockState, audit: boolean) =>
  RECORDINGS.filter((r) => (r.kind === "audit") === audit && !rec(s)[r.id]).sort((a, b) => recAt(a) - recAt(b));
/** Identity cases still waiting, oldest first. */
export const openCases = (s: MockState): IdCase[] =>
  ID_CASES.filter((c) => !ids(s)[c.pandit]).sort((a, b) => caseAt(a) - caseAt(b));
export const caseAt = (c: IdCase) => parseWhen(PANDITS.find((p) => p.id === c.pandit)?.kyc?.sentOn);
export const openChanges = (s: MockState) => CHANGES.filter((c) => !chDone(s).includes(c.id));

// ---------------------------------------------------------------- one pandit, live

/** His puja states after the Listening decisions: a pass verifies that puja and every puja of his that
 *  shares the shloka; Not passed sends them back to "ready" (recite again). */
export function pujasOf(s: MockState, p: Pandit): Record<string, PujaState> {
  const out = { ...p.pujas };
  const facts = RECORDINGS.filter((r) => r.pandit === p.id && rec(s)[r.id]).sort((a, b) => rec(s)[a.id].t - rec(s)[b.id].t);
  for (const r of facts) {
    const f = rec(s)[r.id];
    const sh = recShloka(r);
    const sharing = Object.keys(out).filter((slug) => slug === r.puja || !!pujaBySlug(slug)?.shlokaOptions.includes(sh));
    for (const slug of sharing) {
      if (f.result === "pass") out[slug] = "verified";
      else if (r.kind === "audit" ? out[slug] === "verified" : out[slug] === "checking" || slug === r.puja) out[slug] = "ready";
    }
  }
  return out;
}

export function identityOf(s: MockState, p: Pandit): Identity {
  const f = ids(s)[p.id];
  if (!f) return p.identity;
  if (f.result === "ok") return "verified";
  if (f.result === "fail") return "failed";
  return f.what === "selfie" ? "liveness_pending" : f.what === "digilocker" ? "digilocker_pending" : "not_started";
}

export function applicationOf(s: MockState, p: Pandit): Application {
  const d = decisions(s)[p.id];
  return d === "approve" ? "approved" : d === "changes" ? "changes_requested" : d === "reject" ? "rejected" : p.application;
}

export const reviewableApp = (a: Application) => a === "in_review" || a === "submitted";

/** The one "what is needed next" badge, from his facts (decisions: Pandit list). */
function nextOf(s: MockState, base: Pandit, app: Application, identity: Identity, pujas: Record<string, PujaState>): Pandit["next"] {
  if (base.standing === "suspended") return { label: "Suspended", tone: "attention" };
  const n = Object.values(pujas).filter((x) => x === "verified").length;
  const total = Object.keys(pujas).length;
  if (app === "approved") {
    if (openChanges(s).some((c) => c.pandit === base.id)) return { label: "Asked for a change", tone: "waiting" };
    return { label: `${n} of ${total} pujas live`, tone: "good" };
  }
  if (app === "rejected") return decisions(s)[base.id] === "reject" ? { label: "May re-apply 24 Dec", tone: "neutral" } : base.next;
  if (app === "changes_requested") return { label: "Waiting for pandit", tone: "neutral" };
  if (app === "draft") return base.next;
  const caseOpen = !ids(s)[base.id] && ID_CASES.some((c) => c.pandit === base.id);
  if (identity === "verified" && n > 0) return { label: "Needs review", tone: "waiting" };
  if (caseOpen) return { label: "Needs identity check", tone: "waiting" };
  const toHear = RECORDINGS.filter((r) => r.pandit === base.id && r.kind !== "audit" && !rec(s)[r.id]);
  if (toHear.length) return toHear.some((r) => r.kind === "asked") ? { label: "Asked for a listener", tone: "attention" } : { label: "Recitation to hear", tone: "waiting" };
  if (identity !== "verified") return { label: "Waiting for his identity", tone: "neutral" };
  return { label: "Waiting for a recitation", tone: "neutral" };
}

/** A pandit as the portal shows him now. */
export function live(s: MockState, p: Pandit): Pandit {
  const application = applicationOf(s, p);
  const identity = identityOf(s, p);
  const pujas = pujasOf(s, p);
  return { ...p, application, identity, pujas, next: nextOf(s, p, application, identity, pujas) };
}
export const livePandits = (s: MockState) => PANDITS.map((p) => live(s, p));
export function usePandits(): Pandit[] { return livePandits(useMock()); }
export const liveById = (s: MockState, id: string) => live(s, PANDITS.find((p) => p.id === id) ?? PANDITS[0]);
/** Applications waiting for a decision (the menu count, the dashboard tile and the list filter). */
export const waitingApps = (s: MockState) => livePandits(s).filter((p) => reviewableApp(p.application));

// ---------------------------------------------------------------- his recitation attempts

export interface Attempt {
  id: string;
  shloka: string;
  puja: string;
  t: number;
  score: number;
  result: string;
  tone: Tone;
  /** The recording, when it is (or was) in the Listening queue. */
  rec?: Recording;
  /** Weak parts of an earlier try (no recording of its own in the queue); line*10 + block. */
  weak?: number[];
  /** Still waiting in Listening (To hear, or the auto-pass audit). */
  open?: boolean;
  by?: string;
  kind: "scored" | "heard" | "tries" | "invalid";
}

const hash = (x: string) => [...x].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7);

export function attemptsOf(s: MockState, shown: Pandit): Attempt[] {
  // the sample's own facts (before this visit); this visit's decisions come in through the recordings
  const p = PANDITS.find((x) => x.id === shown.id) ?? shown;
  const out: Attempt[] = [];
  const recs = RECORDINGS.filter((r) => r.pandit === p.id);
  // passes from before this visit, one per shloka (pujas sharing it were verified together)
  const covered = new Set<string>();
  recs.forEach((r) => covered.add(recShloka(r)));
  const verified = Object.keys(p.pujas).filter((k) => p.pujas[k] === "verified" && !recs.some((r) => r.puja === k));
  const start = parseWhen(p.joined) + DAY - 110 * MIN; // the day after he joined, 10:10
  verified.forEach((slug, i) => {
    const pz = pujaBySlug(slug);
    if (!pz || pz.shlokaOptions.some((x) => covered.has(x))) return;
    const sh = pz.shloka;
    covered.add(sh);
    out.push({ id: `h-${p.id}-${slug}`, shloka: sh, puja: slug, t: start + i * 9 * MIN, score: 84 + (hash(sh) % 10), result: "Passed at once", tone: "good", kind: "scored" });
  });
  for (const r of recs) {
    const t = recAt(r);
    const sh = recShloka(r);
    for (let k = 1; k < r.tryNo; k++) {
      // an earlier try scored lower, so it was weak in the same parts and in a few more
      const extra = [1, 12, 23, 6, 17, 25].filter((x) => !r.weak.includes(x)).slice(0, r.tryNo - k + 1);
      out.push({ id: `${r.id}-try${k}`, shloka: sh, puja: r.puja, t: t - (r.tryNo - k) * DAY, score: r.score - 9 + k * 3, result: `Try ${k}: under the pass mark`, tone: "neutral", kind: "tries", weak: [...r.weak, ...extra].sort((a, b) => a - b) });
    }
    const f = rec(s)[r.id];
    if (r.kind === "audit") {
      out.push({ id: r.id, shloka: sh, puja: r.puja, t, score: r.score, rec: r, open: !f, kind: "scored", by: f?.by,
        result: !f ? "Passed at once" : f.result === "pass" ? "Pass stands (audit)" : "Pass taken back (audit)", tone: !f || f.result === "pass" ? "good" : "attention" });
    } else {
      out.push({ id: r.id, shloka: sh, puja: r.puja, t, score: r.score, rec: r, open: !f, kind: f ? "heard" : "scored", by: f?.by,
        result: !f ? "With a listener" : f.result === "pass" ? "Passed by a listener" : "Not passed", tone: !f ? "waiting" : f.result === "pass" ? "good" : "attention" });
    }
  }
  if (p.id === "p-1001") {
    // Ramesh once recorded with the sound off: not counted, so it used no try
    out.push({ id: "x-ramesh-novoice", shloka: "ganesh_dvadasha_nama", puja: "ganesh-puja", t: parseWhen("24 Nov 2026, 06:51"), score: 0, result: "Not counted (no voice)", tone: "neutral", kind: "invalid" });
  }
  return out.sort((a, b) => b.t - a.t);
}

// ---------------------------------------------------------------- his history

export interface HistoryItem { t: number; when: string; who: string; what: string; badge?: string; tone?: Tone; note?: string }

const FIX_NAMES: Record<string, string> = {
  "name-photo": "name and photo", experience: "experience", tradition: "tradition", education: "education", intro: "intro",
  "choose-pujas": "pujas", "puja-details": "dakshina", "service-areas": "areas", weekly: "times", "home-address": "home address",
};
const shortOf = (slug: string) => SHLOKAS[slug]?.short ?? slug;
const firstName = (p: Pandit) => p.name.en.replace(/^Pt\.\s*/, "").split(" ")[0];

export function historyOf(s: MockState, shown: Pandit): HistoryItem[] {
  const p = PANDITS.find((x) => x.id === shown.id) ?? shown;
  const him = firstName(p);
  const k = p.kyc;
  const items: Omit<HistoryItem, "when">[] = [];
  items.push({ t: parseWhen(p.joined, 9, 30), who: him, what: "Signed up with his mobile number" });
  if (p.submitted) items.push({ t: parseWhen(p.submitted, 19, 5), who: him, what: "Sent for review", badge: "Submitted", tone: "waiting" });
  if (k?.path && k.sentOn) {
    const sent = parseWhen(k.sentOn);
    items.push({ t: sent, who: him, what: k.path === "digilocker" ? "Shared his details from DigiLocker and took a selfie" : `Sent photos of his ${k.card?.split(" ••")[0] ?? "ID card"} and a selfie` });
    if (k.checkedOn && (p.identity === "verified" || p.identity === "failed")) {
      const ok = p.identity === "verified";
      items.push({ t: parseWhen(k.checkedOn), who: k.path === "digilocker" ? "DigiLocker" : "Arjun Mehta",
        what: ok ? `Identity verified${k.match !== undefined ? `, face match ${k.match}` : ""}` : `Identity not matched${k.match !== undefined ? `, face match ${k.match}` : ""}`,
        badge: ok ? "Verified" : "Not matched", tone: ok ? "good" : "attention" });
    } else if (k.path === "digilocker" && k.match !== undefined && k.match < 80) {
      items.push({ t: sent + MIN, who: "DigiLocker", what: `Face match ${k.match}, under 80: sent to a person`, badge: "Identity check", tone: "waiting" });
    } else if (k.path === "documents") {
      items.push({ t: sent + MIN, who: "System", what: "ID card photos wait for a person", badge: "Identity check", tone: "waiting" });
    }
  }
  for (const a of attemptsOf(s, p)) {
    const sh = shortOf(a.shloka);
    if (a.kind === "invalid") { items.push({ t: a.t, who: "Scorer", what: `${sh} not counted: no voice heard` }); continue; }
    if (a.kind === "tries") { items.push({ t: a.t, who: "Scorer", what: `${sh}, ${a.result.toLowerCase()} (${a.score})`, badge: "Recitation", tone: "neutral" }); continue; }
    if (a.rec && a.rec.kind !== "audit") {
      items.push({ t: a.t, who: "Scorer", what: `${sh} sent to a listener (${a.score}, pass mark ${SHLOKAS[a.shloka]?.passMark ?? 80})`, badge: "To hear", tone: "waiting" });
      const f = rec(s)[a.rec.id];
      if (f) items.push({ t: f.t, who: f.by, what: `${sh}: ${f.result === "pass" ? "passed" : "not passed"} after listening (${f.label})`, badge: f.result === "pass" ? "Passed" : "Not passed", tone: f.result === "pass" ? "good" : "attention" });
      continue;
    }
    items.push({ t: a.t, who: "Scorer", what: `${sh} passed at once (${a.score})`, badge: "Passed", tone: "good" });
    if (a.rec && rec(s)[a.rec.id]) {
      const f = rec(s)[a.rec.id];
      items.push({ t: f.t, who: f.by, what: f.result === "pass" ? `${sh}: the pass stands (audit)` : `${sh}: the pass was taken back (audit)`, badge: "Audit", tone: f.result === "pass" ? "good" : "attention" });
    }
  }
  const idf = ids(s)[p.id];
  if (idf) {
    items.push({ t: idf.t, who: idf.by,
      what: idf.result === "ok" ? `Identity verified after a manual check${k?.match !== undefined ? ` (face match ${k.match})` : ""}` : idf.result === "again" ? `Asked him to send ${idf.what === "selfie" ? "a new selfie" : idf.what === "digilocker" ? "his DigiLocker details" : "a new ID card photo"} again` : `Identity not matched${idf.reason ? ` (${idf.reason})` : ""}`,
      badge: idf.result === "ok" ? "Verified" : idf.result === "again" ? "Asked again" : "Not matched", tone: idf.result === "ok" ? "good" : idf.result === "again" ? "waiting" : "attention" });
  }
  const d = decisions(s)[p.id];
  const df = decidedAt(s)[p.id];
  if (d && df) {
    items.push({ t: df.t, who: df.by, badge: "Decision", tone: d === "approve" ? "good" : d === "changes" ? "waiting" : "attention",
      what: d === "approve" ? "Approved" : d === "changes" ? `Asked for changes: ${(df.fix ?? []).map((x) => FIX_NAMES[x] ?? x).join(", ")}` : `Not approved${df.reason ? `: ${df.reason}` : ""}`,
      note: df.message || undefined });
  }
  const views = (s.scratch["work.views"] as { t?: number; when: string; what: string; who: string; why?: string; pandit?: string }[] | undefined) ?? [];
  views.filter((v) => (v.pandit ?? "p-1001") === p.id).forEach((v) => items.push({ t: v.t ?? parseWhen(v.when), who: v.who, what: v.what + (v.why ? ` (${v.why})` : ""), badge: "Viewed", tone: "neutral" }));
  AUDIT.filter((a) => a.pandit === p.id).forEach((a) => items.push({ t: parseWhen(a.when), who: a.who, what: a.what, badge: a.kind === "decision" ? "Decision" : "Viewed", tone: a.kind === "decision" ? "waiting" : "neutral", note: a.reason ? `Reason: ${a.reason}` : undefined }));
  return items.sort((a, b) => b.t - a.t).map((x) => ({ ...x, when: fmtWhen(x.t) }));
}
