// Words. t(key, vars) looks the key up in the current language, then English, then shows the key.
// Every package registers its own strings file (see src/pandit/start/strings.ts for the pattern):
//   import { registerStrings } from "../../i18n";
//   registerStrings("start", { en: {...}, hi: {...}, ml: {...} });
// Keys are global, so prefix them with the package name ("start.welcome.title").
// Placeholders look like {name}. Never put shloka TEXT in a string; names only.
import { useSyncExternalStore } from "react";
import { getState, subscribe } from "../mock/store";

export type Table = Record<string, string>;
export type Tables = { en: Table } & Partial<Record<string, Table>>;

const tables: Record<string, Table> = { en: {} };
const owners: Record<string, string> = {};

export function registerStrings(pkg: string, t: Tables): void {
  for (const [lang, table] of Object.entries(t)) {
    if (!table) continue;
    const target = (tables[lang] ||= {});
    for (const [k, v] of Object.entries(table)) {
      if (lang === "en") {
        if (owners[k] && owners[k] !== pkg) console.warn(`i18n: key "${k}" registered by ${owners[k]} and ${pkg}`);
        owners[k] = pkg;
      }
      target[k] = v;
    }
  }
}

function fill(s: string, vars?: Record<string, string | number>): string {
  if (!vars) return s;
  return s.replace(/\{(\w+)\}/g, (m, k) => (Object.prototype.hasOwnProperty.call(vars, k) ? String(vars[k]) : m));
}

/** Look a key up in a given language. */
export function tl(lang: string, key: string, vars?: Record<string, string | number>): string {
  const own = tables[lang];
  const s = own && Object.prototype.hasOwnProperty.call(own, key) ? own[key]
    : Object.prototype.hasOwnProperty.call(tables.en, key) ? tables.en[key] : key;
  return fill(s, vars);
}

/** Look a key up in the current language. */
export function t(key: string, vars?: Record<string, string | number>): string {
  return tl(getState().lang, key, vars);
}

/** True when the current language has its own wording for this key (not an English fallback). */
export function hasOwn(key: string, lang = getState().lang): boolean {
  const own = tables[lang];
  return !!own && Object.prototype.hasOwnProperty.call(own, key);
}

/** Re-renders the caller when the language changes; returns t. */
export function useT(): typeof t {
  useSyncExternalStore(subscribe, () => getState().lang);
  return t;
}

/** Localised data field: { en, hi, ml? } -> the current language, falling back to English. */
export type Local = { en: string; hi?: string; ml?: string } & Partial<Record<string, string>>;
export function pick(v: Local | undefined, lang = getState().lang): string {
  if (!v) return "";
  return v[lang] ?? v.en;
}

/** Every key registered in English, with the package that owns it (for the missing-key check). */
export function allKeys(): { key: string; pkg: string }[] {
  return Object.keys(tables.en).map((key) => ({ key, pkg: owners[key] }));
}
export function missingKeys(lang: string): string[] {
  const own = tables[lang] || {};
  return Object.keys(tables.en).filter((k) => !Object.prototype.hasOwnProperty.call(own, k));
}
