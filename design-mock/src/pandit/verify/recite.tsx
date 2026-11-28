// The recitation (decisions: Shloka reveal, Passed, Not passed, Being checked). ONE layout from start
// to finish that never shifts: step bar; the puja's ring and name; the camera frame (fills the rest of
// the screen, portrait); a fixed slot under it; a fixed action row. Only what is inside the frame, the
// slot and the action row changes from state to state.
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import type { ScreenProps } from "../../mock/registry";
import { Button, IconButton, SpeakerButton, RiderBar, CameraFrame, RecChip, Turning, LotusMark, PujaRing, TryMarks, Icon } from "../../kit";
import { HintArt, PujaArt, type HintKind } from "../../art";
import { useSystemBack, useSystemHome } from "../../mock/back";
import { useT, pick } from "../../i18n";
import { useMock, setPujaState, setScratch, getState, useReducedMotion } from "../../mock/store";
import { pujaBySlug, PUJAS, type Puja } from "../../data/pujas";
import { SHLOKAS } from "../../data/shlokas";
import type { PujaState } from "../../data/status";
import { stepNumber, TOTAL_STEPS, nextAfter, backFrom } from "../shared/flow";
import { useStepTimer, prefersReducedMotion } from "./local";
import { go as routerGo, setReturnState } from "../../mock/router";

const FALLBACK = "satyanarayan-katha";
const MAX_SECONDS = 90;
/** Heights of the simulated level bars (their resting frame). */
const LEVEL = [0.45, 0.8, 0.6, 1, 0.7, 0.5, 0.85];

/** The puja being recited: the one chosen last (Next puja), else the first chosen one not yet verified. */
function usePuja(): Puja {
  const s = useMock();
  const raw = s.scratch.recitePuja as string | undefined;
  // a pin left over from another scenario (a puja he has not chosen) is ignored
  const picked = raw && (!s.chosenPujas.length || s.chosenPujas.includes(raw)) ? raw : undefined;
  const first = s.chosenPujas.find((x) => s.pujaStates[x] !== "verified" && s.pujaStates[x] !== "checking") ?? s.chosenPujas[0];
  return pujaBySlug(picked ?? first ?? FALLBACK) ?? PUJAS[0];
}

/** After the recitation: the next sign-up step while signing up; Home once the recitation step is behind him. */
function afterRecite() {
  const s = getState();
  if (s.application !== "draft" || s.flowIndex > stepNumber("recite") - 1) routerGo("home");
  else nextAfter("recite");
}

function nextPujaAfter(current: string): string | null {
  const s = getState();
  const list = s.chosenPujas.length ? s.chosenPujas : PUJAS.slice(0, 5).map((p) => p.slug);
  const i = list.indexOf(current);
  const rest = [...list.slice(i + 1), ...list.slice(0, Math.max(0, i))];
  return rest.find((x) => x !== current && s.pujaStates[x] !== "verified") ?? null;
}

const ringFor = (state: string): PujaState => (state === "verified" ? "verified" : state === "checking" ? "checking" : "ready");

