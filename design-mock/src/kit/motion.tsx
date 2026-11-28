// Motion pieces, ported from reference/PPP_Mock (pandit-app/web/Motion.tsx, web/LotusMark.tsx,
// web/LogoReveal.tsx): the glowing logo, the lotus reveal, the rider progress bar and the turning mandala.
// Every animation's resting style is its final frame; reduced motion and settle() switch animation
// off (base.css) and hooks here hold no timers in that case.
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useReducedMotion, usePlatform } from "../mock/store";
import { useT } from "../i18n";

/** Image assets are copied next to index.html into assets/. */
export const ASSET = "assets/";
export const asset = (file: string) => ASSET + file;

// The mandala rings as data: URIs, filled in by build.mjs (a CSS mask from a file is blocked on a page with
// an opaque origin, such as a sandboxed iframe; a data: URI is not). Use them for every mandala mask.
declare const __MANDALA_OUTER__: string;
declare const __MANDALA_INNER__: string;
export const MANDALA_OUTER_MASK = `url("${__MANDALA_OUTER__}")`;
declare const __LOGO_MASK__: string;
// The lotus's shine sweep is masked by the logo. A mask image is fetched in CORS mode, so on a page with an opaque
// origin (a sandboxed host frame) a file URL is blocked; the data: URI (build.mjs) never is. Set once on :root
// (it is large), so every LotusMark and the travelling copy of one inherit it.
if (typeof document !== "undefined") document.documentElement.style.setProperty("--lr-logo", `url("${__LOGO_MASK__}")`);
export const MANDALA_INNER_MASK = `url("${__MANDALA_INNER__}")`;

/** The apps' system launch frame before the opening reveal (P-16). */
export const LAUNCH_MS = 400;

/** setTimeout that never runs under reduced motion or after settle() (it calls `onSkip` at once instead, if given). */
export function useMotionTimer(fn: () => void, ms: number, deps: unknown[], onSkip?: () => void) {
  const reduced = useReducedMotion();
  const cb = useRef(fn);
  cb.current = fn;
  useEffect(() => {
    if (reduced) { onSkip?.(); return; }
    const id = window.setTimeout(() => cb.current(), ms);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduced, ms, ...deps]);
}

// the glowing logo's sparkle dust uses the reveal's own field (SPARKLES below): many fine points,
// 1.5 to 4px, at uneven places and strengths, as the mock's GlowLogo sparkle layer
const SPARK_O = [0.95, 0.55, 0.8, 0.4, 0.7, 1, 0.5, 0.85, 0.6, 0.35, 0.75];

/** The whole logo with a soft breathing light behind it. `pulse` adds one burst of light (a code was accepted). */
export function GlowLogo({ size, sparkles = false, pulse = false, className = "", label }: { size: number | string; sparkles?: boolean; pulse?: boolean; className?: string; label?: string }) {
  return (
    <span className={`k-glowlogo${pulse ? " is-pulse" : ""} ${className}`} style={{ "--k-size": typeof size === "number" ? `${size}px` : size } as CSSProperties}
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <img className="k-glowlogo__light" src={asset("glow.png")} alt="" />
      <img className="k-glowlogo__mark" src={asset("logo.png")} alt="" />
      {sparkles && SPARKLES.map(([dx, dy, z, , w], i) => (
        <i key={i} style={{ "--x": dx, "--y": dy, "--z": `${(1.5 + (z - 2) * (2.5 / 3)).toFixed(2)}px`, "--o": SPARK_O[i % SPARK_O.length], "--d": `${(i * 0.29) % 1.9}s`, "--w": `${w}s` } as CSSProperties} />
      ))}
    </span>
  );
}

