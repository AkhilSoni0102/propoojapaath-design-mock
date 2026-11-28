// The portal mock's clock. "Now" is Tuesday 24 November 2026, 12:00 (the dashboard's date); what
// staff do in this visit is stamped one minute after the last action, so lists sort by real times.
import { getState, setScratch } from "../mock/store";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DAY = 86_400_000;
const MIN = 60_000;
/** The mock's "now": Tuesday 24 November 2026, 12:00 (the dashboard's date). */
export const NOW = Date.UTC(2026, 10, 24, 12, 0);

/** "22 Nov 2026, 18:40", "22 Nov 2026", "20 Nov 11:02", "22 Nov, 10:12", "Today 11:42", "Yesterday, 17:05". */
export function parseWhen(w: string | undefined, hour = 12, minute = 0): number {
  if (!w) return NOW;
  const time = /(\d{1,2}):(\d{2})/.exec(w);
  const h = time ? Number(time[1]) : hour;
  const m = time ? Number(time[2]) : minute;
  const today = new Date(NOW);
  if (/^Today/i.test(w)) return Date.UTC(2026, today.getUTCMonth(), today.getUTCDate(), h, m);
  if (/^Yesterday/i.test(w)) return Date.UTC(2026, today.getUTCMonth(), today.getUTCDate() - 1, h, m);
  const d = /^(\d{1,2}) ([A-Z][a-z]{2})(?:,? (\d{4}))?/.exec(w);
  if (!d) return NOW;
  return Date.UTC(d[3] ? Number(d[3]) : 2026, Math.max(0, MONTHS.indexOf(d[2])), Number(d[1]), h, m);
}
const two = (n: number) => String(n).padStart(2, "0");
/** "Today, 12:04", "Yesterday, 17:05", "22 Nov, 10:12" (with the year only outside 2026). */
export function fmtWhen(t: number): string {
  const d = new Date(t);
  const hm = `${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`;
  const dayStart = (x: number) => Math.floor(x / DAY);
  const diff = dayStart(NOW) - dayStart(t);
  if (diff <= 0 && t >= dayStart(NOW) * DAY) return `Today, ${hm}`;
  if (diff === 1) return `Yesterday, ${hm}`;
  const y = d.getUTCFullYear();
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}${y !== 2026 ? ` ${y}` : ""}, ${hm}`;
}
/** "21 Nov" (a date without the time). */
export const fmtDay = (t: number) => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}`; };
/** How long something has waited until now: "40 min", "5 hours", "1 day". */
export function waited(t: number): string {
  const m = Math.max(1, Math.round((NOW - t) / MIN));
  if (m < 60) return `${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return h === 1 ? "1 hour" : `${h} hours`;
  const d = Math.round(h / 24);
  return d === 1 ? "1 day" : `${d} days`;
}
/** The mock clock for what staff do in this visit: each action is one minute after the last. */
export function stamp(): number {
  const last = (getState().scratch["facts.clock"] as number | undefined) ?? NOW;
  const t = last + MIN;
  setScratch("facts.clock", t);
  return t;
}
