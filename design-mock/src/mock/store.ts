// The one mock state store for each site. Everything the owner can switch lives here:
// language, theme override, Home scenario (and the facts it implies), position in the sign-up
// flow, chosen pujas and each puja's state, the signed-in portal role, and the current screen
// and screen state. Screens read it with useMock(); they change it with setState / helpers.
import { useSyncExternalStore } from "react";
import { scenarioById, type ScenarioId, type Scenario } from "../data/scenarios";
import type { Application, Identity, Standing, PujaState } from "../data/status";
import type { RoleId } from "../data/staff";
import { checkPlatform, type Platform } from "./devices";

export type { Platform } from "./devices";

export type ThemeMode = "auto" | "light" | "dark";

export interface MockState {
  site: "pandit" | "admin";
  lang: string;
  theme: ThemeMode;
  /** Pandit: website (default), android or ios. The admin portal is always "website". Never saved. */
  platform: Platform;
  /** android: buttons | gesture; ios: notch | se | island; website: "". */
  device: string;
  scenario: ScenarioId;
  application: Application;
  standing: Standing;
  identity: Identity;
  flowIndex: number;
  chosenPujas: string[];
  pujaStates: Record<string, PujaState>;
  fixSections: string[];
  unread: number;
  paused: boolean;
  role: RoleId;
  screen: string;
  /** "" means the screen's first (default) state. */
  screenState: string;
  /** True until the opening (reveal, language, welcome) has been seen once. */
  firstOpen: boolean;
  /** settle() was called: animations show their resting frames and timers jump to the end. */
  settled: boolean;
  /** The mock bar is shown. */
  bar: boolean;
  /** Free-form per-screen scratch values builders may use (kept across screens). */
  scratch: Record<string, unknown>;
}

let state: MockState = {
  site: "pandit",
  lang: "en",
  theme: "auto",
  platform: "website",
  device: "",
  scenario: "new",
  application: "draft",
  standing: "active",
  identity: "not_started",
  flowIndex: 0,
  chosenPujas: [],
  pujaStates: {},
  fixSections: [],
  unread: 0,
  paused: false,
  role: "super",
  screen: "",
  screenState: "",
  firstOpen: true,
  settled: false,
  bar: true,
  scratch: {},
};

const listeners = new Set<() => void>();
export const getState = () => state;
export function subscribe(fn: () => void) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}
export function setState(patch: Partial<MockState> | ((s: MockState) => Partial<MockState>)) {
  const p = typeof patch === "function" ? patch(state) : patch;
  state = { ...state, ...p };
  applySideEffects(p);
  persist();
  for (const l of [...listeners]) l();
}
/** Re-renders the caller on every store change. */
export function useMock(): MockState {
  return useSyncExternalStore(subscribe, getState);
}

// ---------- side effects: theme on <html>, lang ----------
function applySideEffects(p: Partial<MockState>) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if ("theme" in p) {
    if (state.theme === "auto") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", state.theme);
  }
  if ("platform" in p || "device" in p) {
    // The website has no attributes at all: tokens.css then zeroes the safe areas (the host pads :root).
    if (state.platform === "website") { root.removeAttribute("data-platform"); root.removeAttribute("data-device"); }
    else { root.setAttribute("data-platform", state.platform); root.setAttribute("data-device", state.device); }
  }
  if ("lang" in p) root.setAttribute("lang", state.lang);
  if ("settled" in p) root.classList.toggle("is-settled", state.settled);
}

// ---------- optional browser storage (every access guarded) ----------
// Language, scenario and role are kept between visits. Theme and platform are NOT (P-10): every
// visit starts on Auto (the theme follows the device) and on the website.
const KEY = () => `ppp-design-mock:${state.site}`;
function persist() {
  try {
    const { lang, scenario, role } = state;
    window.localStorage.setItem(KEY(), JSON.stringify({ lang, scenario, role }));
  } catch { /* storage blocked or unavailable: the mock works without it */ }
}
function restore(): Partial<MockState> {
  try {
    const raw = window.localStorage.getItem(KEY());
    return raw ? JSON.parse(raw) : {};
  } catch { return {}; }
}

/** Scenario -> facts and flow position. */
export function scenarioPatch(id: ScenarioId): Partial<MockState> {
  const s = scenarioById(id) as Scenario;
  return {
    scenario: s.id, application: s.application, standing: s.standing, identity: s.identity,
    flowIndex: s.flowIndex, chosenPujas: [...s.chosenPujas], pujaStates: { ...s.pujaStates },
    fixSections: [...s.fixSections], unread: s.unread, paused: false,
  };
}
/** Switching the scenario also drops the puja pinned for a recitation (it belonged to the old facts). */
export const setScenario = (id: ScenarioId) =>
  setState((st) => ({ ...scenarioPatch(id), scratch: { ...st.scratch, recitePuja: undefined } }));

/** An optional ?platform=ios&device=island in the address opens that view directly. Nothing
 *  depends on it: without a query string (or when reading it fails) the website is shown. */
function platformFromQuery(site: "pandit" | "admin"): { platform: Platform; device: string } {
  if (site !== "pandit") return { platform: "website", device: "" };
  try {
    const q = new URLSearchParams(window.location.search);
    const p = q.get("platform");
    if (!p) return { platform: "website", device: "" };
    return checkPlatform(p, q.get("device") || undefined);
  } catch { return { platform: "website", device: "" }; }
}

export function initStore(site: "pandit" | "admin", defaults: Partial<MockState> = {}) {
  state = { ...state, site, ...defaults };
  const saved = restore();
  // The serve.mjs / screenshot ?theme= query sets data-theme on <html> before we start: honour it.
  // Nothing else forces a theme at start: a theme chosen earlier is not remembered (P-10).
  const forced = document.documentElement.getAttribute("data-theme");
  const theme: ThemeMode = forced === "dark" || forced === "light" ? forced : "auto";
  state = { ...state, ...(saved.role ? { role: saved.role as RoleId } : {}), lang: (saved.lang as string) || state.lang, theme };
  state = { ...state, ...scenarioPatch(((saved.scenario as ScenarioId) || state.scenario)) };
  state = { ...state, ...platformFromQuery(site) };
  applySideEffects({ theme: state.theme, lang: state.lang, platform: state.platform, device: state.device });
}

/** The platform the mock is showing: `const { platform, device } = usePlatform()`. Re-renders on change. */
export function usePlatform(): { platform: Platform; device: string; app: boolean } {
  const platform = useSyncExternalStore(subscribe, () => state.platform);
  const device = useSyncExternalStore(subscribe, () => state.device);
  return { platform, device, app: platform !== "website" };
}

// ---------- small helpers for screens ----------
export const setPujaState = (slug: string, s: PujaState) =>
  setState((st) => ({ pujaStates: { ...st.pujaStates, [slug]: s } }));
export const setScratch = (key: string, value: unknown) =>
  setState((st) => ({ scratch: { ...st.scratch, [key]: value } }));
export const useReducedMotion = (): boolean => {
  const settled = useSyncExternalStore(subscribe, () => state.settled);
  const reduce = typeof window !== "undefined" && !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reduce || settled;
};
