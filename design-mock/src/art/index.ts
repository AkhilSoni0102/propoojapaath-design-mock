// THE ART CONTRACT. The art builder replaces the drawings in ./drawings.tsx; these signatures never change.
// Every picture is a two-tone filled drawing in the mock's gold and maroon on a soft-gold circle
// (decisions: "Picture style"). Colours only through the --art-* tokens (src/kit/tokens.css), so
// both themes work. Each returns an <svg> sized `size` px (default 96), aria-hidden unless `label`.
export type ArtProps = { size?: number; label?: string; className?: string };

/** One picture per puja (26, by slug from src/data/pujas.ts). Unknown slug -> a generic kalash. */
export type PujaArtProps = ArtProps & { slug: string };
/** The four stages of the sign-up (StationStrip, Home next-step card). */
export type Stage = "profile" | "identity" | "recitation" | "review";
export type StageArtProps = ArtProps & { stage: Stage };
/** Recitation hints: too quiet, incomplete, did not match; plus the device check. */
export type HintKind = "quiet" | "incomplete" | "mismatch" | "mic" | "camera" | "light" | "offline";
export type HintArtProps = ArtProps & { kind: HintKind };
/** Identity documents and paths. */
export type DocKind = "digilocker" | "aadhaar" | "pan" | "voter" | "licence" | "passport" | "id-photo" | "selfie" | "certificate";
export type DocArtProps = ArtProps & { kind: DocKind };
/** Payout methods. */
export type PayKind = "bank" | "upi" | "later";
export type PayArtProps = ArtProps & { kind: PayKind };
/** Puja categories (src/data/pujas.ts PUJA_CATEGORIES). */
export type Category = "puja" | "path" | "shanti" | "homa" | "sanskar" | "pitru";
export type CategoryArtProps = ArtProps & { category: Category };

export { PujaArt, StageArt, HintArt, DocArt, PayArt, CategoryArt } from "./drawings";

// ADDED by the art builder (new exports only; the signatures above are unchanged).
/** Time-of-day pictures for the weekly hours (morning, day, evening). */
export type TimeKind = "sunrise" | "sun" | "moon";
export type TimeArtProps = ArtProps & { kind: TimeKind };
/** Small state marks drawn as pictures: locked, mic, tick, being checked, verified. */
export type MarkKind = "lock" | "mic" | "tick" | "checking" | "verified";
export type MarkArtProps = ArtProps & { kind: MarkKind };
export { TimeArt, MarkArt } from "./drawings";
/** Head-and-shoulders figures for the gender choice (step 1/18), shaded so they hold in dark. */
export type FigureKind = "man" | "woman" | "other";
export type FigureArtProps = ArtProps & { kind: FigureKind };
export { FigureArt } from "./drawings";
export const FIGURE_KINDS: FigureKind[] = ["man", "woman", "other"];
/** Every key, for galleries and checks. */
export const STAGES_ART: Stage[] = ["profile", "identity", "recitation", "review"];
export const HINT_KINDS: HintKind[] = ["quiet", "incomplete", "mismatch", "mic", "camera", "light", "offline"];
export const DOC_KINDS: DocKind[] = ["digilocker", "aadhaar", "pan", "voter", "licence", "passport", "id-photo", "selfie", "certificate"];
export const PAY_KINDS: PayKind[] = ["bank", "upi", "later"];
export const TIME_KINDS: TimeKind[] = ["sunrise", "sun", "moon"];
export const MARK_KINDS: MarkKind[] = ["lock", "mic", "tick", "checking", "verified"];
