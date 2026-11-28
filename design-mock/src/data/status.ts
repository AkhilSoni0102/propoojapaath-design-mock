// The plan's six independent status facts (docs/phase-1-plan.md, "State rules"). Never one status.
// Labels are for staff screens (English) and, where a pandit sees them, en/hi/ml.
export type Tone = "neutral" | "waiting" | "good" | "attention";

export type Application = "draft" | "submitted" | "in_review" | "approved" | "changes_requested" | "rejected";
export type Standing = "active" | "suspended" | "deactivated" | "deletion_pending" | "deleted";
export type Identity = "not_started" | "digilocker_pending" | "liveness_pending" | "verified" | "manual_review" | "failed" | "doc_scan_pending";
export type Attempt = "created" | "uploading" | "uploaded" | "processing" | "scored_pass" | "scored_fail" | "in_human_review" | "invalid" | "system_error";
export type ShlokaVerification = "not_started" | "in_progress" | "passed_auto" | "in_review" | "attempts_exhausted" | "passed_manual" | "rejected";
export type Listing = "draft" | "awaiting_verification" | "verified" | "paused" | "removed" | "blocked";

export interface StatusFacts {
  application: Application;
  standing: Standing;
  identity: Identity;
}

type Label = { en: string; hi: string; ml?: string; tone: Tone };

export const APPLICATION: Record<Application, Label> = {
  draft: { en: "Not submitted", hi: "अभी जमा नहीं", ml: "സമർപ്പിച്ചിട്ടില്ല", tone: "neutral" },
  submitted: { en: "Submitted", hi: "जमा हो गया", ml: "സമർപ്പിച്ചു", tone: "waiting" },
  in_review: { en: "Under review", hi: "जाँच में", ml: "പരിശോധനയിൽ", tone: "waiting" },
  approved: { en: "Approved", hi: "स्वीकृत", ml: "അംഗീകരിച്ചു", tone: "good" },
  changes_requested: { en: "Changes needed", hi: "बदलाव ज़रूरी", ml: "മാറ്റം വേണം", tone: "attention" },
  rejected: { en: "Not approved", hi: "स्वीकृत नहीं", ml: "അംഗീകരിച്ചില്ല", tone: "attention" },
};
export const STANDING: Record<Standing, Label> = {
  active: { en: "Active", hi: "सक्रिय", ml: "സജീവം", tone: "good" },
  suspended: { en: "Suspended", hi: "निलंबित", ml: "താൽക്കാലികമായി നിർത്തി", tone: "attention" },
  deactivated: { en: "Deactivated", hi: "बंद किया", ml: "നിർജ്ജീവമാക്കി", tone: "neutral" },
  deletion_pending: { en: "Deletion in 48 hours", hi: "48 घंटे में हटेगा", ml: "48 മണിക്കൂറിൽ നീക്കും", tone: "attention" },
  deleted: { en: "Deleted", hi: "हटाया गया", ml: "നീക്കി", tone: "neutral" },
};
export const IDENTITY: Record<Identity, Label> = {
  not_started: { en: "Not started", hi: "शुरू नहीं", ml: "തുടങ്ങിയില്ല", tone: "neutral" },
  digilocker_pending: { en: "DigiLocker pending", hi: "डिजीलॉकर बाकी", ml: "ഡിജിലോക്കർ ബാക്കി", tone: "waiting" },
  liveness_pending: { en: "Selfie check pending", hi: "सेल्फ़ी जाँच बाकी", ml: "സെൽഫി ബാക്കി", tone: "waiting" },
  verified: { en: "Identity verified", hi: "पहचान सत्यापित", ml: "തിരിച്ചറിയൽ സ്ഥിരീകരിച്ചു", tone: "good" },
  manual_review: { en: "Identity check by team", hi: "टीम पहचान जाँच रही है", ml: "ടീം പരിശോധിക്കുന്നു", tone: "waiting" },
  failed: { en: "Identity not matched", hi: "पहचान मेल नहीं खाई", ml: "പൊരുത്തപ്പെട്ടില്ല", tone: "attention" },
  doc_scan_pending: { en: "ID photo sent", hi: "पहचान पत्र की फ़ोटो भेजी", ml: "ഐഡി ഫോട്ടോ അയച്ചു", tone: "waiting" },
};
export const ATTEMPT: Record<Attempt, Label> = {
  created: { en: "Created", hi: "बनाया", tone: "neutral" },
  uploading: { en: "Uploading", hi: "भेजा जा रहा है", tone: "waiting" },
  uploaded: { en: "Uploaded", hi: "भेज दिया", tone: "waiting" },
  processing: { en: "Scoring", hi: "जाँच जारी", tone: "waiting" },
  scored_pass: { en: "Passed", hi: "सफल", tone: "good" },
  scored_fail: { en: "Below pass mark", hi: "अंक कम", tone: "attention" },
  in_human_review: { en: "With a listener", hi: "टीम सुन रही है", tone: "waiting" },
  invalid: { en: "Invalid (not counted)", hi: "अमान्य (गिना नहीं)", tone: "neutral" },
  system_error: { en: "System error (not counted)", hi: "तकनीकी गड़बड़ी (गिना नहीं)", tone: "neutral" },
};
export const SHLOKA_VERIFICATION: Record<ShlokaVerification, Label> = {
  not_started: { en: "Not started", hi: "शुरू नहीं", tone: "neutral" },
  in_progress: { en: "In progress", hi: "जारी", tone: "waiting" },
  passed_auto: { en: "Passed", hi: "सफल", tone: "good" },
  in_review: { en: "Being checked", hi: "जाँच जारी", tone: "waiting" },
  attempts_exhausted: { en: "Tries used", hi: "प्रयास पूरे", tone: "attention" },
  passed_manual: { en: "Passed (by a listener)", hi: "सफल (टीम द्वारा)", tone: "good" },
  rejected: { en: "Not passed", hi: "सफल नहीं", tone: "attention" },
};
export const LISTING: Record<Listing, Label> = {
  draft: { en: "Draft", hi: "मसौदा", tone: "neutral" },
  awaiting_verification: { en: "Verify to unlock", hi: "पाठ के बाद खुलेगी", tone: "neutral" },
  verified: { en: "Live", hi: "लाइव", tone: "good" },
  paused: { en: "Paused", hi: "रुकी हुई", tone: "neutral" },
  removed: { en: "Removed", hi: "हटाई गई", tone: "neutral" },
  blocked: { en: "Blocked", hi: "रोकी गई", tone: "attention" },
};

/** The six facts, for staff screens that list them. */
export const STATUS_FACTS = [
  { id: "application", name: "Application", values: APPLICATION },
  { id: "standing", name: "Standing", values: STANDING },
  { id: "identity", name: "Identity", values: IDENTITY },
  { id: "attempt", name: "Recitation attempt", values: ATTEMPT },
  { id: "shloka", name: "Shloka verification", values: SHLOKA_VERIFICATION },
  { id: "listing", name: "Listing (pandit x puja)", values: LISTING },
] as const;

/** What the pandit's puja picture shows (decisions: PujaRing). Derived from shloka verification + listing. */
export type PujaState = "locked" | "ready" | "checking" | "verified";
export const PUJA_STATE_TONE: Record<PujaState, Tone> = { locked: "neutral", ready: "waiting", checking: "waiting", verified: "good" };
