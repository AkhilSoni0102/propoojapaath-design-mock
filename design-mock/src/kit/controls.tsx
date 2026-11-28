// Controls: buttons, fields, OTP boxes, chips, switch, speaker. Mock values: pills, 1.5px borders,
// 12px input radius, the gold gradient as the ONE primary button. Floors: 48px targets, 15px text.
import { useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type TextareaHTMLAttributes } from "react";
import { Icon, type IconName } from "./icons";
import { Turning } from "./motion";
import { useT } from "../i18n";
import { useReducedMotion } from "../mock/store";

export type ButtonVariant = "primary" | "secondary" | "small" | "link" | "danger" | "wide" | "on-dark";

type BtnProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & {
  variant?: ButtonVariant;
  /** The label shown now. */
  label: string;
  /** Every label this button can ever show (e.g. ["Save", "Saving…", "Saved"]). The button reserves
   *  room for the longest, so it never changes size when the label swaps. */
  labels?: string[];
  icon?: IconName;
  iconEnd?: IconName;
  busy?: boolean;
  block?: boolean;
  /** A small picture before the label (e.g. the DigiLocker drawing); replaces `icon`. */
  art?: ReactNode;
};

/** The button. Labels sit stacked in one grid cell (all but the current one invisible), so swapping
 *  Save / Saving… / Saved, or Play / Playing, keeps one size. */
export function Button({ variant = "secondary", label, labels, icon, iconEnd, busy, block, art, className = "", type = "button", ...rest }: BtnProps) {
  const all = labels && labels.length ? Array.from(new Set([label, ...labels])) : [label];
  const lead = busy ? <span className="k-btn__icon"><Turning size={22} plain /></span> : icon ? <span className="k-btn__icon"><Icon name={icon} size={22} /></span> : null;
  const end = iconEnd ? <span className="k-btn__icon"><Icon name={iconEnd} size={22} /></span> : null;
  // a full-width button that keeps one size for several labels: the icons travel with the label
  // (never pinned to the far edges) and the label sits in the middle of the reserved height
  const inside = !!block && all.length > 1;
  return (
    <button type={type} className={`k-btn k-btn--${variant}${block ? " is-block" : ""}${busy ? " is-busy" : ""} ${className}`} aria-busy={busy || undefined} {...rest}>
      {art ? <span className="k-btn__art" aria-hidden="true">{art}</span> : null}
      {inside ? null : lead}
      <span className={`k-btn__labels${inside ? " is-inside" : ""}`}>
        {all.map((l) => (
          <span key={l} className={l === label ? "is-on" : ""} aria-hidden={l === label ? undefined : true}>
            {inside ? lead : null}{inside ? <span className="k-btn__text">{l}</span> : l}{inside ? end : null}
          </span>
        ))}
      </span>
      {inside ? null : end}
    </button>
  );
}

/** Sign in with Apple (iOS only, P-19): full width, the Google button's 50px height and capsule,
 *  the Apple logo and Apple's own words. Black in light, white in dark (--apple-btn-*), never gold.
 *  `kind`: "signin" = "Sign in with Apple" (sign-in), "continue" = "Continue with Apple" (google-link). */
