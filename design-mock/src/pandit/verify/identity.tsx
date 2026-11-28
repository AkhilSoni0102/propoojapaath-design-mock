// Identity (decisions: Identity). One choice screen with two full-width picture buttons, then the
// DigiLocker path (what we receive, a stand-in for the DigiLocker hand-off, details received, selfie
// check with liveness prompts as pictures) or the ID-card path (front, back, checked by our team).
// Outcomes: verified, being checked, or a calm other way forward.
import { useEffect, useState, type ReactNode } from "react";
import type { ScreenProps } from "../../mock/registry";
import { StepShell, StepFooter, Button, CameraFrame, Chips, Turning, Avatar, StatusBadge, Icon, Tile, type IconName } from "../../kit";
import { DocArt, StageArt } from "../../art";
import { useT, pick } from "../../i18n";
import { setState as setStore, usePlatform } from "../../mock/store";
import { InAppBrowserBar } from "../../mock/system";
import { RAMESH } from "../../data/pandits";
import { stepNumber, TOTAL_STEPS, nextAfter, backFrom } from "../shared/flow";
import { useStepTimer, prefersReducedMotion, LivenessArt, CardGuide, TickSeal, type Liveness } from "./local";

const STEP = () => stepNumber("identity");
const ID_DOCS: { id: string; note: string }[] = [
  { id: "aadhaar", note: "verify.doc.noteBoth" },
  { id: "pan", note: "verify.doc.noteFront" },
  { id: "voter_id", note: "verify.doc.noteBoth" },
  { id: "driving_licence", note: "verify.doc.noteBoth" },
  { id: "passport", note: "verify.doc.notePhoto" },
];

