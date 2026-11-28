// Microphone and camera check (plan: before reciting). One screen: two pictures that turn to ticks,
// a sound-level stand-in under the microphone, and, when the phone blocked them, how to allow them.
// Per platform (P-22): the apps ask through the system's own prompts first (system-ask: the microphone,
// then the camera); "blocked" shows the way back through the phone's settings in the apps and through
// the browser's site settings on the website (blocked-safari: iPhone Safari's aA menu); a computer with
// no camera is sent to the phone for this step (no-camera, website only).
import { useEffect, useState, type ReactNode, type CSSProperties } from "react";
import type { ScreenProps } from "../../mock/registry";
import { StepShell, Button, CameraFrame, Turning, Icon, type IconName } from "../../kit";
import { HintArt } from "../../art";
import { useT } from "../../i18n";
import { usePlatform, type Platform } from "../../mock/store";
import { PermissionPrompt } from "../../mock/system";
import { stepNumber, TOTAL_STEPS, nextAfter, backFrom } from "../shared/flow";
import { useStepTimer, prefersReducedMotion } from "./local";

type Mark = "wait" | "busy" | "ok" | "off";

export function DeviceCheck({ state, setState: go }: ScreenProps) {
  const t = useT();
  const { platform, app } = usePlatform();
  const manual = prefersReducedMotion();
  useStepTimer(state === "mic-ok" && !manual, () => go("camera-ok"), 1600, []);
  // system-ask: the microphone prompt first, then the camera prompt
  const [asking, setAsking] = useState<"mic" | "camera">("mic");
  useEffect(() => { if (state === "system-ask") setAsking("mic"); }, [state]);

  const blocked = state === "blocked" || state === "blocked-safari";
  const mic: Mark = blocked ? "off" : state === "default" || state === "system-ask" ? (state === "system-ask" && asking === "camera" ? "ok" : "wait") : "ok";
  const cam: Mark = blocked || state === "no-camera" ? "off" : state === "camera-ok" ? "ok" : state === "mic-ok" ? "busy" : "wait";
  const labels = [t("verify.dev.start"), t("verify.checking"), t("kit.continue"), t("verify.dev.step3"), t("verify.dev.openSettings")];
  const start = () => go(app ? "system-ask" : "mic-ok");
  const btn = state === "camera-ok"
    ? <Button variant="primary" block iconEnd="forward" label={t("kit.continue")} labels={labels} onClick={() => nextAfter("device-check")} />
    : state === "mic-ok"
      ? <Button variant="primary" block busy={!manual} label={manual ? t("kit.continue") : t("verify.checking")} labels={labels} onClick={() => go("camera-ok")} />
      : blocked && app
        // in the apps the way back is the phone's settings (the mock returns with both allowed)
        ? <Button variant="primary" block icon="sliders" label={t("verify.dev.openSettings")} labels={labels} onClick={() => go("mic-ok")} />
        : blocked || state === "no-camera"
          ? <Button variant="primary" block icon="refresh" label={t("verify.dev.step3")} labels={labels} onClick={start} />
          : <Button variant="primary" block icon="mic" label={t("verify.dev.start")} labels={labels} onClick={start} />;
  // blocked: the two cards step back (smaller pictures, no level row) so the how-to sits on screen
  const pic = blocked ? 64 : 112;
  const camPicture = state === "camera-ok"
    ? <span className="verify-devcard__cam"><CameraFrame faceGuide={false} label={t("kit.cameraAria")} /></span>
    : state === "no-camera"
      ? <span className="verify-devcard__locked"><HintArt kind="camera" size={112} /><span className="verify-devcard__lock"><Icon name="lock" size={22} /></span></span>
      : <HintArt kind="camera" size={pic} />;
  return (
    <div className="verify-dev" data-state={state}>
      <StepShell step={stepNumber("device-check")} total={TOTAL_STEPS} title={t("verify.dev.title")} onBack={() => backFrom("device-check")}
        sticky
        footer={
          <>
            <div className="k-actions">{btn}</div>
            {/* "Do this later": on past the recitation; the last step then names what is missing */}
            {state !== "mic-ok" && state !== "camera-ok" && (
              <Button variant="link" className="verify-later" label={t("verify.later")} onClick={() => nextAfter("recite")} />
            )}
          </>
        }>
        <div className="verify-devs">
          <DeviceCard name={t("verify.dev.mic")} mark={mic}
            picture={<HintArt kind="mic" size={pic} />}
            extra={<Level live={state === "mic-ok" || state === "camera-ok" || state === "no-camera"} />} />
          <DeviceCard name={t("verify.dev.camera")} mark={cam} word={state === "no-camera" ? t("verify.dev.none") : undefined} picture={camPicture} />
        </div>
        {blocked && <Blocked platform={platform} safari={state === "blocked-safari"} />}
        {state === "no-camera" && <p className="verify-devnote"><Icon name="phone" size={24} />{t("verify.dev.noCamera")}</p>}
      </StepShell>
      {state === "system-ask" && (
        <PermissionPrompt key={asking} kind={asking}
          onAllow={() => (asking === "mic" ? setAsking("camera") : go("mic-ok"))}
          onDeny={() => go("blocked")} />
      )}
    </div>
  );
}

