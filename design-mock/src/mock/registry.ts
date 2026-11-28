// Screen registry. Each builder package exports a list of ScreenDef; the site's router and the
// test hook (window.PPP_MOCK) read only this list.
import type { ComponentType } from "react";
import type { Platform } from "./devices";

/**
 * Who draws the frame around a screen:
 *  - "bare":    the screen draws everything (opening reveal, language list, welcome, sign-in).
 *  - "tab":     the pandit shell adds the top bar and the four bottom tabs (Home, My pujas, Availability, Profile).
 *  - "inner":   the pandit shell adds a top bar with Back and the title on phones (Updates, Help, My account ...).
 *  - "step":    the screen uses <StepShell> itself (sign-up steps): nothing else on screen.
 *  - "gate":    portal sign-in and no-access: no console frame.
 *  - "console": the portal shell adds the console top bar and the maroon side list.
 */
export type Layout = "bare" | "tab" | "inner" | "step" | "gate" | "console";

export type TabId = "home" | "pujas" | "availability" | "profile";

export interface ScreenProps {
  /** The current state of this screen ("" is never passed: the first state is the default). */
  state: string;
  /** Change this screen's state through the store (the same path the test hook uses). */
  setState: (s: string) => void;
}

export interface ScreenDef {
  id: string;                       // route id: letters, digits, hyphens
  pkg: string;                      // owning package ("start", "work", ...)
  name: string;                     // English name for the mock bar and SCREENS.md
  states: string[];                 // first one is the default
  layout: Layout;
  component: ComponentType<ScreenProps>;
  /** Pandit "tab" screens: which tab is lit. Inner screens: the tab they belong to. */
  tab?: TabId;
  /** i18n key of the title shown in the phone top bar for "inner" screens. */
  titleKey?: string;
  /** Pandit "inner" screens that draw their own page heading (Help, Refer): on the wide website the
   *  shell then adds only the small Back link above the page, not a second heading (P-14). */
  hasTitle?: boolean;
  /** Portal: works on a phone (the three daily queues). Others ask for a computer under 760px. */
  phoneOk?: boolean;
  /** Portal: side-list item this screen lights. */
  nav?: string;
  /** Called whenever this screen's state is set (mock bar, hook, setState). Home uses it to switch the scenario. */
  onState?: (state: string) => void;
  /** The screen exists only on these platforms (e.g. update-app: ["android", "ios"]). Unset = everywhere. */
  platforms?: Platform[];
  /** A listed state exists only on those platforms (e.g. { "sms-consent": ["android"] }). Unlisted states exist everywhere.
   *  The default (first) state must exist everywhere the screen does. */
  statePlatforms?: Record<string, Platform[]>;
}

/** Does this screen exist on the platform? */
export const screenOn = (def: ScreenDef, p: Platform): boolean => !def.platforms || def.platforms.includes(p);
/** Does this state of the screen exist on the platform? ("" = the default state.) */
export const stateOn = (def: ScreenDef, state: string, p: Platform): boolean =>
  !state || !def.statePlatforms?.[state] || def.statePlatforms[state].includes(p);
/** The screen's states that exist on the platform, in order. */
export const statesOn = (def: ScreenDef, p: Platform): string[] => def.states.filter((s) => stateOn(def, s, p));

const HASH_OK = /^[a-z0-9-]+$/;
const FORBIDDEN = /^(settings|sidebar|customize|upgrade|downloads|comment-.*)$/;

export function checkRegistry(list: ScreenDef[]): string[] {
  const problems: string[] = [];
  const seen = new Set<string>();
  for (const s of list) {
    if (!HASH_OK.test(s.id)) problems.push(`${s.id}: id must be lower-case letters, digits and hyphens`);
    if (FORBIDDEN.test(s.id)) problems.push(`${s.id}: this hash name is reserved by the host`);
    if (seen.has(s.id)) problems.push(`${s.id}: duplicate id`);
    seen.add(s.id);
    if (!s.states.length) problems.push(`${s.id}: needs at least one state`);
    if (s.platforms && !s.platforms.length) problems.push(`${s.id}: platforms is empty`);
    for (const [st, ps] of Object.entries(s.statePlatforms ?? {})) {
      if (!s.states.includes(st)) problems.push(`${s.id}: statePlatforms names unknown state "${st}"`);
      if (st === s.states[0]) problems.push(`${s.id}: the default state "${st}" must exist on every platform the screen does`);
      if (!ps.length) problems.push(`${s.id}: statePlatforms["${st}"] is empty`);
    }
  }
  return problems;
}
