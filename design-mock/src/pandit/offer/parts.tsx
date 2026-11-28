// Local pieces for the offer package. Candidates for the kit (see the builder report):
// FestivalArt, HomeLockArt, AreaArt, PriceScale, Stepper, WeekGrid, MonthCalendar, AnswerPair, useScreenPreset.
import { useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Button, Chips, Icon, IconButton, Input, Switch, type IconName } from "../../kit";
import { PujaArt } from "../../art";
import { useT } from "../../i18n";
import { formatRupees } from "../../data/pujas";

// ---------------------------------------------------------------------------------------------
// Screen-state preset: local values start from the screen state's preset. When the state changes
// from outside (mock bar, test hook) the values reset to the new preset; when this screen moves
// itself to another state (`goState`) the values are kept.
export function useScreenPreset<T>(state: string, preset: (s: string) => T, setScreenState: (s: string) => void) {
  const [value, setValue] = useState<T>(() => preset(state));
  const internal = useRef(false);
  const last = useRef(state);
  if (last.current !== state) {
    last.current = state;
    if (!internal.current) setValue(preset(state));
    internal.current = false;
  }
  const goState = (s: string) => {
    if (s === state) return;
    internal.current = true;
    setScreenState(s);
  };
  return [value, setValue, goState] as const;
}

export const scrollTop = () => { try { window.scrollTo({ top: 0 }); } catch { /* no window */ } };

// ---------------------------------------------------------------------------------------------
// Pictures in the art style (two-tone gold and maroon on a soft-gold circle; art.css classes only).
function Frame({ size = 96, children, className = "" }: { size?: number; children: ReactNode; className?: string }) {
  return (
    <svg className={`art ${className}`} width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <circle className="art-bg" cx="48" cy="48" r="48" />
      {children}
    </svg>
  );
}

/** Private home: a house with a padlock in front. */
export function HomeLockArt({ size = 104 }: { size?: number }) {
  return (
    <Frame size={size}>
      <path className="art-m" d="M18 46 48 22l30 24h-8v28H26V46Z" />
      <rect className="art-gl" x="36" y="50" width="12" height="24" rx="2" />
      <rect className="art-c" x="54" y="50" width="10" height="10" rx="2" />
      <path className="art-g" d="M58 60v-6a8 8 0 0 1 16 0v6h-4.5v-6a3.5 3.5 0 0 0-7 0v6Z" />
      <rect className="art-g" x="54" y="59" width="24" height="20" rx="4" />
      <circle className="art-m" cx="66" cy="68" r="3" />
      <rect className="art-m" x="64.8" y="69" width="2.4" height="6" rx="1.2" />
    </Frame>
  );
}

/** Service area: a pin inside two soft rings. */
export function AreaArt({ size = 104 }: { size?: number }) {
  return (
    <Frame size={size}>
      <circle className="art-gl" cx="48" cy="58" r="30" opacity="0.55" />
      <circle className="art-g" cx="48" cy="58" r="17" opacity="0.6" />
      <path className="art-m" d="M48 66s-15-13-15-25a15 15 0 0 1 30 0c0 12-15 25-15 25Z" />
      <circle className="art-gl" cx="48" cy="40" r="6" />
    </Frame>
  );
}

/** Weekly times: a sun over a calendar card. */
export function WeekArt({ size = 96 }: { size?: number }) {
  return (
    <Frame size={size}>
      <rect className="art-m" x="20" y="34" width="56" height="42" rx="7" />
      <rect className="art-c" x="26" y="48" width="44" height="22" rx="3" />
      <rect className="art-g" x="30" y="52" width="10" height="6" rx="2" /><rect className="art-g" x="43" y="52" width="10" height="6" rx="2" />
      <rect className="art-gl" x="56" y="52" width="10" height="6" rx="2" /><rect className="art-g" x="30" y="61" width="10" height="6" rx="2" />
      <circle className="art-g" cx="48" cy="24" r="9" />
      <path className="art-gl" d="M48 8v6M34 16l4 4M62 16l-4 4" stroke="none" />
      <rect className="art-gl" x="46.5" y="8" width="3" height="7" rx="1.5" />
    </Frame>
  );
}

