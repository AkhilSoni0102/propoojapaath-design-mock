// Sample work for the portal's daily queues (work package). All names, numbers and places are
// invented. The portal is English only (decisions, Admin portal). Shloka TEXT never appears: the
// listening card draws the text as blocks and names the shloka.
import { PANDITS, RAMESH, type Pandit } from "../../data/pandits";

export const byId = (id: string): Pandit => PANDITS.find((p) => p.id === id) ?? PANDITS[0];
export const shortName = (p: Pandit) => p.name.en.replace(/^Pt\.\s*/, "").split(" ")[0];
export const TODAY = "Tuesday, 24 November";

// ---------------- listening ----------------
export interface Recording {
  id: string;
  /** When he recorded it ("24 Nov 2026, 07:00"); "waited" is worked out from it. */
  at: string;
  pandit: string;          // pandit id
  puja: string;            // puja slug
  shloka: string;          // shloka slug
  tryNo: number;
  kind: "below" | "asked" | "audit";
  score: number;
  coverage: number;
  accuracy: number;
  skip: string;
  control: "Clear" | "Close";
  face: string;
  length: string;
  waiting: string;
  /** Which text blocks the scorer marked weak (line*10 + block). */
  weak: number[];
}

export const RECORDINGS: Recording[] = [
  { id: "r-1", at: "24 Nov 2026, 07:00", pandit: "p-1001", puja: "griha-pravesh", shloka: "ganesh_dvadasha_nama", tryNo: 1, kind: "below", score: 72, coverage: 91, accuracy: 74, skip: "3 s", control: "Clear", face: "3 of 3", length: "0:48", waiting: "5 h", weak: [3, 4, 15, 26, 27] },
  { id: "r-2", at: "24 Nov 2026, 08:00", pandit: "p-1002", puja: "satyanarayan-katha", shloka: "shantakaram", tryNo: 2, kind: "below", score: 66, coverage: 84, accuracy: 69, skip: "5 s", control: "Clear", face: "3 of 3", length: "0:41", waiting: "4 h", weak: [1, 2, 12, 13, 14, 25] },
  { id: "r-3", at: "24 Nov 2026, 09:00", pandit: "p-1005", puja: "durga-puja", shloka: "sarvamangala", tryNo: 1, kind: "below", score: 78, coverage: 96, accuracy: 79, skip: "1 s", control: "Clear", face: "3 of 3", length: "0:36", waiting: "3 h", weak: [22] },
  { id: "r-4", at: "24 Nov 2026, 10:00", pandit: "p-1010", puja: "mundan", shloka: "swasti_vachan", tryNo: 1, kind: "below", score: 58, coverage: 70, accuracy: 63, skip: "9 s", control: "Close", face: "2 of 3", length: "0:52", waiting: "2 h", weak: [5, 6, 7, 16, 17, 24, 25] },
  { id: "r-5", at: "24 Nov 2026, 11:00", pandit: "p-1013", puja: "kaal-sarp-dosh-shanti", shloka: "mahamrityunjaya", tryNo: 3, kind: "asked", score: 76, coverage: 93, accuracy: 77, skip: "2 s", control: "Clear", face: "3 of 3", length: "0:39", waiting: "1 h", weak: [11, 21] },
  { id: "a-1", at: "23 Nov 2026, 12:00", pandit: "p-1003", puja: "ganapati-homa", shloka: "shuklambaradharam", tryNo: 1, kind: "audit", score: 88, coverage: 98, accuracy: 89, skip: "0 s", control: "Clear", face: "3 of 3", length: "0:34", waiting: "1 day", weak: [] },
  { id: "a-2", at: "22 Nov 2026, 12:00", pandit: "p-1007", puja: "griha-pravesh", shloka: "samudravasane_devi", tryNo: 1, kind: "audit", score: 93, coverage: 99, accuracy: 94, skip: "0 s", control: "Clear", face: "3 of 3", length: "0:31", waiting: "2 days", weak: [] },
];
export const TO_HEAR = RECORDINGS.filter((r) => r.kind !== "audit");
export const AUDITS = RECORDINGS.filter((r) => r.kind === "audit");

