// Home scenarios the owner can switch between in the mock bar. Each sets the six status facts
// (three of them pandit-wide; recitation/listing facts are per puja via pujaStates) and the
// position in the sign-up flow. Builders read these from the store, never from here directly.
import type { Application, Identity, Standing, PujaState } from "./status";
import { SIGNUP_FLOW } from "./flow";

export type ScenarioId =
  | "new" | "part-way" | "ready-to-submit" | "under-review" | "changes-requested" | "rejected" | "suspended" | "verified";

export interface Scenario {
  id: ScenarioId;
  name: string;               // for the mock bar
  application: Application;
  standing: Standing;
  identity: Identity;
  flowIndex: number;          // index in SIGNUP_FLOW of the step he is on (length = all done)
  chosenPujas: string[];
  pujaStates: Record<string, PujaState>;
  /** Sections the reviewer marked to fix (changes requested). */
  fixSections: string[];
  reviewerMessage?: string;
  rejectReason?: string;
  reapplyOn?: string;
  suspendReason?: string;
  unread: number;
}

const FIVE = ["satyanarayan-katha", "griha-pravesh", "ganesh-puja", "lakshmi-puja", "rudrabhishek"];
const all = (s: PujaState) => Object.fromEntries(FIVE.map((x) => [x, s])) as Record<string, PujaState>;
const DONE = SIGNUP_FLOW.length;

export const SCENARIOS: Scenario[] = [
  { id: "new", name: "New pandit", application: "draft", standing: "active", identity: "not_started",
    flowIndex: 0, chosenPujas: [], pujaStates: {}, fixSections: [], unread: 0 },
  { id: "part-way", name: "Part-way", application: "draft", standing: "active", identity: "not_started",
    flowIndex: 7, chosenPujas: FIVE, pujaStates: all("locked"), fixSections: [], unread: 0 },
  { id: "ready-to-submit", name: "Ready to submit", application: "draft", standing: "active", identity: "verified",
    flowIndex: DONE - 2, chosenPujas: FIVE,
    pujaStates: { ...all("ready"), "satyanarayan-katha": "verified" }, fixSections: [], unread: 1 },
  { id: "under-review", name: "Under review", application: "in_review", standing: "active", identity: "verified",
    flowIndex: DONE, chosenPujas: FIVE,
    pujaStates: { ...all("ready"), "satyanarayan-katha": "verified", "griha-pravesh": "checking" }, fixSections: [], unread: 1 },
  { id: "changes-requested", name: "Changes requested", application: "changes_requested", standing: "active", identity: "verified",
    flowIndex: DONE, chosenPujas: FIVE,
    pujaStates: { ...all("ready"), "satyanarayan-katha": "verified" }, fixSections: ["tradition", "service-areas"],
    reviewerMessage: "Please add your gotra, and choose the areas you really travel to (Delhi is far from Varanasi).", unread: 2 },
  { id: "rejected", name: "Rejected", application: "rejected", standing: "active", identity: "failed",
    flowIndex: DONE, chosenPujas: FIVE, pujaStates: all("locked"), fixSections: [],
    rejectReason: "The photo on your ID card did not match your selfie, and the ID card photo was not readable.",
    reapplyOn: "24 Dec 2026", unread: 1 },
  { id: "suspended", name: "Suspended", application: "approved", standing: "suspended", identity: "verified",
    flowIndex: DONE, chosenPujas: FIVE, pujaStates: { ...all("ready"), "satyanarayan-katha": "verified", "griha-pravesh": "verified" },
    fixSections: [], suspendReason: "Families reported that you did not come to two booked pujas.", unread: 1 },
  { id: "verified", name: "Verified", application: "approved", standing: "active", identity: "verified",
    flowIndex: DONE, chosenPujas: FIVE,
    pujaStates: { "satyanarayan-katha": "verified", "griha-pravesh": "verified", "ganesh-puja": "checking", "lakshmi-puja": "ready", "rudrabhishek": "locked" },
    fixSections: [], unread: 3 },
];

export const scenarioById = (id: string) => SCENARIOS.find((s) => s.id === id);