// Festivals that have a matching puja use that puja's picture; the rest get a small drawing here.
const FEST_PUJA: Record<string, string> = {
  trident: "rudrabhishek", kalash: "satyanarayan-katha", thread: "upanayana", ganesha: "ganesh-puja",
  water: "shraddh-pitru-tarpan", goddess: "durga-puja", lamp: "lakshmi-puja",
};
const FEST_DRAWN: Record<string, ReactNode> = {
  sun: (
    <>
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} className="art-gl" x="46" y="16" width="4" height="12" rx="2" transform={`rotate(${i * 45} 48 48)`} />
      ))}
      <circle className="art-g" cx="48" cy="48" r="15" />
      <path className="art-m" d="M20 66c10-5 18-5 28 0s18 5 28 0v6c-10 5-18 5-28 0s-18-5-28 0Z" />
    </>
  ),
  colours: (
    <>
      <circle className="art-m" cx="36" cy="40" r="13" />
      <circle className="art-g" cx="58" cy="38" r="12" />
      <circle className="art-gl" cx="48" cy="60" r="13" />
      <circle className="art-c" cx="40" cy="36" r="3" />
    </>
  ),
  bow: (
    <>
      <path className="art-m" d="M30 18c22 8 22 52 0 60l-3-4c17-8 17-44 0-52Z" />
      <rect className="art-gl" x="28" y="47" width="46" height="3" rx="1.5" />
      <path className="art-g" d="m70 41 10 7.5L70 56Z" />
    </>
  ),
  flute: (
    <>
      <rect className="art-m" x="14" y="44" width="68" height="9" rx="4.5" transform="rotate(-20 48 48)" />
      {[0, 1, 2, 3].map((i) => <circle key={i} className="art-gl" cx={38 + i * 9} cy={52 - i * 3.3} r="2" />)}
      <path className="art-g" d="M64 30c6-10 14-10 16-6-4 0-8 4-10 10Z" />
      <circle className="art-gl" cx="74" cy="26" r="3" />
    </>
  ),
};

export function FestivalArt({ icon, size = 64 }: { icon: string; size?: number }) {
  const slug = FEST_PUJA[icon];
  if (slug) return <PujaArt slug={slug} size={size} />;
  return <Frame size={size}>{FEST_DRAWN[icon] ?? FEST_DRAWN.sun}</Frame>;
}

// ---------------------------------------------------------------------------------------------
/** A small heading inside a step: line icon in a soft-gold circle and a few words. */
export function Label({ icon, children, id }: { icon: IconName; children: ReactNode; id?: string }) {
  return (
    <h2 className="offer-label" id={id}>
      <span className="k-iconcircle"><Icon name={icon} size={20} /></span>
      <span>{children}</span>
    </h2>
  );
}

/** The suggested price range drawn as a small scale with the pandit's price as a marker.
 *  `note` (the much-higher / much-lower warning) takes the key line's place, so the point of that state
 *  sits right under the scale on a short phone; the range stays in the scale's spoken label. */
export function PriceScale({ price, min, max, note }: { price: number; min: number; max: number; note?: ReactNode }) {
  const t = useT();
  const hi = max * 2;
  const pos = (n: number) => Math.min(100, Math.max(0, (n / hi) * 100));
  const over = price > hi;
  const marker = price > 0 ? Math.min(97, Math.max(3, pos(price))) : null;
  const usual = t("offer.usual", { min: formatRupees(min), max: formatRupees(max) });
  return (
    <div className="offer-scale">
      <div className="offer-scale__track" role="img" aria-label={price > 0 ? t("offer.scaleAria", { price: formatRupees(price), min: formatRupees(min), max: formatRupees(max) }) : usual}>
        <span className="offer-scale__band" style={{ left: `${pos(min)}%`, width: `${pos(max) - pos(min)}%` } as CSSProperties} />
        {marker !== null && (
          <span className={`offer-scale__mark${over ? " is-over" : ""}`} style={{ left: `${marker}%` } as CSSProperties}>
            {over ? <Icon name="forward" size={16} /> : null}
          </span>
        )}
      </div>
      {note ?? <p className="offer-scale__key" aria-hidden="true"><i />{usual}</p>}
    </div>
  );
}