function DeviceCard({ name, mark, picture, extra, word: shown }: { name: string; mark: Mark; picture: ReactNode; extra?: ReactNode; word?: string }) {
  const t = useT();
  const word = shown ?? (mark === "ok" ? t("verify.dev.ok") : mark === "off" ? t("verify.dev.off") : mark === "busy" ? t("verify.checking") : t("verify.dev.wait"));
  return (
    <div className={`verify-devcard is-${mark}`}>
      <span className="verify-devcard__pic">{picture}</span>
      <span className="verify-devcard__extra">{extra}</span>
      <span className="verify-devcard__name">
        <span className="verify-devcard__mark" aria-hidden="true">
          {mark === "ok" ? <Icon name="check" size={20} /> : mark === "busy" ? <Turning size={22} plain /> : mark === "off" ? <Icon name="lock" size={18} /> : null}
        </span>
        <span><strong>{name}</strong><small>{word}</small></span>
      </span>
    </div>
  );
}

const LEVELS = [0.35, 0.6, 0.9, 0.5, 1, 0.7, 0.45, 0.85, 0.55, 0.3, 0.65];

/** A drawn sound-level meter: bars at rest, gently moving while the microphone works. */
function Level({ live }: { live: boolean }) {
  const t = useT();
  return (
    <span className={`verify-level${live ? " is-live" : ""}`} role="img" aria-label={t("verify.dev.level")}>
      {LEVELS.map((h, i) => <i key={i} style={{ "--i": i, "--h": h } as CSSProperties} />)}
    </span>
  );
}

type HowStep = { icon?: IconName; glyph?: string; key: string };

/** How to allow them again, as three pictures. Apps: the phone's settings, Permissions (iOS: the app's
 *  own row), Allow. Website: the site settings icon (Chrome) or aA, Website Settings (iPhone Safari). */
function Blocked({ platform, safari }: { platform: Platform; safari: boolean }) {
  const t = useT();
  const steps: HowStep[] = platform === "android" || platform === "ios"
    ? [
        { icon: "sliders", key: "verify.dev.stepApp1" },
        { icon: platform === "ios" ? "lotus" : "key", key: platform === "ios" ? "verify.dev.stepIos2" : "verify.dev.stepAndroid2" },
        { icon: "check", key: "verify.dev.step2" },
      ]
    : safari
      ? [
          { glyph: "aA", key: "verify.dev.stepSafari1" },
          { icon: "browser", key: "verify.dev.stepSafari2" },
          { icon: "check", key: "verify.dev.step2" },
        ]
      : [
          { icon: "sliders", key: "verify.dev.stepWeb1" },
          { icon: "check", key: "verify.dev.step2" },
          { icon: "refresh", key: "verify.dev.step3" },
        ];
  return (
    <div className="verify-howto">
      <strong className="verify-howto__title">{t("verify.dev.blocked")}</strong>
      <ol className="verify-howto__steps">
        {steps.map((s, i) => (
          <li key={s.key}>
            <span className="verify-howto__pic">
              {s.glyph ? <span className="verify-howto__glyph" aria-hidden="true">{s.glyph}</span> : <Icon name={s.icon!} size={26} />}
              <b>{i + 1}</b>
            </span>
            <span>{t(s.key)}</span>
          </li>
        ))}
      </ol>
    </div>
  );
}
