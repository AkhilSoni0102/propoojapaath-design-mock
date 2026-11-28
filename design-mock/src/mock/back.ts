// One system Back path for every platform (P-07).
//
// Who calls systemBack(): the Android frame's Back key, and Escape in the apps (android and ios).
// On the website the browser's own Back moves through the history entries the router pushes.
//
// What it does, in order (the first that applies wins):
//   1. the top open Sheet closes (kit Sheet registers itself while open, level "sheet");
//   2. the current screen's own handler (useSystemBack(fn) in a screen, level "screen");
//   3. the per-screen table the site installs (setBackTable), e.g. code -> sign-in;
//   4. StepShell's Back (StepShell registers its onBack, level "step");
//   5. the shell's default by layout (level "layout"): inner -> its tab; a tab other than Home -> Home;
//      Home, bare screens and update-app -> "exit".
// "exit" shows the mock-only toast "App closed (system back)".
//
// A handler returns nothing (handled) or false (not handled: the next level is asked). Within one
// level the most recently mounted handler is asked first.
import { useEffect, useRef } from "react";
import { getState } from "./store";
import { showMockToast } from "./mocktoast";

export type BackLevel = "sheet" | "screen" | "step" | "layout";
/** A back handler: return false to pass the press on to the next level. */
export type BackHandler = () => void | boolean;
/** A table row: what system Back does on this screen (by state). Return false to fall through. */
export type BackRule = (state: string) => void | boolean | "exit";

const ORDER: BackLevel[] = ["sheet", "screen", "step", "layout"];
const stacks: Record<BackLevel, { id: number; fn: () => BackHandler }[]> = { sheet: [], screen: [], step: [], layout: [] };
let seq = 0;
let table: Record<string, BackRule> = {};
let stateOf: () => string = () => getState().screenState;

/** The site's per-screen back table (pandit: src/pandit/Shell.tsx) and how to read the current state. */
export function setBackTable(t: Record<string, BackRule>, currentState?: () => string) {
  table = t;
  if (currentState) stateOf = currentState;
}

/** Register a handler; returns the function that removes it. */
export function registerBack(level: BackLevel, fn: () => BackHandler): () => void {
  const id = ++seq;
  stacks[level].push({ id, fn });
  return () => { stacks[level] = stacks[level].filter((x) => x.id !== id); };
}

/** The app is closed by system Back (mock: a toast; the real app goes to the phone's home screen). */
export function exitApp() { showMockToast("App closed (system back)"); }

const run = (h: BackHandler): boolean => h() !== false;

/** Press system Back once. Returns what handled it (for the test hook). */
export function systemBack(): BackLevel | "table" | "exit" {
  for (const level of ORDER) {
    if (level === "step") {
      const rule = table[getState().screen];
      if (rule) {
        const r = rule(stateOf());
        if (r === "exit") { exitApp(); return "exit"; }
        if (r !== false) return "table";
      }
    }
    const list = stacks[level];
    for (let i = list.length - 1; i >= 0; i--) if (run(list[i].fn())) return level;
  }
  exitApp();
  return "exit";
}

/**
 * Handle system Back on this screen (or in a component). `fn` = null or undefined registers nothing,
 * so a screen can handle Back only in some states: useSystemBack(recording ? () => setState("interrupted") : null).
 * The latest `fn` is always used (no stale closures).
 */
export function useSystemBack(fn: BackHandler | null | undefined, level: BackLevel = "screen") {
  const ref = useRef(fn);
  ref.current = fn;
  const on = !!fn;
  useEffect(() => {
    if (!on) return;
    return registerBack(level, () => ref.current ?? (() => false));
  }, [on, level]);
}

// ---------- the Android Home key (P-23: a recording in progress becomes "interrupted") ----------
const homeStack: { id: number; fn: () => () => void }[] = [];
/** Press the Android Home key: registered handlers run (newest first), then the mock-only toast. */
export function systemHome() {
  const top = homeStack[homeStack.length - 1];
  if (top) top.fn()();
  showMockToast("App in the background (system Home)");
}
/** Run `fn` when the app goes to the background (Android Home key). null registers nothing. */
export function useSystemHome(fn: (() => void) | null | undefined) {
  const ref = useRef(fn);
  ref.current = fn;
  const on = !!fn;
  useEffect(() => {
    if (!on) return;
    const id = ++seq;
    homeStack.push({ id, fn: () => ref.current ?? (() => undefined) });
    return () => { const i = homeStack.findIndex((x) => x.id === id); if (i >= 0) homeStack.splice(i, 1); };
  }, [on]);
}