/** A minus / number / plus stepper; both buttons 48px. */
export function Stepper({ value, onChange, min = 1, max = 11, format }: { value: number; onChange: (n: number) => void; min?: number; max?: number; format: (n: number) => string }) {
  const t = useT();
  return (
    <span className="offer-stepper">
      <IconButton icon="minus" label={t("offer.less")} variant="outline" disabled={value <= min} onClick={() => onChange(Math.max(min, value - 1))} />
      <output className="offer-stepper__value" aria-live="polite" aria-label={format(value)}>{value}</output>
      <IconButton icon="plus" label={t("offer.more")} variant="outline" disabled={value >= max} onClick={() => onChange(Math.min(max, value + 1))} />
    </span>
  );
}

/** On / off mark drawn by shape: a filled disc with a tick (on) or an empty ring (off). */
export function OnMark({ on }: { on: boolean }) {
  return <span className={`offer-mark${on ? " is-on" : ""}`} aria-hidden="true">{on ? <Icon name="check" size={18} /> : null}</span>;
}

// ---------------------------------------------------------------------------------------------
// Weekly grid
export type Week = boolean[][]; // [day 0..6 (Mon..Sun)][slot 0..2]
export const SLOTS: { key: string; hours: string; icon: IconName }[] = [
  { key: "offer.morning", hours: "offer.morningHours", icon: "sunrise" },
  { key: "offer.afternoon", hours: "offer.afternoonHours", icon: "sun" },
  { key: "offer.evening", hours: "offer.eveningHours", icon: "moon" },
];

/** Short weekday names Monday..Sunday in the current language (falls back to English). */
export function weekdayNames(lang: string, style: "short" | "narrow" = "short"): string[] {
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(2024, 0, 1 + i);
    try { return d.toLocaleDateString(`${lang}-IN`, { weekday: style }); } catch { return d.toLocaleDateString("en-IN", { weekday: style }); }
  });
}

