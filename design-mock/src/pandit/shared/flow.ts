// Foundation-owned helpers every pandit package may use (do not edit in a builder package).
// The sign-up is one guided, resumable chain (src/data/flow.ts). A step opened from Profile
// ("editing") returns to Profile instead of moving on.
import { SIGNUP_FLOW, STAGES, type FlowStep, type Stage } from "../../data/flow";
import { getState, setState, useMock } from "../../mock/store";
import { go } from "../../mock/router";
import type { Station } from "../../kit";
import { pick } from "../../i18n";
import type { IconName } from "../../kit";

export const TOTAL_STEPS = SIGNUP_FLOW.length;

// The portal's helping session shows the pandit's own step screens inside a phone frame. While it is
// open it hosts the moves: Save, Back and Edit go to it (the next / previous step), not to the router.
let host: ((screen: string) => void) | null = null;
export function setFlowHost(fn: ((screen: string) => void) | null): void { host = fn; }

/** 1-based position of a step screen in the chain (for <StepShell step total>). */
export const stepNumber = (screen: string) => SIGNUP_FLOW.findIndex((s) => s.screen === screen) + 1;

/** Where Save and continue goes from this step: the next step, Profile when editing, Home at the end. */
export function nextAfter(screen: string): void {
  if (host) { const k = SIGNUP_FLOW.findIndex((x) => x.screen === screen); host(SIGNUP_FLOW[k + 1]?.screen ?? screen); return; }
  const s = getState();
  if (s.scratch.editing) { setState((st) => ({ scratch: { ...st.scratch, editing: false } })); go("profile"); return; }
  const i = SIGNUP_FLOW.findIndex((x) => x.screen === screen);
  setState({ flowIndex: Math.max(s.flowIndex, i + 1) });
  const next = SIGNUP_FLOW[i + 1];
  go(next ? next.screen : "home");
}
/** Back from this step: the previous step, Profile when editing, Home from the first. */
export function backFrom(screen: string): void {
  if (host) { const k = SIGNUP_FLOW.findIndex((x) => x.screen === screen); host(SIGNUP_FLOW[k - 1]?.screen ?? screen); return; }
  const s = getState();
  if (s.scratch.editing) { go("profile"); return; }
  const i = SIGNUP_FLOW.findIndex((x) => x.screen === screen);
  const prev = SIGNUP_FLOW[i - 1];
  go(prev ? prev.screen : "home");
}
/** Open a step from Profile (its section tile), so Save returns to Profile. */
export function editStep(screen: string): void {
  if (host) { host(screen); return; }
  setState((st) => ({ scratch: { ...st.scratch, editing: true } }));
  go(screen);
}

/** The step the pandit should do next (Home's next-step card), or null when the chain is done. */
export function currentStep(flowIndex = getState().flowIndex): FlowStep | null {
  return SIGNUP_FLOW[flowIndex] ?? null;
}

/** The four stations for the Home strip, from the store's facts. */
export function useStations(): Station[] {
  const s = useMock();
  const stageOf = (st: Stage) => {
    const steps = SIGNUP_FLOW.filter((x) => x.stage === st && !x.optional);
    const last = Math.max(...steps.map((x) => SIGNUP_FLOW.indexOf(x)));
    const first = Math.min(...steps.map((x) => SIGNUP_FLOW.indexOf(x)));
    return { first, last };
  };
  const state = (st: Stage): Station["state"] => {
    if (st === "review") {
      if (s.application === "approved") return "done";
      if (s.application === "changes_requested") return "attention";
      if (s.application === "rejected") return "todo"; // dimmed, never red (decisions: calm gold, no red)
      if (s.application === "in_review" || s.application === "submitted") return "now";
      return s.flowIndex >= stageOf("review").first ? "now" : "todo";
    }
    if (st === "identity" && (s.identity === "failed")) return "attention";
    if (st === "profile" && s.fixSections.length) return "attention";
    const { first, last } = stageOf(st);
    if (s.flowIndex > last) return "done";
    if (s.flowIndex >= first) return "now";
    return "todo";
  };
  return STAGES.map((x) => ({ id: x.id, label: pick(x.name), icon: x.icon as IconName, state: state(x.id) }));
}
