// Surfaces and status pieces: cards, the maroon banner, badges, timeline, the four-station strip,
// the puja ring, tiles, try marks, hint card, settings rows, sheet and toast.
import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon, type IconName } from "./icons";
import { GlowLogo } from "./motion";
import { IconButton } from "./controls";
import { PujaArt, HintArt, type HintKind } from "../art";
import { useT } from "../i18n";
import type { Tone, PujaState } from "../data/status";
import { useReducedMotion, getState } from "../mock/store";
import { useSystemBack } from "../mock/back";
import { holdSheetEntry } from "../mock/router";
import { useOverlayRoot } from "./overlay";

/** The card: 16px radius, 1.5px line border, surface fill, 16x18 padding. */
export function Card({ children, className = "", tone, as: As = "section", ...rest }: { children: ReactNode; className?: string; tone?: Tone; as?: "section" | "div" | "article" | "li" } & Record<string, unknown>) {
  return <As className={`k-card${tone ? ` is-${tone}` : ""} ${className}`} {...rest}>{children}</As>;
}

/** The maroon radial surface (Home next-step card, identity card, benefit cards). Fixed light text
 *  in both themes. `verified` adds the gold outline and glow. */
export function Banner({ children, className = "", verified = false, ...rest }: { children: ReactNode; className?: string; verified?: boolean } & Record<string, unknown>) {
  return <section className={`k-banner${verified ? " is-verified" : ""} ${className}`} {...rest}>{children}</section>;
}

/** The status pill. Neutral = line border; waiting = gold; good = success; attention = attention colour.
 *  `onClick` makes it a button with a small "›"; `onDark` for the maroon surface. */
export function StatusBadge({ label, tone = "neutral", onClick, onDark = false, icon }: { label: string; tone?: Tone; onClick?: () => void; onDark?: boolean; icon?: IconName }) {
  const cls = `k-badge is-${tone}${onDark ? " is-dark" : ""}`;
  const inner = <>{icon && <Icon name={icon} size={18} />}<span>{label}</span></>;
  if (!onClick) return <span className={cls}>{inner}</span>;
  return <button type="button" className={`${cls} is-open`} onClick={onClick}>{inner}<span aria-hidden="true" className="k-badge__chev">›</span></button>;
}

export type NodeState = "done" | "now" | "todo" | "attention";

/** One node of the vertical timeline (Updates page): 30px circle joined by a 2px line. */
export function TimelineNode({ state, title, when, note, message, action, index = 0, last = false }: { state: NodeState; title: string; when?: string; note?: string; message?: string; action?: ReactNode; index?: number; last?: boolean }) {
  return (
    <li className={`k-tl__step is-${state}${last ? " is-last" : ""}`} aria-current={state === "now" || state === "attention" ? "step" : undefined}>
      <span className="k-tl__node" aria-hidden="true">{state === "done" ? <Icon name="check" size={18} /> : state === "attention" ? "!" : ""}</span>
      <div className="k-tl__text" style={{ "--k-i": index } as CSSProperties}>
        <p className="k-tl__title"><strong>{title}</strong>{when && <time>{when}</time>}</p>
        {note && <p className="k-tl__note">{note}</p>}
        {message && <p className="k-tl__msg">{message}</p>}
        {action}
      </div>
    </li>
  );
}
export function Timeline({ children, label }: { children: ReactNode; label?: string }) {
  return <ol className="k-tl" aria-label={label}>{children}</ol>;
}

export interface Station { id: string; label: string; icon: IconName; state: NodeState }

/** Four stage icons joined by a line; the glowing logo sits on the current one (decisions: Home). */
export function StationStrip({ stations, onClick, onDark = false }: { stations: Station[]; onClick?: (id: string) => void; onDark?: boolean }) {
  const t = useT();
  return (
    <ol className={`k-stations${onDark ? " is-dark" : ""}`}>
      {stations.map((s, i) => {
        const word = t(`kit.stage.${s.state}`);
        const body = (
          <>
            <span className="k-station__ring">
              <Icon name={s.icon} size={24} />
              {s.state === "now" && <span className="k-station__logo"><GlowLogo size={30} /></span>}
              {s.state === "done" && <span className="k-station__tick"><Icon name="check" size={16} /></span>}
              {s.state === "attention" && <span className="k-station__tick is-attention"><Icon name="edit" size={14} /></span>}
            </span>
            <span className="k-station__label">{s.label}</span>
          </>
        );
        return (
          <li key={s.id} className={`k-station is-${s.state}${i < stations.length - 1 ? " has-line" : ""}${i < stations.length - 1 && s.state === "done" ? " line-done" : ""}`}>
            {onClick ? <button type="button" onClick={() => onClick(s.id)} aria-label={`${s.label}: ${word}`}>{body}</button>
              : <span role="img" aria-label={`${s.label}: ${word}`}>{body}</span>}
          </li>
        );
      })}
    </ol>
  );
}

/**
 * A puja's own picture inside a ring (decisions: Puja picture). Ring states:
 * locked = dashed ring with a lock; ready = dotted gold; checking = slowly turning mandala;
 * verified = solid glowing gold with a tick. `label` shows the puja name under it.
 */