export function AppleButton({ kind = "signin", label, className = "", ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & { kind?: "signin" | "continue"; label?: string }) {
  const t = useT();
  return (
    <button type="button" className={`k-btn k-btn--apple is-block ${className}`} {...rest}>
      <svg className="k-btn__apple" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
        <path fill="currentColor" d="M16.37 12.62c-.02-2.3 1.88-3.4 1.97-3.46-1.07-1.57-2.74-1.78-3.33-1.8-1.42-.14-2.77.84-3.49.84-.72 0-1.83-.82-3.01-.8-1.55.02-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.31 1.16-.05 1.6-.75 3-.75s1.79.75 3.01.73c1.25-.02 2.04-1.13 2.8-2.25.88-1.29 1.24-2.54 1.26-2.6-.03-.01-2.42-.93-2.47-3.72zM14.08 5.85c.64-.78 1.07-1.85.95-2.93-.92.04-2.04.61-2.7 1.39-.59.69-1.11 1.79-.97 2.85 1.03.08 2.08-.52 2.72-1.31z" />
      </svg>
      <span>{label ?? t(kind === "continue" ? "kit.apple.continue" : "kit.apple.signIn")}</span>
    </button>
  );
}

/** A round 48px icon button (back, close, menu). `label` is its accessible name. */
export function IconButton({ icon, label, variant = "plain", badge, className = "", ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> & { icon: IconName; label: string; variant?: "plain" | "outline" | "gold" | "on-dark"; badge?: number }) {
  return (
    <button type="button" className={`k-iconbtn k-iconbtn--${variant} ${className}`} aria-label={label} title={label} {...rest}>
      <Icon name={icon} size={24} />
      {badge ? <b className="k-iconbtn__badge" aria-hidden="true">{badge > 9 ? "9+" : badge}</b> : null}
    </button>
  );
}

type FieldShell = { label: string; hint?: string; error?: string; optional?: boolean; prefix?: string; icon?: IconName };

/** A labelled text field: 12px radius, 1.5px border, min 50px. The error sits right under the field. */
export function Input({ label, hint, error, optional, prefix, icon, id, className = "", ...rest }: FieldShell & InputHTMLAttributes<HTMLInputElement>) {
  const auto = useId();
  const fid = id ?? auto;
  const t = useT();
  return (
    <div className={`k-field${error ? " has-error" : ""} ${className}`}>
      <label className="k-field__label" htmlFor={fid}>{label}{optional && <span className="k-field__opt"> ({t("kit.optional")})</span>}</label>
      {hint && <p className="k-field__hint" id={`${fid}-hint`}>{hint}</p>}
      <div className="k-field__box">
        {icon && <span className="k-field__icon"><Icon name={icon} /></span>}
        {prefix && <span className="k-field__prefix">{prefix}</span>}
        <input id={fid} className="k-input" aria-invalid={!!error || undefined} aria-describedby={[hint ? `${fid}-hint` : "", error ? `${fid}-err` : ""].filter(Boolean).join(" ") || undefined} {...rest} />
      </div>
      {error && <p className="k-field__error" id={`${fid}-err`} role="alert"><Icon name="info" size={18} />{error}</p>}
    </div>
  );
}

export function TextArea({ label, hint, error, optional, id, className = "", ...rest }: FieldShell & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const auto = useId();
  const fid = id ?? auto;
  const t = useT();
  return (
    <div className={`k-field${error ? " has-error" : ""} ${className}`}>
      <label className="k-field__label" htmlFor={fid}>{label}{optional && <span className="k-field__opt"> ({t("kit.optional")})</span>}</label>
      {hint && <p className="k-field__hint">{hint}</p>}
      <textarea id={fid} className="k-input k-input--area" aria-invalid={!!error || undefined} {...rest} />
      {error && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{error}</p>}
    </div>
  );
}

/** Six large boxes for the SMS code. Typing moves along; paste fills all. */
export function OtpBoxes({ value, onChange, length = 6, error, label, disabled }: { value: string; onChange: (v: string) => void; length?: number; error?: string; label: string; disabled?: boolean }) {
  const t = useT();
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const digits = Array.from({ length }, (_, i) => value[i] ?? "");
  const set = (i: number, d: string) => {
    const clean = d.replace(/\D/g, "");
    if (clean.length > 1) { onChange(clean.slice(0, length)); refs.current[Math.min(clean.length, length) - 1]?.focus(); return; }
    const next = (value.slice(0, i) + clean + value.slice(i + 1)).slice(0, length);
    onChange(next);
    if (clean && i < length - 1) refs.current[i + 1]?.focus();
  };
  return (
    <fieldset className={`k-otp${error ? " has-error" : ""}`}>
      <legend className="k-field__label">{label}</legend>
      <div className="k-otp__boxes">
        {digits.map((d, i) => (
          <input key={i} ref={(el) => { refs.current[i] = el; }} className={`k-otp__box${d ? " is-filled" : ""}`} inputMode="numeric" autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={length} value={d} disabled={disabled} aria-label={t("kit.otpDigit", { n: i + 1 })} aria-invalid={!!error || undefined}
            onChange={(e) => set(i, e.target.value)}
            onKeyDown={(e) => { if (e.key === "Backspace" && !d && i > 0) { refs.current[i - 1]?.focus(); onChange(value.slice(0, i - 1) + value.slice(i)); } }} />
        ))}
      </div>
      {error && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{error}</p>}
    </fieldset>
  );
}

export interface ChipOption { value: string; label: string; icon?: IconName; lang?: string }

/** Choice chips (single or multi). Selected: gold border, gold-soft fill, a tick. */
export function Chips({ options, value, onChange, multi = false, label, columns, disabled = false }: { options: ChipOption[]; value: string[]; onChange: (v: string[]) => void; multi?: boolean; label: string; columns?: number; disabled?: boolean }) {
  return (
    <div className={`k-chips${columns ? " is-grid" : ""}`} role={multi ? "group" : "radiogroup"} aria-label={label} style={columns ? { gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` } : undefined}>
      {options.map((o) => {
        const on = value.includes(o.value);
        return (
          <button key={o.value} type="button" lang={o.lang} className={`k-chip${on ? " is-on" : ""}`}
            role={multi ? "checkbox" : "radio"} aria-checked={on} disabled={disabled}
            onClick={() => onChange(multi ? (on ? value.filter((v) => v !== o.value) : [...value, o.value]) : [o.value])}>
            <span className="k-chip__tick" aria-hidden="true">{on ? <Icon name="check" size={18} /> : o.icon ? <Icon name={o.icon} size={18} /> : null}</span>
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

/** The mock's switch: 56x34 pill; on = gold. Wrapped in a 48px target. */
export function Switch({ checked, onChange, label, disabled, labelledBy }: { checked: boolean; onChange: (v: boolean) => void; label?: string; disabled?: boolean; labelledBy?: string }) {
  return (
    <button type="button" role="switch" className="k-switch" aria-checked={checked} aria-label={labelledBy ? undefined : label} aria-labelledby={labelledBy} disabled={disabled} onClick={() => onChange(!checked)}>
      <span className="k-switch__track"><i /></span>
    </button>
  );
}

/**
 * The round speaker that reads the step aloud. In the mock it only animates: it glows while
 * "speaking" and stops by itself after a few seconds (no timer under reduced motion: tap again to stop).
 */
export function SpeakerButton({ speaking: controlled, onToggle, ms = 4000, onDark = false }: { speaking?: boolean; onToggle?: (v: boolean) => void; ms?: number; onDark?: boolean }) {
  const t = useT();
  const [own, setOwn] = useState(false);
  const speaking = controlled ?? own;
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!speaking || reduced || controlled !== undefined) return;
    const id = window.setTimeout(() => setOwn(false), ms);
    return () => window.clearTimeout(id);
  }, [speaking, reduced, ms, controlled]);
  const toggle = () => { const v = !speaking; setOwn(v); onToggle?.(v); };
  return (
    <button type="button" className={`k-speaker${speaking ? " is-speaking" : ""}${onDark ? " is-dark" : ""}`} aria-pressed={speaking} aria-label={speaking ? t("kit.speaking") : t("kit.speaker")} title={t("kit.speaker")} onClick={toggle}>
      <Icon name="speaker" size={24} />
      <span className="k-speaker__waves" aria-hidden="true"><i /><i /><i /></span>
    </button>
  );
}