export function Identity({ state, setState: go }: ScreenProps) {
  const t = useT();
  const { app } = usePlatform();
  const shell = (title: string, children: ReactNode, opts: { art?: ReactNode; footer?: ReactNode; back?: () => void } = {}) => (
    <div className="verify-id" data-state={state}>
      {/* the gold button lives in the pinned foot (as every sign-up step), so it is never under the system keys */}
      <StepShell sticky={!!opts.footer} step={STEP()} total={TOTAL_STEPS} title={title} art={opts.art} onBack={opts.back ?? (() => (state === "choose" ? backFrom("identity") : go("choose")))} footer={opts.footer}>
        {children}
      </StepShell>
    </div>
  );

  // the facts follow the outcome
  useEffect(() => {
    if (state === "verified") setStore({ identity: "verified" });
    if (state === "being-checked") setStore({ identity: "manual_review" });
    if (state === "not-verified") setStore({ identity: "failed" });
  }, [state]);

  switch (state) {
    case "digilocker": return shell(t("verify.digi.title"), <DigiConsent />, {
      art: <DocArt kind="digilocker" size={96} />,
      footer: <div className="k-actions"><Button variant="primary" block iconEnd="forward" label={t("verify.digi.open")} onClick={() => go("digilocker-handoff")} /></div>,
    });
    // in the apps DigiLocker opens in the in-app browser (Custom Tab / Safari view) over the app (P-24):
    // its own bar on top (X or Done, the lock, the domain), the stand-in page under it; X, Done and
    // system Back return to the DigiLocker step
    case "digilocker-handoff": if (app) return (
      <div className="verify-id verify-inapp" data-state={state}>
        <InAppBrowserBar domain="digilocker.gov.in" onClose={() => go("digilocker")} />
        <div className="verify-inapp__page">
          <Handoff onAllow={() => go("digilocker-done")} />
        </div>
      </div>
    );
    return shell(t("verify.hand.title"), <Handoff onAllow={() => go("digilocker-done")} />, {
      footer: <div className="k-actions"><Button variant="link" icon="back" label={t("verify.hand.back")} onClick={() => go("digilocker")} /></div>,
    });
    case "digilocker-done": return shell(t("verify.done.title"), <PersonCard />, {
      art: <TickSeal size={96} />,
      footer: <div className="k-actions"><Button variant="primary" block iconEnd="forward" label={t("verify.done.next")} onClick={() => go("selfie")} /></div>,
    });
    case "selfie": return <Selfie onDone={() => go("verified")} onBack={() => go("digilocker-done")} />;
    case "id-photo": case "id-back": return <DocPhoto side={state === "id-photo" ? "front" : "back"} onTake={() => go(state === "id-photo" ? "id-back" : "being-checked")} onBack={() => go(state === "id-photo" ? "choose" : "id-photo")} />;
    case "being-checked": return shell(t("verify.check.title"), <p className="k-intro verify-center">{t("verify.check.line")}</p>, {
      art: <Turning size={168} label={t("verify.check.title")} />,
      footer: <StepFooter nextLabel={t("kit.continue")} onNext={() => nextAfter("identity")} />,
    });
    case "verified": return shell(t("verify.ok.title"), <PersonCard verified />, {
      art: <span className="verify-artstack"><StageArt stage="identity" size={132} /><span className="verify-artstack__badge"><TickSeal size={48} /></span></span>,
      footer: <StepFooter nextLabel={t("kit.continue")} onNext={() => nextAfter("identity")} />,
    });
    case "not-verified": return shell(t("verify.no.title"), <p className="k-intro verify-center">{t("verify.no.line")}</p>, {
      art: <DocArt kind="selfie" size={132} />,
      footer: (
        <div className="verify-stackbtns">
          <Button variant="primary" block icon="camera" label={t("verify.id.photo")} onClick={() => go("id-photo")} />
          <Button variant="secondary" block icon="refresh" label={t("verify.no.retry")} onClick={() => go("selfie")} />
        </div>
      ),
    });
    // the plain question and the documents as picture tiles (as the website); a tile opens the ID photo;
    // DigiLocker stays as the other way; "Do this later" goes on to the next step
    default: return shell(t("verify.id.title"), (
      <div className="verify-picks">
        <p className="verify-privacy"><Icon name="lock" size={20} />{t("verify.id.private")}</p>
        <div className="verify-docq">
          <h2 className="verify-docq__q"><span className="k-iconcircle"><Icon name="idcard" size={20} /></span>{t("verify.id.which")}</h2>
          <p className="k-muted">{t("verify.id.whichHint")}</p>
        </div>
        <div className="verify-docs" role="group" aria-label={t("verify.id.which")}>
          {ID_DOCS.map((d) => (
            <Tile key={d.id} art={<DocArt kind="id-photo" size={52} />} label={t(`verify.doc.${d.id}`)} sub={t(d.note)} onClick={() => go("id-photo")} />
          ))}
        </div>
        <ul className="verify-how">
          <li><DocArt kind="id-photo" size={56} /><span>{t("verify.id.howDoc")}</span></li>
          <li><DocArt kind="selfie" size={56} /><span>{t("verify.id.howSelfie")}</span></li>
          <li><StageArt stage="identity" size={56} /><span>{t("verify.id.howTeam")}</span></li>
        </ul>
        <Button variant="wide" art={<DocArt kind="digilocker" size={40} />} label={t("verify.id.digi")} onClick={() => go("digilocker")} />
      </div>
    ), {
      footer: <div className="k-actions"><Button variant="secondary" block label={t("verify.later")} onClick={() => nextAfter("identity")} /></div>,
    });
  }
}

function DigiConsent() {
  const t = useT();
  const items: { icon: IconName; key: string }[] = [
    { icon: "user", key: "verify.digi.name" },
    { icon: "calendar", key: "verify.digi.dob" },
    { icon: "camera", key: "verify.digi.photo" },
    { icon: "home", key: "verify.digi.address" },
  ];
  return (
    <div className="k-stack--lg">
      <div>
        <p className="k-h2">{t("verify.digi.get")}</p>
        <ul className="verify-gets">
          {items.map((x) => <li key={x.key}><span className="k-iconcircle"><Icon name={x.icon} size={22} /></span><span>{t(x.key)}</span></li>)}
        </ul>
      </div>
      <p className="verify-privacy"><Icon name="lock" size={20} />{t("verify.digi.never")}</p>
    </div>
  );
}

/** A plain stand-in for the DigiLocker page (no real branding): we cannot open it in the mock. */
function Handoff({ onAllow }: { onAllow: () => void }) {
  const t = useT();
  return (
    <div className="verify-standin" role="group" aria-label={t("verify.hand.sample")}>
      <p className="verify-standin__cap"><Icon name="browser" size={20} />{t("verify.hand.sample")}</p>
      <div className="verify-standin__body">
        <DocArt kind="digilocker" size={84} />
        <Button variant="secondary" block icon="key" label={t("verify.hand.allow")} onClick={onAllow} />
      </div>
    </div>
  );
}