export function PujaRing({ slug, state, size = 84, label, showState = true, onClick, compact = false, className = "" }: {
  slug: string; state: PujaState; size?: number; label?: string; showState?: boolean; onClick?: () => void;
  /** No minimum width or padding: for header rows, rows of rings and inline rules. */
  compact?: boolean; className?: string;
}) {
  const cls = `k-pujaring${compact ? " is-compact" : ""}${className ? " " + className : ""}`;
  const t = useT();
  const word = t(`kit.puja.${state}`);
  const art = Math.round(size * 0.78);
  const ring = (
    <span className={`k-pring is-${state}`} style={{ "--k-ring": `${size}px` } as CSSProperties}>
      {state === "checking" && <span className="k-pring__turn"><RingMandala /></span>}
      <span className="k-pring__art"><PujaArt slug={slug} size={art} /></span>
      {state === "locked" && <span className="k-pring__badge"><Icon name="lock" size={16} /></span>}
      {state === "verified" && <span className="k-pring__badge is-good"><Icon name="check" size={16} /></span>}
    </span>
  );
  const text = (label || showState) && (
    <span className="k-pring__text">
      {label && <strong>{label}</strong>}
      {showState && <small>{word}</small>}
    </span>
  );
  const aria = label ? `${label}: ${word}` : word;
  return onClick
    ? <button type="button" className={cls} onClick={onClick} aria-label={aria}>{ring}{text}</button>
    : <span className={cls} role="img" aria-label={aria}>{ring}{text}</span>;
}

// The being-checked ring: the turning mandala's two rings (petals outside, a beaded ring inside) as
// line art bold enough to read at 64px, drawn around the drawing circle. viewBox 100: the ring's own
// circle is r 36, so the line art sits between r 38 and r 49.5.
const PETALS = Array.from({ length: 16 }, (_, i) => {
  const a = (i / 16) * Math.PI * 2;
  const w = (Math.PI * 2) / 16 / 2 * 0.86;
  const p = (r: number, t: number) => `${(50 + r * Math.cos(t)).toFixed(2)} ${(50 + r * Math.sin(t)).toFixed(2)}`;
  return `M${p(42, a - w)} Q${p(50.5, a - w * 0.55)} ${p(49.5, a)} Q${p(50.5, a + w * 0.55)} ${p(42, a + w)}`;
}).join(" ");
const BEADS = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  return [50 + 40.2 * Math.cos(a), 50 + 40.2 * Math.sin(a)];
});
function RingMandala() {
  return (
    <svg className="k-rmandala" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <g className="k-rmandala__out"><path d={PETALS} /><circle cx="50" cy="50" r="42" /></g>
      <g className="k-rmandala__in">{BEADS.map(([x, y], i) => <circle key={i} cx={x.toFixed(2)} cy={y.toFixed(2)} r="1.25" />)}<circle cx="50" cy="50" r="38" /></g>
    </svg>
  );
}

/** A large tile: a picture (or icon) over a short word. Selected = gold border and a tick. */
export function Tile({ art, icon, label, sub, selected = false, onClick, disabled }: { art?: ReactNode; icon?: IconName; label: string; sub?: string; selected?: boolean; onClick?: () => void; disabled?: boolean }) {
  return (
    <button type="button" className={`k-tile${selected ? " is-on" : ""}`} aria-pressed={onClick ? selected : undefined} onClick={onClick} disabled={disabled}>
      {selected && <span className="k-tile__tick" aria-hidden="true"><Icon name="check" size={18} /></span>}
      <span className="k-tile__art">{art ?? (icon ? <span className="k-iconcircle k-iconcircle--lg"><Icon name={icon} size={30} /></span> : null)}</span>
      <span className="k-tile__label">{label}</span>
      {sub && <span className="k-tile__sub">{sub}</span>}
    </button>
  );
}

/** Profile section tile: icon in a soft-gold circle, a short word, and a tick (done) or an empty ring. */
export function SectionTile({ icon, label, done, attention = false, onClick }: { icon: IconName; label: string; done: boolean; attention?: boolean; onClick?: () => void }) {
  const t = useT();
  return (
    <button type="button" className={`k-stile${done ? " is-done" : ""}${attention ? " is-attention" : ""}`} onClick={onClick} aria-label={`${label}: ${done ? t("kit.done") : t("kit.notDone")}`}>
      <span className="k-iconcircle"><Icon name={icon} size={24} /></span>
      <span className="k-stile__label">{label}</span>
      <span className="k-stile__mark" aria-hidden="true">{attention ? <Icon name="edit" size={14} /> : done ? <Icon name="check" size={16} /> : null}</span>
    </button>
  );
}

/** Three try marks: used ones dimmed. Never a number of points, never the word failed. */
export function TryMarks({ total = 3, used }: { total?: number; used: number }) {
  const t = useT();
  return (
    <span className="k-tries" role="img" aria-label={t("kit.tries", { n: Math.max(0, total - used), total })}>
      {Array.from({ length: total }, (_, i) => <i key={i} className={i < used ? "is-used" : ""}><Icon name="diya" size={22} /></i>)}
    </span>
  );
}

