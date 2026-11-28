// window.PPP_MOCK: the test hook the screenshot tool drives. Every method goes through the same
// store and router functions the mock bar and the screens use. Each returns a promise that
// resolves after React has painted the change.
import { getState, setState, setScenario as storeSetScenario } from "./store";
import { allScreens, go as routerGo, setScreenState, currentState, setPlatform as routerSetPlatform } from "./router";
import { systemBack, systemHome } from "./back";
import { PLATFORMS, DEVICES, type Platform } from "./devices";
import { screenOn, statesOn } from "./registry";
import { SCENARIOS, type ScenarioId } from "../data/scenarios";
import { ROLES, type RoleId } from "../data/staff";
import { MOCK_LANGS, LANGUAGES } from "../data/languages";

const painted = () => new Promise<void>((r) => requestAnimationFrame(() => requestAnimationFrame(() => r())));

export interface MockHook {
  /** platforms: where the screen exists (unset = everywhere); statePlatforms: states that exist only on some. */
  screens(): { id: string; pkg: string; name: string; states: string[]; layout: string; platforms?: Platform[]; statePlatforms?: Record<string, Platform[]> }[];
  go(screenId: string): Promise<void>;
  state(name: string): Promise<void>;
  setScenario(name: string): Promise<void>;
  setRole(name: string): Promise<void>;
  setLang(code: string): Promise<void>;
  setTheme(mode: "light" | "dark" | "auto"): Promise<void>;
  settle(): Promise<void>;
  setBar(visible: boolean): Promise<void>;
  /** website | android | ios, and the device (android: buttons | gesture; ios: notch | se | island). Admin: website only. */
  setPlatform(platform: Platform, device?: string): Promise<void>;
  /** Press system Back once (the Android Back key / Escape in the apps). Resolves to what handled it. */
  back(): Promise<string>;
  /** Press the Android Home key (the app goes to the background). */
  home(): Promise<void>;
  current(): { screen: string; state: string; lang: string; theme: string; scenario: string; role: string; platform: Platform; device: string };
  platforms(): { platform: Platform; devices: string[] }[];
  scenarios(): string[];
  roles(): string[];
}

declare global { interface Window { PPP_MOCK: MockHook } }

export function installHook() {
  const hook: MockHook = {
    // only what exists on the current platform (screens and their states); platforms / statePlatforms
    // still say where each one exists
    screens: () => allScreens().filter((s) => screenOn(s, getState().platform)).map((s) => ({
      id: s.id, pkg: s.pkg, name: s.name, states: statesOn(s, getState().platform), layout: s.layout,
      ...(s.platforms ? { platforms: [...s.platforms] } : {}),
      ...(s.statePlatforms ? { statePlatforms: { ...s.statePlatforms } } : {}),
    })),
    go: async (id) => { routerGo(id); await painted(); },
    state: async (name) => { setScreenState(name); await painted(); },
    setScenario: async (name) => {
      if (!SCENARIOS.some((s) => s.id === name)) throw new Error(`unknown scenario "${name}" (${SCENARIOS.map((s) => s.id).join(", ")})`);
      storeSetScenario(name as ScenarioId); await painted();
    },
    setRole: async (name) => {
      if (!ROLES.some((r) => r.id === name)) throw new Error(`unknown role "${name}" (${ROLES.map((r) => r.id).join(", ")})`);
      setState({ role: name as RoleId }); await painted();
    },
    setLang: async (code) => {
      if (!LANGUAGES.some((l) => l.code === code) && !MOCK_LANGS.some((l) => l.code === code)) throw new Error(`unknown language "${code}"`);
      setState({ lang: code }); await painted();
    },
    setTheme: async (mode) => {
      if (mode !== "light" && mode !== "dark" && mode !== "auto") throw new Error(`theme must be light, dark or auto`);
      setState({ theme: mode }); await painted();
    },
    settle: async () => { setState({ settled: true }); await painted(); },
    setBar: async (visible) => { setState({ bar: !!visible }); await painted(); },
    setPlatform: async (platform, device) => { routerSetPlatform(platform, device); await painted(); },
    back: async () => { const r = systemBack(); await painted(); return r; },
    home: async () => { systemHome(); await painted(); },
    current: () => {
      const s = getState();
      return { screen: s.screen, state: currentState(), lang: s.lang, theme: s.theme, scenario: s.scenario, role: s.role, platform: s.platform, device: s.device };
    },
    platforms: () => PLATFORMS.map((p) => ({ platform: p, devices: p === "website" ? [] : DEVICES[p].map((d) => d.id) })),
    scenarios: () => SCENARIOS.map((s) => s.id),
    roles: () => ROLES.map((r) => r.id),
  };
  window.PPP_MOCK = hook;
}
