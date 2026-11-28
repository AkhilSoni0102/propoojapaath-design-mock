// Small local pieces for the manage package. Candidates for the kit (listed in the builder report):
// SampleTag, ChartCard, Player (recording stand-in), TextStandIn, Gauge, TickCell, ArtDisc, Segmented.
import { useState, type ReactNode } from "react";
import { Icon, IconCircle, Button, type IconName } from "../../kit";
import { SHLOKAS } from "../../data/shlokas";

/** "Sample data" label: once per page that shows numbers (in the page head), never on every card. */
export function SampleTag() {
  return <span className="mg-sample"><Icon name="info" size={18} />Sample data</span>;
}

/** A card with an icon circle and a short title (the page head carries the one sample-data label). */
export function ChartCard({ icon, title, children, sample = false, end, className = "" }: { icon: IconName; title: string; children: ReactNode; sample?: boolean; end?: ReactNode; className?: string }) {
  return (
    <section className={`oc-card mg-chart ${className}`}>
      <header className="mg-chart__head">
        <IconCircle icon={icon} />
        <h2>{title}</h2>
        <span className="k-grow" />
        {end}
        {sample && <SampleTag />}
      </header>
      {children}
    </section>
  );
}

/** A soft-gold disc holding a drawing (puja art, category art). */
export function ArtDisc({ children, size = 72 }: { children: ReactNode; size?: number }) {
  return <span className="mg-disc" style={{ width: size, height: size }}>{children}</span>;
}

const WAVE = [6, 12, 18, 10, 22, 30, 16, 26, 34, 20, 12, 28, 36, 24, 14, 30, 22, 10, 18, 26, 32, 16, 8, 20, 28, 14, 22, 12, 6, 16, 24, 10];

/** Recording stand-in: one play button that keeps its size (Play / Pause), a drawn waveform, the length. */
export function Player({ seconds, who, big = false, label = "Play recording", onPlay }: { seconds: number; who?: string; big?: boolean; label?: string; onPlay?: () => void }) {
  const [on, setOn] = useState(false);
  const toggle = () => { if (!on) onPlay?.(); setOn(!on); };
  const len = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
  return (
    <div className={`mg-player${big ? " is-big" : ""}${on ? " is-on" : ""}`}>
      <Button variant={on ? "secondary" : "primary"} icon={on ? "pause" : "play"} label={on ? "Pause" : label} labels={[label, "Pause"]} onClick={toggle} aria-pressed={on} />
      <div className="mg-player__wave" aria-hidden="true">
        {WAVE.map((h, i) => <i key={i} style={{ height: `${h + (big ? 8 : 0)}px` }} className={on && i < 13 ? "is-played" : ""} />)}
      </div>
      <span className="mg-player__time">{on ? "0:19" : "0:00"} / {len}</span>
      {who && <span className="mg-player__who"><Icon name="mic" size={18} />{who}</span>}
    </div>
  );
}

/**
 * The shloka text stand-in. The mock never shows shloka text (names only), so the Devanagari NAME is
 * set large and the verse lines are drawn as rules with verse marks.
 */
export function TextStandIn({ slug, lines = [92, 78, 88, 64], large = false, locked = false, caption = "Shloka text" }: { slug: string; lines?: number[]; large?: boolean; locked?: boolean; caption?: string }) {
  const s = SHLOKAS[slug];
  return (
    <div className={`mg-text${large ? " is-large" : ""}${locked ? " is-locked" : ""}`}>
      <p className="mg-text__dev">{s?.short ?? slug}</p>
      <p className="oc-muted">{caption}</p>
      <div className="mg-text__lines" aria-label="Verse lines">
        {lines.map((w, i) => (
          <span key={i} className="mg-text__line"><i style={{ width: `${w}%` }} /><b aria-hidden="true">{i % 2 ? "॥" : "।"}</b></span>
        ))}
      </div>
    </div>
  );
}

/** A ring gauge with the value in the middle; `pass` draws a gold tick badge. */
export function Gauge({ value, pass, size = 120, mark }: { value: number; pass: boolean; size?: number; mark?: number }) {
  const r = 46, c = 2 * Math.PI * r;
  const markAngle = mark !== undefined ? (mark / 100) * 360 - 90 : 0;
  const mx = 60 + r * Math.cos((markAngle * Math.PI) / 180), my = 60 + r * Math.sin((markAngle * Math.PI) / 180);
  return (
    <span className={`mg-gauge${pass ? " is-pass" : ""}`} style={{ width: size, height: size }}>
      <svg viewBox="0 0 120 120" width={size} height={size} aria-hidden="true">
        <circle cx="60" cy="60" r={r} className="mg-gauge__track" />
        <circle cx="60" cy="60" r={r} className="mg-gauge__fill" strokeDasharray={`${(value / 100) * c} ${c}`} transform="rotate(-90 60 60)" />
        {mark !== undefined && <circle cx={mx} cy={my} r="5" className="mg-gauge__mark" />}
      </svg>
      <strong>{value}</strong>
      {pass && <span className="mg-gauge__tick"><Icon name="check" size={18} /></span>}
    </span>
  );
}

/** One matrix cell: a gold tick, an empty dash, or a short word (masked, own...). */
export function TickCell({ v }: { v: string }) {
  if (v === "yes") return <span className="mg-tick" role="img" aria-label="Yes"><Icon name="check" size={18} /></span>;
  if (v === "no") return <span className="mg-tick is-no" role="img" aria-label="No" />;
  return <span className="mg-tick is-part">{v}</span>;
}

/** Big option cards with an icon (a segmented choice that reads at a glance). */
export function Segmented<T extends string>({ options, value, onChange, disabled, label }: { options: { id: T; label: string; icon: IconName; line?: string; off?: boolean; badge?: ReactNode }[]; value: T; onChange: (v: T) => void; disabled?: boolean; label: string }) {
  return (
    <div className="mg-seg" role="radiogroup" aria-label={label}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={o.id === value} disabled={disabled || o.off} className={o.id === value ? "is-on" : ""} onClick={() => onChange(o.id)}>
          <span className="k-iconcircle"><Icon name={o.icon} /></span>
          <strong>{o.label}</strong>
          {o.line && <small>{o.line}</small>}
          {o.badge}
          {o.id === value && <span className="mg-seg__tick"><Icon name="check" size={18} /></span>}
        </button>
      ))}
    </div>
  );
}

/** A big friendly "where you are" header line: icon circle, title, one short line. */
export function Lead({ icon, title, line, end }: { icon: IconName; title: string; line?: string; end?: ReactNode }) {
  return (
    <div className="mg-lead">
      <span className="k-iconcircle k-iconcircle--lg"><Icon name={icon} size={30} /></span>
      <div className="mg-lead__text"><strong>{title}</strong>{line && <p>{line}</p>}</div>
      {end}
    </div>
  );
}
