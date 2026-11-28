// Local drawings for the "about you" steps, in the art contract's style: two-tone gold and maroon
// on a soft-gold circle, colours only through the art-* classes and --art-* / --camera-* tokens.
// (Candidates for src/art once the integrator agrees: dharma marks, sampradaya tilaks. Figures are FigureArt.)
import type { ReactNode } from "react";
import { FigureArt } from "../../art";

function Frame({ size = 56, children, bg = true }: { size?: number; children: ReactNode; bg?: boolean }) {
  return (
    <svg className="art about-pic" width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      {bg && <circle className="art-bg" cx="48" cy="48" r="48" />}
      {children}
    </svg>
  );
}

const DRAW: Record<string, ReactNode> = {
  // ---- dharma ----
  sanatan: <text className="art-m about-pic__om" x="48" y="70" textAnchor="middle">ॐ</text>,
  jain: (
    <>
      <rect className="art-m" x="30" y="24" width="8" height="28" rx="4" />
      <rect className="art-m" x="39.5" y="18" width="8" height="34" rx="4" />
      <rect className="art-m" x="49" y="18" width="8" height="34" rx="4" />
      <rect className="art-m" x="58.5" y="24" width="8" height="28" rx="4" />
      <path className="art-m" d="M30 44h36.5v14c0 11-8 18-18 18s-18-7-18-18Z" />
      <path className="art-m" d="M66 52c4-5 9-6 12-4-2 5-6 9-12 12Z" />
      <circle className="art-gl" cx="48" cy="58" r="9" />
      <circle className="art-m" cx="48" cy="58" r="3" />
    </>
  ),
  buddhist: (
    <>
      <circle className="about-pic__ring is-gold" cx="48" cy="48" r="24" />
      <circle className="about-pic__ring" cx="48" cy="48" r="8" />
      <path className="about-pic__spoke" d="M48 24v16M48 56v16M24 48h16M56 48h16M31 31l11 11M54 54l11 11M65 31 54 42M42 54 31 65" />
      <circle className="art-g" cx="48" cy="48" r="4" />
    </>
  ),
  sikh: (
    <>
      <circle className="about-pic__ring is-gold" cx="48" cy="52" r="16" />
      <path className="art-m" d="M48 14l5 9v41l-5 8-5-8V23Z" />
      <path className="about-pic__spoke is-thick" d="M30 40c-10 14-4 30 10 34M66 40c10 14 4 30-10 34" />
    </>
  ),
  // ---- sampradaya: tilak marks on a forehead band ----
  shaiva: (
    <>
      <rect className="art-m" x="22" y="34" width="52" height="6" rx="3" />
      <rect className="art-m" x="22" y="45" width="52" height="6" rx="3" />
      <rect className="art-m" x="22" y="56" width="52" height="6" rx="3" />
      <circle className="art-g" cx="48" cy="48" r="7" />
    </>
  ),
  vaishnava: (
    <>
      <path className="art-m" d="M32 20h8v38c0 5 3 8 8 8s8-3 8-8V20h8v38c0 10-7 16-16 16s-16-6-16-16Z" />
      <rect className="art-g" x="45" y="30" width="6" height="34" rx="3" />
    </>
  ),
  shakta: (
    <>
      <path className="art-g" d="M24 30h48L48 72Z" />
      <circle className="art-m" cx="48" cy="44" r="7" />
    </>
  ),
  smarta: (
    <>
      <circle className="art-g" cx="48" cy="48" r="10" />
      <circle className="art-m" cx="28" cy="28" r="8" />
      <circle className="art-m" cx="68" cy="28" r="8" />
      <circle className="art-m" cx="28" cy="68" r="8" />
      <circle className="art-m" cx="68" cy="68" r="8" />
    </>
  ),
};

/** One of the drawings above (dharma, sampradaya tilak, figure). */
export function AboutPic({ kind, size = 56 }: { kind: string; size?: number }) {
  // The gender figures come from the art set: shaded with --art-mid, skin and hair, so they hold in dark.
  if (kind === "man" || kind === "woman" || kind === "other") return <FigureArt kind={kind} size={size} className="about-pic" />;
  return <Frame size={size}>{DRAW[kind] ?? DRAW.sanatan}</Frame>;
}

/** The sample photo of Ramesh (no camera): the reference mock's soft abstract head and shoulders, no features. */
export function SamplePortrait() {
  return (
    <svg className="about-portrait" viewBox="0 0 120 120" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid slice">
      <rect className="about-portrait__wall" width="120" height="120" />
      <circle className="about-portrait__halo" cx="60" cy="52" r="31" />
      <path className="about-portrait__body" d="M18 122c3-24 20-36 42-36s39 12 42 36Z" />
      <ellipse className="about-portrait__face" cx="60" cy="52" rx="22" ry="25" />
    </svg>
  );
}

/** A certificate on paper, drawn inside the camera guide and in the saved thumbnail. */
export function Paper({ small = false }: { small?: boolean }) {
  return (
    <svg className={`about-paper${small ? " is-small" : ""}`} viewBox="0 0 80 100" aria-hidden="true" focusable="false">
      <rect className="about-paper__sheet" x="2" y="2" width="76" height="96" rx="4" />
      <rect className="about-paper__line is-title" x="16" y="16" width="48" height="6" rx="3" />
      <rect className="about-paper__line" x="14" y="32" width="52" height="3" rx="1.5" />
      <rect className="about-paper__line" x="14" y="40" width="44" height="3" rx="1.5" />
      <rect className="about-paper__line" x="14" y="48" width="50" height="3" rx="1.5" />
      <rect className="about-paper__line" x="14" y="56" width="36" height="3" rx="1.5" />
      <circle className="about-paper__seal" cx="58" cy="78" r="10" />
      <rect className="about-paper__line" x="14" y="80" width="26" height="3" rx="1.5" />
    </svg>
  );
}
