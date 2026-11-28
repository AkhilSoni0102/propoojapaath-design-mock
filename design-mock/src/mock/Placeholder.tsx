// Foundation placeholder for a screen a builder has not built yet. It shows the screen's name, what it
// implements and its states (tap a state to switch), framed the way the real screen will be framed.
// Builders REPLACE these; nothing else should import this file.
import type { ComponentType } from "react";
import type { ScreenProps } from "./registry";
import { Card, Chips, StepShell, StepFooter, GlowLogo, Turning, Icon } from "../kit";
import { SIGNUP_FLOW } from "../data/flow";
import { pick } from "../i18n";
import { go, screenById } from "./router";
import "./mockbar.css";

export interface PlaceholderInfo {
  id: string;
  name: string;
  /** The decision row or plan line this screen implements. */
  plan: string;
  frame: "step" | "page" | "bare" | "console" | "gate";
}

function Body({ info, state, setState, states }: { info: PlaceholderInfo; state: string; setState: (s: string) => void; states: string[] }) {
  return (
    <Card className="ph">
      <p className="k-section">Placeholder · #{info.id}</p>
      <h2 className="k-card__title">{info.name}</h2>
      <p className="k-muted ph__plan">{info.plan}</p>
      {states.length > 1 && (
        <Chips label="States" value={[state]} onChange={(v) => setState(v[0])} options={states.map((x) => ({ value: x, label: x }))} />
      )}
    </Card>
  );
}

export function placeholder(info: PlaceholderInfo): ComponentType<ScreenProps> {
  const C = ({ state, setState }: ScreenProps) => {
    const states = screenById(info.id)?.states ?? [state];
    if (info.frame === "step") {
      const i = Math.max(0, SIGNUP_FLOW.findIndex((s) => s.screen === info.id));
      const step = SIGNUP_FLOW[i];
      const prev = SIGNUP_FLOW[i - 1];
      const next = SIGNUP_FLOW[i + 1];
      return (
        <StepShell step={i + 1} total={SIGNUP_FLOW.length} title={step ? pick(step.title) : info.name}
          onBack={() => prev && go(prev.screen)}
          footer={<StepFooter onNext={() => (next ? go(next.screen) : go("home"))} onSkip={step?.optional ? () => next && go(next.screen) : undefined} />}>
          <Body info={info} state={state} setState={setState} states={states} />
        </StepShell>
      );
    }
    if (info.frame === "bare" || info.frame === "gate") {
      return (
        <div className="ph-bare">
          <GlowLogo size={92} sparkles />
          <Body info={info} state={state} setState={setState} states={states} />
        </div>
      );
    }
    if (info.frame === "console") {
      return (
        <div className="oc-grid">
          <div className="oc-head"><div className="oc-head__row"><h1>{info.name}</h1></div></div>
          <Body info={info} state={state} setState={setState} states={states} />
          <div className="ph-wait"><Turning size={72} /><span className="k-muted"><Icon name="info" size={18} /> Waiting for its builder</span></div>
        </div>
      );
    }
    return (
      <div className="k-page">
        <Body info={info} state={state} setState={setState} states={states} />
      </div>
    );
  };
  C.displayName = `Placeholder(${info.id})`;
  return C;
}