export function Recite({ state, setState: go }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const puja = usePuja();
  const reduced = useReducedMotion();
  const realReduced = prefersReducedMotion();
  const shloka = SHLOKAS[puja.shloka];
  const shlokaName = s.lang === "hi" ? shloka.hi : shloka.short;
  const hint = (s.scratch.reciteHint as HintKind | undefined) ?? "quiet";

  // countdown 3-2-1, then recording
  const [n, setN] = useState(3);
  useEffect(() => { if (state === "countdown") setN(3); }, [state]);
  useStepTimer(state === "countdown", () => (n > 1 ? setN(n - 1) : go("recording")), 1000, [n]);

  // seconds counter while recording (stops by itself at 90 s)
  const [sec, setSec] = useState(0);
  useEffect(() => { if (state === "recording") setSec(0); }, [state]);
  useStepTimer(state === "recording", () => (sec + 1 >= MAX_SECONDS ? go("review") : setSec(sec + 1)), 1000, [sec]);
  const shownSec = reduced ? 12 : sec;

  // sending, then the result (the mock always passes; the mock bar reaches the other results)
  useStepTimer(state === "sending", () => go("verified"), 2200, []);

  // play again
  const [playing, setPlaying] = useState(false);
  useEffect(() => setPlaying(false), [state]);
  useStepTimer(playing, () => setPlaying(false), 3000, []);

  // verified: a tap skips the bloom to its last frame
  const [skip, setSkip] = useState(false);
  useEffect(() => setSkip(false), [state, puja.slug]);

  // pin the puja for this visit, so marking it verified never moves the screen on to another puja
  useEffect(() => { if (getState().scratch.recitePuja !== puja.slug) setScratch("recitePuja", puja.slug); }, [puja.slug]);

  // keep the shared facts in step with the result
  useEffect(() => {
    if (state === "verified") setPujaState(puja.slug, "verified");
    if (state === "checking") setPujaState(puja.slug, "checking");
  }, [state, puja.slug]);

  // the sign-up step bar only inside the sign-up chain; otherwise (approved, or a puja recorded from
  // Home or My pujas after the recitation step) a plain bar: back, the puja's name, the speaker
  const signup = s.application === "draft" && s.flowIndex <= stepNumber("recite") - 1;

  // system Back (P-07) and the Android Home key: a countdown or recording in progress stops and becomes
  // "interrupted" (no try used); sending stays; the verified bloom jumps to its last frame; otherwise
  // the same as the on-screen Back
  const onScreenBack = () => (signup ? backFrom("recite") : routerGo("home"));
  useSystemBack(() => {
    if (state === "countdown" || state === "recording") go("interrupted");
    else if (state === "sending") return;
    else if (state === "verified" && !skip) setSkip(true);
    else onScreenBack();
  });
  useSystemHome(state === "countdown" || state === "recording" ? () => go("interrupted") : null);
  // the website's own Back leaves the screen at once; coming back (Forward, or the screen again from
  // history) shows "interrupted" (no try used), so the reassurance is never lost. Not cleared on unmount.
  const live = state === "countdown" || state === "recording";
  useEffect(() => { setReturnState("recite", live ? "interrupted" : null); }, [live]);

  const triesSoFar = Math.max(0, Math.min(2, (s.scratch.reciteTries as number) || 0));
  const used = state === "tries-used" ? 3 : state === "not-passed" ? Math.max(1, Math.min(2, (s.scratch.reciteTries as number) || 1)) : state === "interrupted" ? triesSoFar : 0;
  const next = nextPujaAfter(puja.slug);
  const toNext = () => { if (next) { setScratch("recitePuja", next); go("ready"); } else afterRecite(); };
  const recordAgain = () => { setScratch("reciteTries", Math.min(3, ((s.scratch.reciteTries as number) || 0) + (state === "not-passed" ? 1 : 0))); go("countdown"); };

  // ---------- inside the frame ----------
  const reveal = (
    <div className={`verify-r__reveal${state === "countdown" ? " is-count" : ""}`}>
      {state === "countdown" && <span key={n} className="verify-r__num" aria-live="polite">{n}</span>}
      <span className="verify-r__cap">{t("verify.r.recite")}</span>
      <strong className="verify-r__shloka" lang={s.lang === "hi" ? "sa" : undefined}>{shlokaName}</strong>
    </div>
  );
  let overlay: ReactNode = null;
  let ring: "none" | "recording" | "verified" | "waiting" = "none";
  let dim = false;
  let chip: ReactNode = null;
  switch (state) {
    case "countdown": overlay = reveal; dim = true; break;
    case "recording": overlay = reveal; ring = "recording"; chip = <RecChip />; break;
    case "review":
      overlay = (
        <button type="button" className={`verify-r__play${playing ? " is-on" : ""}`} aria-label={t("verify.r.playAria")} onClick={() => setPlaying(true)}>
          <Icon name={playing ? "pause" : "play"} size={38} />
        </button>
      );
      break;
    case "sending": overlay = <Turning size="min(56cqw, 40cqh)" label={t("verify.r.sending")} />; dim = true; ring = "waiting"; break;
    case "verified":
      overlay = (
        <div className={`verify-r__bloom${skip ? " is-skipped" : ""}`}>
          <LotusMark size="min(52cqw, 34cqh)" />
          <span className="verify-r__won"><span className="verify-r__tick"><Icon name="check" size={26} /></span>{t("verify.r.verified")}</span>
        </div>
      );
      dim = true; ring = "verified"; break;
    case "checking": overlay = <Turning size="min(56cqw, 40cqh)" label={t("verify.r.teamTitle")} />; dim = true; ring = "waiting"; break;
    case "not-passed":
      overlay = (
        <div className="verify-r__note">
          <HintArt kind={hint} size={104} />
          <strong>{t(`kit.hint.${hint === "incomplete" || hint === "mismatch" ? hint : "quiet"}`)}</strong>
        </div>
      );
      dim = true; break;
    case "interrupted":
      // the same frame: the puja's picture and one calm line; nothing counts against him
      overlay = (
        <div className="verify-r__note is-stopped">
          <span className="verify-r__pujapic"><PujaArt slug={puja.slug} size={104} /></span>
          <strong>{t("verify.r.interrupted")}</strong>
        </div>
      );
      dim = true; break;
    case "tries-used":
      overlay = (
        <div className="verify-r__note">
          <span className="verify-r__headset"><Icon name="headset" size={52} /></span>
          <strong>{t("verify.r.triesUsed")}</strong>
        </div>
      );
      dim = true; break;
  }

  // ---------- the slot under the frame ----------
  const line = (icon: Parameters<typeof Icon>[0]["name"], key: string) => <p className="verify-r__line"><Icon name={icon} size={22} />{t(key)}</p>;
  let slot: ReactNode = null;
  switch (state) {
    // while signing up: "Do this later" goes on past the recitation (the last step then names it)
    case "ready": slot = signup
      ? <>{line("clock", "verify.later.reciteLine")}<Button variant="link" className="verify-r__later" label={t("verify.later")} onClick={() => nextAfter("recite")} /></>
      : line("mic", "verify.r.memory");
      break;
    case "countdown": slot = line("clock", "verify.r.ready"); break;
    case "recording":
      // the timer and a short simulated level bar (the phone hears him); static under reduced motion
      slot = (
        <p className="verify-r__secs" aria-label={`${shownSec}`}>
          <span className="verify-r__dot" aria-hidden="true" />
          {Math.floor(shownSec / 60)}:{String(shownSec % 60).padStart(2, "0")}
          <span className="verify-r__level" aria-hidden="true">{LEVEL.map((h, i) => <i key={i} style={{ "--h": h, "--d": `${(i * 0.13) % 0.7}s` } as CSSProperties} />)}</span>
        </p>
      );
      break;
    case "review": slot = line("headset", "verify.r.listen"); break;
    case "sending": slot = line("phone", "verify.r.keepOpen"); break;
    // the gold button stays in the action row; with a next puja "Later" waits here as a quiet link
    case "verified":
      slot = next ? <Button variant="link" className="verify-r__later" label={t("verify.r.later")} onClick={afterRecite} /> : line("check", "verify.r.verified");
      break;
    case "checking":
      slot = (
        <div className="verify-r__team">
          <span className="k-iconcircle"><Icon name="headset" size={24} /></span>
          <span><strong>{t("verify.r.teamTitle")}</strong><small>{t("verify.r.teamLine")}</small></span>
        </div>
      );
      break;
    case "not-passed": case "tries-used": case "interrupted": slot = <TryMarks used={used} />; break;
  }

  // ---------- the action row ----------
  const one = (label: string, onClick: () => void, opts: { icon?: Parameters<typeof Icon>[0]["name"]; iconEnd?: Parameters<typeof Icon>[0]["name"]; variant?: "primary" | "secondary"; busy?: boolean; disabled?: boolean } = {}) => (
    <Button variant={opts.variant ?? "primary"} block className="verify-r__one" label={label} icon={opts.icon} iconEnd={opts.iconEnd} busy={opts.busy} disabled={opts.disabled}
      labels={[t("verify.r.record"), t("verify.r.stop"), t("verify.r.start"), t("verify.r.sending"), t("verify.r.again"), t("kit.continue"), t("verify.r.nextPuja"), t("verify.r.askTeam")]} onClick={onClick} />
  );
  let actions: ReactNode = null;
  switch (state) {
    case "ready": actions = one(t("verify.r.record"), () => go("countdown"), { icon: "mic" }); break;
    case "countdown":
      actions = realReduced ? one(t("verify.r.start"), () => go("recording"), { icon: "mic" }) : one(t("verify.r.stop"), () => go("ready"), { icon: "stop", variant: "secondary" });
      break;
    case "recording": actions = one(t("verify.r.stop"), () => go("review"), { icon: "stop" }); break;
    case "review":
      actions = (
        <div className="verify-r__three">
          <Button variant="secondary" className="verify-r__col" icon={playing ? "pause" : "play"} label={playing ? t("verify.r.playing") : t("verify.r.play")} labels={[t("verify.r.play"), t("verify.r.playing")]} onClick={() => setPlaying(!playing)} />
          <Button variant="secondary" className="verify-r__col" icon="refresh" label={t("verify.r.again")} onClick={() => go("countdown")} />
          <Button variant="primary" className="verify-r__col" icon="upload" label={t("verify.r.send")} onClick={() => go("sending")} />
        </div>
      );
      break;
    // no timer under reduced motion / settle(): a tap on the busy button shows the result instead
    case "sending": actions = one(t("verify.r.sending"), () => { if (reduced) go("verified"); }, { busy: true }); break;
    case "verified":
      actions = next ? one(t("verify.r.nextPuja"), toNext, { iconEnd: "forward" }) : one(t("kit.continue"), afterRecite, { iconEnd: "forward" });
      break;
    case "checking": actions = one(t("kit.continue"), afterRecite, { iconEnd: "forward" }); break;
    case "not-passed": actions = one(t("verify.r.again"), recordAgain, { icon: "refresh" }); break;
    // an interruption never uses a try: straight back to the countdown, the count unchanged
    case "interrupted": actions = one(t("verify.r.again"), () => go("countdown"), { icon: "refresh" }); break;
    case "tries-used":
      actions = one(t("verify.r.askTeam"), () => go("checking"), { icon: "headset" });
      break;
  }

  const name = pick(puja.name);
  const head = (
    <>
      <PujaRing compact slug={puja.slug} state={ringFor(state)} size={signup ? 56 : 48} showState={false} />
      <h1 className="verify-r__name">{name}</h1>
    </>
  );
  return (
    <div className="verify-recite" data-state={state}>
      <div className={`k-stepshell verify-rshell${signup ? "" : " is-plain"}`}>
        <header className="k-stepshell__bar">
          <IconButton icon="back" label={t("kit.back")} onClick={onScreenBack} variant="outline" />
          {signup ? <RiderBar step={stepNumber("recite")} total={TOTAL_STEPS} label={name} /> : <div className="verify-r__head is-bar">{head}</div>}
          <SpeakerButton />
        </header>
        <main className="verify-r">
          {signup && <div className="verify-r__head">{head}</div>}
          <div className="verify-r__stage" onClick={state === "verified" ? () => setSkip(true) : undefined}>
            <div className="verify-r__frame">
              <CameraFrame portrait ring={ring} overlay={overlay} chip={chip} dim={dim} label={t("verify.r.frame")} />
            </div>
          </div>
          <div className="verify-r__slot" aria-live="polite">{slot}</div>
          <div className="verify-r__actions">{actions}</div>
        </main>
      </div>
    </div>
  );
}