/** Block widths for the drawn shloka text (4 lines; deterministic). */
export const TEXT_LINES: number[][] = [
  [3, 5, 2, 4, 3, 6, 2, 4],
  [4, 2, 5, 3, 3, 4, 5, 2],
  [2, 6, 3, 4, 2, 5, 3, 4],
];

// ---------------- identity checks ----------------
export interface IdCase {
  id: string;
  pandit: string;
  path: "digilocker" | "documents";
  why: string;
  waiting: string;
  match?: number;
  /** [label, on his profile, from DigiLocker or the card, same?] */
  facts: [string, string, string, boolean][];
}

export const ID_CASES: IdCase[] = [
  { id: "i-1", pandit: "p-1002", path: "digilocker", why: "Face match low", waiting: "6 h", match: 61,
    facts: [["Name", "Suresh Mishra", "Suresh Kumar Mishra", true], ["Date of birth", "12 Mar 1974", "12 Mar 1974", true], ["Gender", "Male", "Male", true], ["Address", "Prayagraj 211001", "Daraganj, Prayagraj 211006", false]] },
  { id: "i-2", pandit: "p-1010", path: "documents", why: "ID card photo", waiting: "3 h",
    facts: [["Name", "Sanjay Upadhyay", "Sanjay Upadhyay", true], ["Date of birth", "2 Jul 1990", "2 Jul 1990", true], ["Card", "Voter ID", "Voter ID ••••3381", true]] },
  { id: "i-3", pandit: "p-1012", path: "digilocker", why: "Selfie tries used", waiting: "1 h", match: 74,
    facts: [["Name", "Jagdish Bhatt", "Jagdish Prasad Bhatt", true], ["Date of birth", "5 Jan 1960", "5 Jan 1960", true], ["Gender", "Male", "Male", true], ["Address", "Haridwar 249401", "Kankhal, Haridwar 249408", false]] },
];

// ---------------- change requests ----------------
export interface ChangeField { label: string; icon: "user" | "camera" | "bank" | "calendar"; old: string; asked: string; photo?: boolean; masked?: boolean; full?: [string, string] }
export interface ChangeCase { id: string; pandit: string; asked: string; fields: ChangeField[] }

export const CHANGES: ChangeCase[] = [
  { id: "c-1", pandit: "p-1011", asked: "Today, 09:20", fields: [
    { label: "Photo", icon: "camera", old: "Photo from 30 Oct", asked: "New photo", photo: true },
    { label: "Legal name", icon: "user", old: "Narayan Rao", asked: "Narayana Rao" },
  ] },
  { id: "c-2", pandit: "p-1007", asked: "Yesterday, 18:05", fields: [
    { label: "Bank account", icon: "bank", old: "SBI ••••4521", asked: "HDFC ••••7730", masked: true, full: ["SBI 3021 0045 4521 · SBIN0001234", "HDFC 5010 0277 7730 · HDFC0000456"] },
  ] },
];

// ---------------- the pandit page (Ramesh) ----------------
export const R = PANDITS[0];
export const PRICES: Record<string, { price: number; outside?: boolean }> = {
  "satyanarayan-katha": { price: 3100 },
  "griha-pravesh": { price: 31000, outside: true },
  "ganesh-puja": { price: 2100 },
  "lakshmi-puja": { price: 3100 },
  "rudrabhishek": { price: 5100 },
};
export const ATTEMPTS = [
  { shloka: "shantakaram", puja: "satyanarayan-katha", when: "22 Nov, 10:12", score: 91, result: "Passed" as const, tone: "good" as const },
  { shloka: "ganesh_dvadasha_nama", puja: "griha-pravesh", when: "23 Nov, 18:40", score: 72, result: "With a listener" as const, tone: "waiting" as const },
  { shloka: "ganesh_dvadasha_nama", puja: "ganesh-puja", when: "23 Nov, 18:31", score: 0, result: "Not counted (no voice)" as const, tone: "neutral" as const },
];
export const WEEK = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const SLOTS = ["Morning", "Afternoon", "Evening"];
/** Ramesh's usual free times: [day][slot]. */
export const FREE: boolean[][] = [
  [true, false, true], [true, false, true], [true, true, true], [true, false, true], [true, false, true], [true, true, false], [true, true, false],
];
export { RAMESH };