function PersonCard({ verified = false }: { verified?: boolean }) {
  const t = useT();
  return (
    <div className="k-card verify-person">
      <Avatar name={pick(RAMESH.name)} size={64} />
      <div className="verify-person__text">
        <strong>{pick(RAMESH.name)}</strong>
        <span className="k-muted"><Icon name="calendar" size={18} /> •• •• 1979</span>
        <span className="k-muted"><Icon name="home" size={18} /> {RAMESH.city}</span>
      </div>
      {verified && <StatusBadge tone="good" icon="check" label={t("kit.puja.verified")} />}
    </div>
  );
}

const PROMPTS: Liveness[] = ["look", "blink", "turn"];

/** Selfie check: the kit's portrait camera frame and three liveness prompts as pictures. */
function Selfie({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const t = useT();
  const [i, setI] = useState(-1);
  const manual = prefersReducedMotion();
  useStepTimer(i >= 0 && !manual, () => (i < PROMPTS.length ? setI(i + 1) : onDone()), i < PROMPTS.length ? 1700 : 900, [i]);
  const running = i >= 0;
  const checking = i >= PROMPTS.length;
  const label = !running ? t("verify.selfie.start") : checking ? t("verify.checking") : t("kit.next");
  const press = () => { if (!running) setI(0); else if (manual) { if (i < PROMPTS.length) setI(i + 1); else onDone(); } };
  return (
    <div className="verify-id" data-state="selfie">
      <StepShell sticky step={STEP()} total={TOTAL_STEPS} title={t("verify.selfie.title")} onBack={onBack}
        footer={<div className="k-actions"><Button variant="primary" block icon={running ? undefined : "camera"} busy={checking} disabled={running && !manual} label={label}
          labels={[t("verify.selfie.start"), t("verify.checking"), t("kit.next")]} onClick={press} /></div>}>
        <div className="verify-selfie">
          <div className="verify-selfie__cam">
            <CameraFrame portrait ring={running ? "recording" : "none"} label={t("kit.cameraAria")} />
          </div>
          <ol className="verify-prompts">
            {PROMPTS.map((p, k) => (
              <li key={p} className={`verify-prompt${k === i ? " is-now" : ""}${k < i ? " is-done" : ""}`}>
                <span className="verify-prompt__art"><LivenessArt kind={p} size={60} />{k < i && <span className="verify-prompt__tick"><Icon name="check" size={16} /></span>}</span>
                <span className="verify-prompt__label">{t(`verify.selfie.${p}`)}</span>
              </li>
            ))}
          </ol>
        </div>
      </StepShell>
    </div>
  );
}

const DOCS = ["aadhaar", "voter", "licence", "passport", "pan"] as const;

/** The ID card path: which card, the camera with a card outline, front then back. */
function DocPhoto({ side, onTake, onBack }: { side: "front" | "back"; onTake: () => void; onBack: () => void }) {
  const t = useT();
  const [doc, setDoc] = useState<string>("aadhaar");
  return (
    <div className="verify-id" data-state={side === "front" ? "id-photo" : "id-back"}>
      <StepShell sticky step={STEP()} total={TOTAL_STEPS} title={t("verify.doc.title")} onBack={onBack}
        footer={<div className="k-actions"><Button variant="primary" block icon="camera" label={t("verify.doc.take")} onClick={onTake} /></div>}>
        <div className="verify-doc">
          <Chips label={t("verify.doc.which")} value={[doc]} onChange={(v) => setDoc(v[0] ?? doc)}
            options={DOCS.map((d) => ({ value: d, label: t(`verify.doc.${d}`) }))} />
          <div className="verify-doc__cam">
            <CameraFrame faceGuide={false} dim overlay={<><CardGuide side={side} /><span className="verify-doc__fit">{t("verify.doc.fit")}</span></>} label={t("kit.cameraAria")} />
          </div>
          <ol className="verify-sides">
            {(["front", "back"] as const).map((x) => (
              <li key={x} className={`verify-side${x === side ? " is-now" : ""}${x === "front" && side === "back" ? " is-done" : ""}`}>
                <span className={`verify-side__card is-${x}`} aria-hidden="true">{x === "front" && side === "back" ? <Icon name="check" size={22} /> : <Icon name="idcard" size={26} />}</span>
                <span>{t(`verify.doc.${x}`)}</span>
              </li>
            ))}
          </ol>
        </div>
      </StepShell>
    </div>
  );
}