// Back-to-front: later images sit on top, so small petals emerge from behind big ones.
const PIECES = ["base-left", "base-right", "side-left", "side-right", "upper-left", "upper-right", "top", "big-left", "big-right"] as const;
// [dx, dy, size px, delay s, twinkle s]; dx/dy are fractions of the logo size (from the mock)
const SPARKLES: number[][] = [
  [-0.805, 0.202, 5, 1.8, 2.01], [-0.546, -0.272, 3, 1.81, 2.18], [0.305, 0.586, 2, 1.24, 2.5], [-0.196, -0.43, 3, 2.55, 2.25],
  [-0.467, -0.338, 2, 2.35, 1.3], [0.99, 0.184, 3, 1.15, 1.94], [-0.926, 0.296, 3, 1.45, 1.67], [0.586, 0.014, 4, 1.52, 2.8],
  [0.993, -0.022, 4, 1.48, 2.41], [-0.554, -0.037, 3, 2.25, 1.84], [0.427, -0.501, 2, 2.37, 1.2], [0.258, 0.814, 3, 1.66, 2.33],
  [-0.741, 0.333, 2, 2.27, 1.63], [0.614, 0.305, 3, 2.24, 1.39], [0.013, 0.484, 2, 1.8, 1.98], [-0.266, -0.476, 3, 1.39, 2.37],
  [0.604, 0.53, 2, 1.69, 2.78], [1.007, 0.002, 5, 1.99, 2.8], [0.636, 0.064, 5, 2.0, 2.12], [0.597, 0.132, 3, 1.49, 2.44],
  [-0.333, 0.502, 2, 1.21, 1.53], [-0.359, -0.338, 3, 1.66, 1.93], [0.775, -0.166, 3, 1.3, 1.82], [-0.493, -0.414, 2, 2.33, 1.6],
  [0.347, 0.711, 3, 1.39, 2.72], [0.639, -0.476, 3, 1.17, 1.37],
];

/** The lotus that opens petal by petal (kalash, big petals, small petals), with glow, sparkles and one shine.
 *  `size` sets --lr-size. Replaying it = remounting it (change its key). */
export function LotusMark({ size }: { size?: number | string }) {
  return (
    <div className="lr__mark" style={{ ...(size ? { "--lr-size": typeof size === "number" ? `${size}px` : size } : {}) } as CSSProperties} aria-hidden="true">
      <div className="lr__glow"><img src={asset("glow.png")} alt="" /></div>
      {PIECES.map((p) => <img key={p} className={`lr__p lr__p--${p}`} src={asset(`petal-${p}.png`)} alt="" />)}
      <img className="lr__p lr__p--kalash" src={asset("kalash.png")} alt="" />
      <div className="lr__shine" />
      <div className="lr__sparkles">
        {SPARKLES.map(([dx, dy, z, t, w], i) => (
          <i key={i} style={{ "--dx": dx, "--dy": dy, "--z": `${z}px`, "--t": `${t}s`, "--w": `${w}s` } as CSSProperties} />
        ))}
      </div>
    </div>
  );
}

/**
 * The opening: the mock's reveal choreography (kalash 0.15s, big petals 0.8-1.0s, small petals
 * 1.45-1.85s, glow over 2.9s, sparkles 1.1-2.6s, shine at 2.5s, the name letter by letter from 2.5s).
 * A tap anywhere skips it. After `ms` it calls onDone by itself. Under reduced motion (or after
 * settle()) the final frame shows at once, no timer runs, and a Continue button ends it.
 */
export function LogoReveal({ onDone, ms = 3700, name, final = false }: { onDone: () => void; ms?: number; name?: string; final?: boolean }) {
  const t = useT();
  const reducedOrSettled = useReducedMotion();
  const reduced = reducedOrSettled || final;
  const { app } = usePlatform();
  // The apps (P-16): about 400 ms of the system launch frame first (the Android splash / the iOS
  // launch screen: --open-bg with the still logo, no glow, no motion), then the reveal plays.
  // Reduced motion, settle() and the final state skip it.
  const [launching, setLaunching] = useState(() => app && !reduced);
  useMotionTimer(() => setLaunching(false), LAUNCH_MS, [], () => setLaunching(false));
  const done = useRef(false);
  const finish = () => { if (!done.current) { done.current = true; onDone(); } };
  useMotionTimer(() => { if (!final && !launching) finish(); }, ms, [final, launching]);
  const brand = name ?? t("kit.brand");
  if (launching && !reduced) {
    return (
      <div className="k-reveal is-launch" role="img" aria-label={brand}>
        <img className="k-reveal__launch" src={asset("logo.png")} alt="" />
      </div>
    );
  }
  return (
    <div className={`k-reveal${final ? " is-final" : ""}`} role="button" tabIndex={0} aria-label={`${brand}. ${t("kit.tapToSkip")}`}
      onClick={finish} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); finish(); } }}>
      <div className="k-reveal__lockup">
        <LotusMark />
        <p className="lr__name" aria-hidden="true">
          {Array.from(brand).map((ch, i) => <span key={i} style={{ "--i": i } as CSSProperties}>{ch}</span>)}
        </p>
        <div className="lr__rule" />
      </div>
      <p className="k-reveal__skip">{reduced ? <span className="k-btn k-btn--primary k-reveal__continue">{t("kit.continue")}</span> : t("kit.tapToSkip")}</p>
    </div>
  );
}