/** One hint picture with a few words (recitation not passed): calm gold, never red. */
export function HintCard({ kind, text }: { kind: Extract<HintKind, "quiet" | "incomplete" | "mismatch"> | HintKind; text?: string }) {
  const t = useT();
  const words = text ?? (["quiet", "incomplete", "mismatch"].includes(kind) ? t(`kit.hint.${kind}`) : "");
  return (
    <div className="k-hint" role="note">
      <HintArt kind={kind} size={64} />
      <p>{words}</p>
    </div>
  );
}

/** A notice card (a reviewer's message): surface card with an attention or gold edge. */
export function Notice({ title, children, tone = "attention", icon = "info" }: { title?: string; children?: ReactNode; tone?: "attention" | "waiting" | "good"; icon?: IconName }) {
  return (
    <div className={`k-notice is-${tone}`} role="note">
      <span className="k-notice__icon"><Icon name={icon} size={22} /></span>
      <div>{title && <strong>{title}</strong>}{children}</div>
    </div>
  );
}

/** Settings rows: icon in a 40px soft-gold circle, bold title, muted note, then a control or "›". */
export function Rows({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`k-rows ${className}`}>{children}</div>;
}
export function Row({ icon, title, note, end, onClick, titleId }: { icon: IconName; title: string; note?: string; end?: ReactNode; onClick?: () => void; titleId?: string }) {
  const inner = (
    <>
      <span className="k-iconcircle"><Icon name={icon} /></span>
      <span className="k-row__text"><strong id={titleId}>{title}</strong>{note && <small>{note}</small>}</span>
      {end ?? (onClick ? <span className="k-row__chev" aria-hidden="true"><Icon name="chevron" size={20} /></span> : null)}
    </>
  );
  return onClick ? <button type="button" className="k-row" onClick={onClick}>{inner}</button> : <div className="k-row">{inner}</div>;
}

/** The pandit's photo circle (gold ring). Initial when there is no photo. */
export function Avatar({ name, size = 44, photo, onDark = false }: { name: string; size?: number; photo?: string; onDark?: boolean }) {
  return (
    <span className={`k-avatar${onDark ? " is-dark" : ""}`} style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}>
      {photo ? <img src={photo} alt="" /> : <span aria-hidden="true">{name.replace(/^Pt\.\s*|^पं\.\s*/, "").trim().charAt(0)}</span>}
    </span>
  );
}

/** A soft-gold icon circle (40px; `lg` = 64px). */
export function IconCircle({ icon, lg = false }: { icon: IconName; lg?: boolean }) {
  return <span className={`k-iconcircle${lg ? " k-iconcircle--lg" : ""}`}><Icon name={icon} size={lg ? 30 : 22} /></span>;
}

/** A bottom sheet over a scrim. The scrim, the close button and system Back close it (Escape on the
 *  website; in the apps Escape is system Back). On the website an open sheet has its own history entry,
 *  so the browser's Back closes it first. Drawn in the overlay layer (see kit/overlay.ts), so it
 *  always sits at the bottom of the screen, even when opened from far down a long page. */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title: string; children: ReactNode }) {
  const t = useT();
  const root = useOverlayRoot();
  useSystemBack(open ? () => onClose() : null, "sheet");
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => (open ? holdSheetEntry(() => closeRef.current()) : undefined), [open]);
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape" && getState().platform === "website") onClose(); };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [open, onClose]);
  if (!open || !root) return null;
  return createPortal(
    <div className="k-sheet" role="presentation">
      <div className="k-sheet__scrim" onClick={onClose} />
      <div className="k-sheet__panel" role="dialog" aria-modal="true" aria-label={title}>
        <div className="k-sheet__head">
          <h2 className="k-sheet__title">{title}</h2>
          <IconButton icon="close" label={t("kit.close")} onClick={onClose} />
        </div>
        <div className="k-sheet__body">{children}</div>
      </div>
    </div>,
    root,
  );
}

/** A short message at the bottom (above the bottom tabs when they show, and above the safe area).
 *  Goes after `ms` unless reduced motion. Drawn in the overlay layer, like Sheet. */
export function Toast({ message, onDone, ms = 2600, icon = "check" }: { message: string | null; onDone?: () => void; ms?: number; icon?: IconName }) {
  const reduced = useReducedMotion();
  const root = useOverlayRoot();
  useEffect(() => {
    if (!message || reduced || !onDone) return;
    const id = window.setTimeout(onDone, ms);
    return () => window.clearTimeout(id);
  }, [message, reduced, ms, onDone]);
  if (!message || !root) return null;
  return createPortal(<div className="k-toast" role="status"><Icon name={icon} size={20} /><span>{message}</span></div>, root);
}

/** A centred empty state with a picture. */
export function Empty({ art, title, note, action }: { art?: ReactNode; title: string; note?: string; action?: ReactNode }) {
  return (
    <div className="k-empty">
      {art}
      <strong>{title}</strong>
      {note && <p className="k-muted">{note}</p>}
      {action}
    </div>
  );
}