export function WeekGrid({ week, onChange, lang }: { week: Week; onChange: (w: Week) => void; lang: string }) {
  const t = useT();
  const days = weekdayNames(lang);
  const set = (d: number, s: number, v: boolean) => onChange(week.map((row, i) => row.map((c, j) => (i === d && j === s ? v : c))));
  const column = (s: number) => {
    const all = week.every((row) => row[s]);
    onChange(week.map((row) => row.map((c, j) => (j === s ? !all : c))));
  };
  return (
    <div className="offer-week" role="group" aria-label={t("offer.weekly.intro")}>
      <span className="offer-week__corner" aria-hidden="true" />
      {SLOTS.map((slot, s) => {
        const all = week.every((row) => row[s]);
        return (
          <button key={slot.key} type="button" className={`offer-week__head${all ? " is-on" : ""}`} aria-pressed={all}
            aria-label={t("offer.wholeColumn", { slot: t(slot.key) })} onClick={() => column(s)}>
            <Icon name={slot.icon} size={28} />
            <strong>{t(slot.key)}</strong>
            <small>{t(slot.hours)}</small>
          </button>
        );
      })}
      {days.map((day, d) => (
        <div key={d} className="offer-week__row" role="presentation">
          <span className="offer-week__day">{day}</span>
          {SLOTS.map((slot, s) => {
            const on = week[d][s];
            return (
              <button key={slot.key} type="button" role="checkbox" aria-checked={on} className={`offer-week__cell${on ? " is-on" : ""}`}
                aria-label={`${day}, ${t(slot.key)}: ${on ? t("offer.free") : t("offer.notFree")}`} onClick={() => set(d, s, !on)}>
                <OnMark on={on} />
              </button>
            );
          })}
        </div>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Month calendar with marks: day off = struck through with a slash; leave = a joined band.
export const iso = (y: number, m: number, d: number) => `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
export const TODAY = "2026-11-24";

export interface Leave { from: string; to: string }

export function monthName(y: number, m: number, lang: string) {
  const d = new Date(y, m, 1);
  try { return d.toLocaleDateString(`${lang}-IN`, { month: "long", year: "numeric" }); } catch { return d.toLocaleDateString("en-IN", { month: "long", year: "numeric" }); }
}
export function shortDate(isoDate: string, lang: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  const dt = new Date(y, m - 1, d);
  try { return dt.toLocaleDateString(`${lang}-IN`, { day: "numeric", month: "short" }); } catch { return isoDate; }
}

export function MonthCalendar({ year, month, offs, leaves, pending, onDay, onMonth, lang }: {
  year: number; month: number; offs: string[]; leaves: Leave[]; pending?: string | null;
  onDay: (isoDate: string) => void; onMonth: (delta: number) => void; lang: string;
}) {
  const t = useT();
  const first = new Date(year, month, 1);
  const lead = (first.getDay() + 6) % 7; // Monday first
  const count = new Date(year, month + 1, 0).getDate();
  const heads = weekdayNames(lang, "narrow");
  const inLeave = (d: string) => leaves.find((l) => d >= l.from && d <= l.to);
  const minMonth = 2026 * 12 + 10; // November 2026 (today)
  return (
    <div className="offer-cal">
      <div className="offer-cal__nav">
        <IconButton icon="back" label={t("offer.prevMonth")} variant="outline" disabled={year * 12 + month <= minMonth} onClick={() => onMonth(-1)} />
        <strong aria-live="polite">{monthName(year, month, lang)}</strong>
        <IconButton icon="forward" label={t("offer.nextMonth")} variant="outline" onClick={() => onMonth(1)} />
      </div>
      <div className="offer-cal__grid" role="group" aria-label={monthName(year, month, lang)}>
        {heads.map((h, i) => <span key={i} className="offer-cal__head" aria-hidden="true">{h}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={`b${i}`} aria-hidden="true" />)}
        {Array.from({ length: count }, (_, i) => {
          const day = i + 1;
          const d = iso(year, month, day);
          const past = d < TODAY;
          const off = offs.includes(d);
          const lv = inLeave(d);
          const col = (lead + i) % 7;
          const cls = [
            "offer-cal__day",
            past ? "is-past" : "",
            off ? "is-off" : "",
            lv ? "is-leave" : "",
            lv && (d === lv.from || col === 0 || day === 1) ? "is-start" : "",
            lv && (d === lv.to || col === 6 || day === count) ? "is-end" : "",
            d === TODAY ? "is-today" : "",
            pending === d ? "is-pending" : "",
          ].filter(Boolean).join(" ");
          const state = lv ? t("offer.leave") : off ? t("offer.dayOff") : "";
          return (
            <button key={d} type="button" className={cls} disabled={past} onClick={() => onDay(d)}
              aria-label={`${shortDate(d, lang)}${d === TODAY ? `, ${t("offer.today")}` : ""}${state ? `: ${state}` : ""}`}
              aria-pressed={off || !!lv}>
              <span>{day}</span>
            </button>
          );
        })}
      </div>
      <div className="offer-cal__key" aria-hidden="true">
        <span><i className="offer-cal__swatch is-off" />{t("offer.dayOff")}</span>
        <span><i className="offer-cal__swatch is-leave" />{t("offer.leave")}</span>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
/** Two answer buttons ("I am available" / "Not available"); the chosen one is drawn by shape. */
export function AnswerPair({ value, onChange, label }: { value: "free" | "busy" | "unset"; onChange: (v: "free" | "busy") => void; label: string }) {
  const t = useT();
  return (
    <div className="offer-answer" role="radiogroup" aria-label={label}>
      <button type="button" role="radio" aria-checked={value === "free"} className={`offer-answer__btn is-free${value === "free" ? " is-on" : ""}`} onClick={() => onChange("free")}>
        <span className="offer-answer__mark" aria-hidden="true">{value === "free" ? <Icon name="check" size={18} /> : null}</span>
        <span>{t("offer.available")}</span>
      </button>
      <button type="button" role="radio" aria-checked={value === "busy"} className={`offer-answer__btn is-busy${value === "busy" ? " is-on" : ""}`} onClick={() => onChange("busy")}>
        <span className="offer-answer__mark" aria-hidden="true">{value === "busy" ? <Icon name="close" size={16} /> : null}</span>
        <span>{t("offer.notAvailable")}</span>
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------
// Exact times (the website's TimesEditor, apps/web/ui/ob/steps-offer.tsx): the same on the sign-up
// step and the Availability tab. "Every week" (Monday first) and "One day only" (by date), each row
// with its remove button; one action, "Add a time", opens the add form in place: From and To, every
// week on chosen days or one date only. Sample data only; nothing is saved anywhere.
export interface TimeSlot { weekday: number | null; date: string | null; from: number; to: number } // weekday 1..7 = Mon..Sun; minutes

export const SAMPLE_TIMES: TimeSlot[] = [
  ...[1, 2, 3, 4, 5].map((w) => ({ weekday: w, date: null, from: 6 * 60, to: 11 * 60 })),
  ...[6, 7].map((w) => ({ weekday: w, date: null, from: 16 * 60, to: 20 * 60 + 30 })),
  { weekday: null, date: "2026-12-06", from: 9 * 60, to: 13 * 60 },
];

const QUICK: { key: string; days: number[] }[] = [
  { key: "offer.times.everyDay", days: [1, 2, 3, 4, 5, 6, 7] },
  { key: "offer.times.monToFri", days: [1, 2, 3, 4, 5] },
  { key: "offer.times.weekend", days: [6, 7] },
];

const toMinute = (v: string): number | null => { const m = /^(\d{1,2}):(\d{2})$/.exec(v); return m ? Number(m[1]) * 60 + Number(m[2]) : null; };
const clock = (m: number, lang: string) => {
  const d = new Date(2024, 0, 1, Math.floor(m / 60) % 24, m % 60);
  try { return d.toLocaleTimeString(`${lang}-IN`, { hour: "numeric", minute: "2-digit" }); } catch { return `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`; }
};
function dayWord(x: TimeSlot, lang: string): string {
  const d = x.weekday !== null ? new Date(2024, 0, x.weekday) : new Date(`${x.date}T06:00:00`); // 2024-01-01 was a Monday
  const o: Intl.DateTimeFormatOptions = x.weekday !== null ? { weekday: "long" } : { weekday: "long", day: "numeric", month: "long" };
  try { return d.toLocaleDateString(`${lang}-IN`, o); } catch { return d.toLocaleDateString("en-IN", o); }
}
const sortTimes = (a: TimeSlot[]) => [...a].sort((p, q) =>
  (p.weekday === null ? 1 : 0) - (q.weekday === null ? 1 : 0) || (p.weekday ?? 0) - (q.weekday ?? 0) || (p.date ?? "").localeCompare(q.date ?? "") || p.from - q.from);
const overlaps = (a: TimeSlot, b: TimeSlot) =>
  (a.weekday !== null ? a.weekday === b.weekday : a.date === b.date) && a.from < b.to && b.from < a.to;

/** A sun on the soft-gold circle: the empty list. */
function SunArt({ size = 88 }: { size?: number }) {
  return (
    <Frame size={size}>
      {Array.from({ length: 8 }, (_, i) => <rect key={i} className="art-gl" x="46" y="14" width="4" height="10" rx="2" transform={`rotate(${i * 45} 48 48)`} />)}
      <circle className="art-g" cx="48" cy="48" r="16" />
      <circle className="art-gl" cx="48" cy="48" r="8" />
    </Frame>
  );
}

type TimeErrors = Partial<Record<"from" | "to" | "times" | "days" | "date", string>>;
const TODAY_ISO = "2026-11-24";
const LAST_ISO = "2027-11-24";

function AddTime({ slots, lang, onAdd, onCancel }: { slots: TimeSlot[]; lang: string; onAdd: (a: TimeSlot[]) => void; onCancel: () => void }) {
  const t = useT();
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [repeat, setRepeat] = useState(true);
  const [days, setDays] = useState<number[]>([]);
  const [date, setDate] = useState("");
  const [err, setErr] = useState<TimeErrors>({});
  const names = weekdayNames(lang);
  const same = (a: number[]) => a.length === days.length && a.every((w) => days.includes(w));
  const add = () => {
    const e: TimeErrors = {};
    const start = toMinute(from);
    let end = toMinute(to);
    if (start === null) e.from = t("offer.times.timeErr");
    if (end === null) e.to = t("offer.times.timeErr");
    if (end === 0 && start !== null && start > 0) end = 1440; // "to 12:00 am" = midnight at the end of that day
    if (start !== null && end !== null && end <= start) e.to = t("offer.times.endErr");
    if (repeat && !days.length) e.days = t("offer.times.daysErr");
    if (!repeat && (!date || date < TODAY_ISO || date > LAST_ISO)) e.date = t("offer.times.dateErr");
    let added: TimeSlot[] = [];
    if (start !== null && end !== null && !Object.keys(e).length) {
      added = repeat ? [...days].sort().map((w) => ({ weekday: w, date: null, from: start, to: end! })) : [{ weekday: null, date, from: start, to: end }];
      if (added.some((a) => slots.some((b) => overlaps(a, b)))) e.times = t("offer.times.overlap");
    }
    setErr(e);
    if (!Object.keys(e).length) onAdd(added);
  };
  return (
    <div className="offer-tform">
      <div className="offer-tform__times">
        <Input type="time" step={900} label={t("offer.times.from")} value={from} error={err.from} onChange={(ev) => setFrom(ev.target.value)} />
        <Input type="time" step={900} label={t("offer.times.to")} value={to} error={err.to} onChange={(ev) => setTo(ev.target.value)} />
      </div>
      {err.times && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{err.times}</p>}
      <div className="offer-tform__switch">
        <span className="k-iconcircle"><Icon name="refresh" size={20} /></span>
        <span className="offer-tform__switchtext"><strong id="offer-repeat">{t("offer.times.repeats")}</strong><small>{t("offer.times.repeatsSub")}</small></span>
        <Switch checked={repeat} onChange={setRepeat} labelledBy="offer-repeat" />
      </div>
      {repeat ? (
        <div className="offer-tform__days">
          <Label icon="calendar">{t("offer.times.days")}</Label>
          <Chips label={t("offer.times.days")} options={QUICK.map((q) => ({ value: q.key, label: t(q.key) }))}
            value={QUICK.filter((q) => same(q.days)).map((q) => q.key)}
            onChange={(v) => { const q = QUICK.find((x) => x.key === v[v.length - 1]); if (q) setDays([...q.days]); }} />
          <Chips multi label={t("offer.times.days")} options={names.map((n, i) => ({ value: String(i + 1), label: n }))}
            value={days.map(String)} onChange={(v) => setDays(v.map(Number))} />
          {err.days && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{err.days}</p>}
        </div>
      ) : (
        <Input type="date" min={TODAY_ISO} max={LAST_ISO} label={t("offer.times.date")} value={date} error={err.date} onChange={(ev) => setDate(ev.target.value)} />
      )}
      <div className="offer-tform__actions">
        <Button variant="primary" icon="check" label={t("offer.times.add")} onClick={add} />
        <Button variant="link" label={t("offer.times.cancel")} onClick={onCancel} />
      </div>
    </div>
  );
}

export function TimesEditor({ slots, onChange, lang }: { slots: TimeSlot[]; onChange: (s: TimeSlot[]) => void; lang: string }) {
  const t = useT();
  const [adding, setAdding] = useState(false);
  const sorted = sortTimes(slots);
  const weekly = sorted.filter((x) => x.weekday !== null);
  const once = sorted.filter((x) => x.weekday === null);
  const row = (x: TimeSlot) => {
    const day = dayWord(x, lang);
    const range = t("offer.times.range", { from: clock(x.from, lang), to: clock(x.to, lang) });
    return (
      <li key={`${x.weekday ?? x.date}-${x.from}`} className="offer-trow">
        <span className="k-iconcircle"><Icon name={x.weekday !== null ? "clock" : "calendar"} size={22} /></span>
        <span className="offer-trow__text"><strong>{day}</strong><span>{range}</span></span>
        <IconButton icon="trash" label={t("offer.times.remove", { when: `${day}, ${range}` })} onClick={() => onChange(slots.filter((y) => y !== x))} />
      </li>
    );
  };
  return (
    <div className="offer-times">
      {!slots.length && !adding && (
        <div className="offer-times__empty"><SunArt /><p className="k-muted">{t("offer.times.empty")}</p></div>
      )}
      {weekly.length > 0 && (
        <section className="offer-times__group"><h3 className="offer-times__head">{t("offer.times.weekly")}</h3><ul>{weekly.map(row)}</ul></section>
      )}
      {once.length > 0 && (
        <section className="offer-times__group"><h3 className="offer-times__head">{t("offer.times.once")}</h3><ul>{once.map(row)}</ul></section>
      )}
      {adding ? (
        <AddTime slots={slots} lang={lang} onAdd={(a) => { onChange(sortTimes([...slots, ...a])); setAdding(false); }} onCancel={() => setAdding(false)} />
      ) : (
        <Button variant={slots.length ? "secondary" : "primary"} block icon="plus" label={t("offer.times.addTime")} onClick={() => setAdding(true)} />
      )}
    </div>
  );
}