/**
 * The rider progress bar: gold fill, the small glowing logo on its front edge. Extended (decisions):
 * one dot per step and a small "6 / 18" count under it. With `total` it shows dots and the count;
 * `step` is 1-based. Without them it is the mock's plain rider bar driven by `value` (0..1).
 */
export function RiderBar({ value, step, total, label, onDark = false, showCount = true }: { value?: number; step?: number; total?: number; label: string; onDark?: boolean; showCount?: boolean }) {
  const t = useT();
  const v = Math.max(0, Math.min(1, total && step ? (total > 1 ? (step - 1) / (total - 1) : 1) : value ?? 0));
  const n = step ?? 0;
  return (
    <div className={`k-rider${onDark ? " is-dark" : ""}`}>
      <div className="k-rider__bar" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(v * 100)}
        aria-valuetext={total && step ? t("kit.stepAria", { n: step, total }) : undefined} style={{ "--k-v": v } as CSSProperties}>
        <span className="k-rider__track"><span /></span>
        {total && total > 1 && (
          <span className="k-rider__dots" aria-hidden="true">
            {Array.from({ length: total }, (_, i) => (
              <i key={i} className={i + 1 < n ? "is-done" : i + 1 === n ? "is-now" : ""} style={{ "--k-p": i / (total - 1) } as CSSProperties} />
            ))}
          </span>
        )}
        <span className="k-rider__logo"><GlowLogo size={34} /></span>
      </div>
      {total && step && showCount ? <span className="k-rider__count" aria-hidden="true">{t("kit.stepCount", { n: step, total })}</span> : null}
    </div>
  );
}

/** The mandala rings turning slowly around the glowing logo: the ONLY waiting indicator.
 *  `plain` is the small single-colour ring used inside buttons. Children replace the logo. */
/** `size` is pixels or any CSS length (for example "min(56cqw, 40cqh)"); the centre logo follows it. */
export function Turning({ size, plain = false, children, label }: { size: number | string; plain?: boolean; children?: ReactNode; label?: string }) {
  const css = typeof size === "number" ? `${size}px` : size;
  return (
    <span className={`k-turning${plain ? " is-plain" : ""}`} style={{ width: css, height: css }} role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <i style={{ "--k-mask": MANDALA_OUTER_MASK } as CSSProperties} />
      <i style={{ "--k-mask": MANDALA_INNER_MASK } as CSSProperties} />
      {!plain && (children ?? (typeof size === "number" ? <GlowLogo size={size * 0.46} /> : <GlowLogo size={`calc(${css} * 0.46)`} />))}
    </span>
  );
}

/** A full-screen milestone moment: the lotus blooms once with a title. A tap (or `ms`) ends it. */
export function Milestone({ title, note, onDone, ms = 3600 }: { title: string; note?: string; onDone: () => void; ms?: number }) {
  const [shown] = useState(() => Date.now());
  useMotionTimer(onDone, ms, [shown]);
  return (
    <div className="k-moment" role="status" onClick={onDone}>
      <LotusMark size="min(46cqw, 200px)" />
      <h1 className="k-title">{title}</h1>
      {note && <p className="k-intro">{note}</p>}
    </div>
  );
}
