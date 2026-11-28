// Hash router: the hash is only "#<screen-id>" (letters, digits, hyphens). The screen's state, the
// platform, the device and the theme live in the store, never in the hash, and nothing depends on a
// query string.
//
// History (P-07): a screen change pushes a history entry, a state change on the same screen replaces
// it, so the browser's Back (and Android Chrome's back gesture) steps back a screen inside the site.
// Every history call is guarded: inside a sandboxed iframe (the published page) pushState can throw,
// and navigation then still works through the store (the hash is set when the host allows it).
import { getState, setState } from "./store";
import { screenOn, stateOn, statesOn, type ScreenDef } from "./registry";
import { checkPlatform, type Platform } from "./devices";
import { showMockToast, clearMockToast } from "./mocktoast";

let screens: ScreenDef[] = [];
let start = "";
/** Website: the state a screen comes back in when the browser's Back or Forward returns to it (set by the
 *  screen while it applies, e.g. recite during the countdown or the recording: "interrupted", P-24). */
const returnStates: Record<string, string> = {};

/** Set (or clear, with null) the state `screenId` shows when the browser's Back or Forward returns to it. */
export function setReturnState(screenId: string, state: string | null) {
  if (state) returnStates[screenId] = state;
  else delete returnStates[screenId];
}

type HistState = { pppSheet?: number } | null;
const sheetEntry = (): number | undefined => {
  try { return (history.state as HistState)?.pppSheet; } catch { return undefined; }
};
let sheetSeq = 0;

/**
 * Website only: an open sheet gets its own history entry (same address), so the browser's Back closes the
 * sheet instead of leaving the screen (the apps' System Back table does the same, level 1). `onBack` runs
 * when the browser leaves that entry. Returns the release for when the sheet closes another way: it steps
 * back over its own entry, if that is still the current one. Guarded: in a sandboxed iframe it does nothing.
 */
export function holdSheetEntry(onBack: () => void): () => void {
  if (getState().platform !== "website") return () => undefined;
  const id = ++sheetSeq;
  try { history.pushState({ pppSheet: id }, "", location.href); } catch { return () => undefined; }
  let live = true;
  const pop = () => {
    if (!live || sheetEntry() === id) return;
    live = false;
    window.removeEventListener("popstate", pop);
    onBack();
  };
  window.addEventListener("popstate", pop);
  return () => {
    if (!live) return;
    live = false;
    window.removeEventListener("popstate", pop);
    try { if (sheetEntry() === id) history.back(); } catch { /* sandboxed */ }
  };
}

/** Where the mock lands when a screen does not exist on the current platform. */
const fallbackId = () => (screens.some((s) => s.id === "home") ? "home" : start);

export function initRouter(list: ScreenDef[], startId: string) {
  screens = list;
  start = startId;
  const fromHash = () => {
    let id = "";
    try { id = decodeURIComponent(location.hash.replace(/^#/, "")); } catch { id = ""; }
    let def = screens.find((s) => s.id === id) ?? screens.find((s) => s.id === start)!;
    const missing = !screenOn(def, getState().platform);
    if (missing) def = screens.find((s) => s.id === fallbackId())!;
    if (def.id !== getState().screen) {
      clearMockToast();
      const back = getState().platform === "website" ? returnStates[def.id] : undefined;
      delete returnStates[def.id];
      setState({ screen: def.id, screenState: back && def.states.includes(back) && back !== def.states[0] ? back : "" });
    }
    if (missing) showMockToast("Not on this platform");
  };
  // Back / Forward between entries we pushed fires popstate (and hashchange when the hash differs).
  window.addEventListener("hashchange", fromHash);
  window.addEventListener("popstate", fromHash);
  fromHash();
}

export const screenById = (id: string) => screens.find((s) => s.id === id);
export const allScreens = () => screens;
/** The screens that exist on the current platform (what the mock bar lists). */
export const platformScreens = (p: Platform = getState().platform) => screens.filter((s) => screenOn(s, p));

function writeHash(want: string, push: boolean) {
  if (location.hash === want) return;
  // a screen change from inside an open sheet takes the sheet's entry, so Back then skips the closed sheet
  if (push && sheetEntry() !== undefined) push = false;
  try {
    if (push) history.pushState(null, "", want);
    else history.replaceState(null, "", want);
    return;
  } catch { /* sandboxed: fall through */ }
  try {
    if (push) location.hash = want.slice(1);
    else location.replace(want);
  } catch { /* the host blocks it: the store alone carries the screen */ }
}

function notOn(def: ScreenDef, p: Platform) {
  return new Error(`screen "${def.id}" does not exist on ${p} (it is on: ${(def.platforms ?? []).join(", ")})`);
}

/** Go to a screen (optionally in a given state). Keeps the hash in step. Throws for a screen or state
 *  that does not exist on the current platform. */
export function go(id: string, state = "") {
  const def = screenById(id);
  if (!def) throw new Error(`unknown screen "${id}"`);
  if (state && !def.states.includes(state)) throw new Error(`screen "${id}" has no state "${state}" (has: ${def.states.join(", ")})`);
  const p = getState().platform;
  if (!screenOn(def, p)) throw notOn(def, p);
  if (state && !stateOn(def, state, p)) throw new Error(`state "${state}" of "${id}" does not exist on ${p} (there: ${statesOn(def, p).join(", ")})`);
  const changed = getState().screen !== id;
  if (changed) clearMockToast();
  delete returnStates[id];
  setState({ screen: id, screenState: state === def.states[0] ? "" : state });
  if (state) def.onState?.(state);
  const want = id === start && !location.hash ? "" : "#" + id;
  if (want) writeHash(want, changed);
  try { window.scrollTo(0, 0); } catch { /* ignore */ }
}

/** Set the current screen's state. */
export function setScreenState(name: string) {
  const def = screenById(getState().screen);
  if (!def) throw new Error("no current screen");
  if (!def.states.includes(name)) throw new Error(`screen "${def.id}" has no state "${name}" (has: ${def.states.join(", ")})`);
  const p = getState().platform;
  if (!stateOn(def, name, p)) throw new Error(`state "${name}" of "${def.id}" does not exist on ${p} (there: ${statesOn(def, p).join(", ")})`);
  setState({ screenState: name === def.states[0] ? "" : name });
  def.onState?.(name);
}

export function currentState(): string {
  const s = getState();
  const def = screenById(s.screen);
  return s.screenState || (def ? def.states[0] : "");
}

/**
 * Switch the platform (and device). The screen stays when it exists on the new platform; otherwise
 * the mock goes to Home and says "Not on this platform" (the same when only the state is missing:
 * the screen falls back to its default state). The admin portal is a website only.
 */
export function setPlatform(platform: Platform | string, device?: string) {
  const v = checkPlatform(platform, device);
  const s = getState();
  if (s.site !== "pandit" && v.platform !== "website") throw new Error("the admin portal is a website only");
  if (s.platform === v.platform && s.device === v.device) return;
  setState({ platform: v.platform, device: v.device });
  const def = screenById(s.screen);
  if (!def) return;
  if (!screenOn(def, v.platform)) {
    go(fallbackId());
    showMockToast("Not on this platform");
  } else if (!stateOn(def, s.screenState, v.platform)) {
    setState({ screenState: "" });
    showMockToast("Not on this platform");
  }
}
