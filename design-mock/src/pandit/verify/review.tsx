// Profile preview (as families will see it, with an edit button per part) and Submit (the plan's
// rule as pictures: identity done and one recitation done; the submitted moment; then the
// notification question on our own screen before the phone's own prompt).
import type { ReactNode } from "react";
import type { ScreenProps } from "../../mock/registry";
import { StepShell, StepFooter, Button, IconButton, Avatar, StatusBadge, PujaRing, Milestone, Icon } from "../../kit";
import { StageArt } from "../../art";
import { useT, pick } from "../../i18n";
import { useMock, usePlatform, setState as setStore } from "../../mock/store";
import { NotificationPrompt } from "../../mock/system";
import { useSystemBack } from "../../mock/back";
import { go as goScreen } from "../../mock/router";
import { RAMESH } from "../../data/pandits";
import { LANGUAGES } from "../../data/languages";
import { STAGES } from "../../data/flow";
import { pujaBySlug } from "../../data/pujas";
import type { PujaState } from "../../data/status";
import { stepNumber, TOTAL_STEPS, nextAfter, backFrom, editStep } from "../shared/flow";
import { BellArt, TickSeal } from "./local";
import { placeName, traditionWord } from "../../data/places";

const DEFAULT_PUJAS = Object.keys(RAMESH.pujas);

function usePujaList(): { slug: string; state: PujaState }[] {
  const s = useMock();
  const list = s.chosenPujas.length ? s.chosenPujas : DEFAULT_PUJAS;
  return list.map((slug) => ({ slug, state: s.pujaStates[slug] ?? RAMESH.pujas[slug] ?? "locked" }));
}

/** What families will see: only pujas that are or will be live (verified, or recited and being
 *  checked), never a lock. If nothing is marked yet, the puja he has just recited shows as verified. */
function useLivePujas(): { slug: string; state: PujaState }[] {
  const s = useMock();
  const all = usePujaList();
  const live = all.filter((p) => p.state === "verified" || p.state === "checking");
  if (live.length) return live;
  const just = (s.scratch.recitePuja as string | undefined) ?? all[0]?.slug;
  return just ? [{ slug: just, state: "verified" }] : [];
}

export function ProfilePreview() {
  const t = useT();
  const s = useMock();
  const pujas = useLivePujas();
  const idOk = s.identity === "verified";
  const part = (title: string, screen: string, children: ReactNode) => (
    <section className="verify-pv__part">
      <div className="verify-pv__parthead">
        <h2 className="k-h2">{title}</h2>
        <IconButton icon="edit" variant="outline" label={t("verify.pv.edit", { what: title })} onClick={() => editStep(screen)} />
      </div>
      {children}
    </section>
  );
  return (
    <div className="verify-pvwrap">
      <StepShell wide step={stepNumber("profile-preview")} total={TOTAL_STEPS} title={t("verify.pv.title")} onBack={() => backFrom("profile-preview")}
        footer={<StepFooter nextLabel={t("verify.pv.good")} onNext={() => nextAfter("profile-preview")} />}>
        <article className="k-card verify-pv">
          <div className="verify-pv__col">
          <header className="verify-pv__head">
            <Avatar name={pick(RAMESH.name)} size={76} />
            <div className="verify-pv__who">
              <strong className="verify-pv__name">{pick(RAMESH.name)}</strong>
              <span className="k-muted"><Icon name="pin" size={18} /> {placeName(RAMESH.city)}</span>
              {idOk && <StatusBadge tone="good" icon="shield" label={t("verify.ok.title")} />}
            </div>
            <IconButton icon="edit" variant="outline" label={t("verify.pv.edit", { what: t("verify.digi.name") })} onClick={() => editStep("name-photo")} />
          </header>
          <ul className="verify-pv__facts">
            <li><Icon name="flame" size={22} /><span>{t("verify.pv.years", { n: RAMESH.years })}</span></li>
            <li><Icon name="globe" size={22} /><span>{RAMESH.languages.map((c) => LANGUAGES.find((l) => l.code === c)?.name ?? c).join(" · ")}</span></li>
            <li><Icon name="book" size={22} /><span>{traditionWord(RAMESH.sampradaya)} · {traditionWord(RAMESH.gotra)}</span></li>
          </ul>
          {part(pick({ en: "Introduction", hi: "परिचय", ml: "പരിചയം" }), "intro", <p className="verify-pv__intro">{pick(RAMESH.intro)}</p>)}
          </div>
          <div className="verify-pv__col">
          {part(t("verify.pv.pujas"), "choose-pujas", (
            <div className="verify-pv__rings">
              {pujas.map((p) => <PujaRing key={p.slug} slug={p.slug} state={p.state} size={60} label={pick(pujaBySlug(p.slug)?.name)} />)}
            </div>
          ))}
          {part(t("verify.pv.areas"), "service-areas", (
            <ul className="verify-pv__areas">
              {RAMESH.areas.map((a) => <li key={a.pin}><Icon name="pin" size={18} />{placeName(a.place)} · {t("kit.km", { n: a.km })}</li>)}
            </ul>
          ))}
          </div>
        </article>
        <p className="verify-privacy"><Icon name="lock" size={20} />{t("verify.pv.private")}</p>
      </StepShell>
    </div>
  );
}

export function Submit({ state, setState: go }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const pujas = usePujaList();
  const { platform, app } = usePlatform();
  // system Back after sending: the moment moves on to the question; the question means "Not now"
  // (the system prompt itself answers Back first, as "Don't allow")
  useSystemBack(state === "submitted" ? () => go("notify-ask")
    : state === "notify-ask" || state === "sms" || state === "notify-system" ? () => goScreen("home", "under-review") : null);
  if (state === "submitted") {
    return (
      <div className="verify-moment">
        <Milestone title={t("verify.sub.sent")} note={t("verify.sub.sentNote")} onDone={() => go("notify-ask")} />
        <div className="verify-moment__foot"><Button variant="primary" block iconEnd="forward" label={t("kit.continue")} onClick={() => go("notify-ask")} /></div>
      </div>
    );
  }
  if (state === "notify-ask" || state === "notify-system" || state === "sms") {
    // the question on our own screen, before the system's prompt (P-21):
    //  - Android: Yes, tell me / Not now; Yes opens the system prompt (notify-system);
    //  - iOS: one Continue (App Store 5.1.1(iv): nothing that steers the answer), then the system alert;
    //  - website: the browser asks next; iPhone Safari has no web push, so "sms" says an SMS will come.
    const done = () => goScreen("home", "under-review");
    const ask = () => (app ? go("notify-system") : done());
    const line = state === "sms" ? t("verify.sub.sms") : app ? t("verify.sub.notifyLine") : t("verify.sub.notifyLineWeb");
    const foot = state === "sms" || platform === "ios"
      ? <Button variant="primary" block iconEnd="forward" label={t("kit.continue")} onClick={state === "sms" ? done : ask} />
      : (
        <>
          <Button variant="primary" block icon="bell" label={t("verify.sub.yes")} onClick={ask} />
          <Button variant="secondary" block label={t("verify.sub.notNow")} onClick={done} />
        </>
      );
    return (
      <div className="verify-ask" data-state={state}>
        <div className={`verify-ask__body${state === "notify-system" ? "" : " k-enter"}`}>
          <BellArt size={128} />
          <h1 className="k-title">{t("verify.sub.notifyTitle")}</h1>
          <p className="k-intro">{line}</p>
        </div>
        <div className="verify-stackbtns verify-ask__foot">{foot}</div>
        {state === "notify-system" && <NotificationPrompt onAllow={done} onDeny={done} />}
      </div>
    );
  }
  const idDone = s.identity === "verified" || s.identity === "manual_review";
  const recited = pujas.find((p) => p.state === "verified") ?? pujas.find((p) => p.state === "checking");
  const ready = idDone && !!recited;
  const idName = pick(STAGES.find((x) => x.id === "identity")!.name);
  const rows = [
    { key: "id", done: idDone, pic: <StageArt stage="identity" size={64} />, label: idName, to: "identity" },
    { key: "rec", done: !!recited, pic: recited ? <PujaRing compact slug={recited.slug} state={recited.state} size={56} showState={false} /> : <StageArt stage="recitation" size={64} />, label: t("verify.sub.recitation"), to: "recite" },
  ];
  return (
    <div className="verify-subwrap">
      <StepShell step={stepNumber("submit")} total={TOTAL_STEPS} title={t("verify.sub.title")} onBack={() => backFrom("submit")}
        art={<StageArt stage="review" size={96} />}
        footer={<div className="k-actions"><Button variant="primary" block icon="upload" disabled={!ready} label={t("verify.sub.send")}
          onClick={() => { setStore({ application: "submitted" }); go("submitted"); }} /></div>}>
        <ul className="verify-rule">
          {rows.map((r) => (
            <li key={r.key} className={`verify-rule__row${r.done ? " is-done" : ""}`}>
              <span className="verify-rule__pic">{r.pic}</span>
              <strong className="verify-rule__label">{r.label}</strong>
              {r.done
                ? <span className="verify-rule__mark" role="img" aria-label={t("kit.done")}><TickSeal size={40} /></span>
                : <Button variant="small" label={t("verify.sub.doNow")} onClick={() => goScreen(r.to)} />}
            </li>
          ))}
        </ul>
        {/* a recitation left for later is named here, with the way to do it now */}
        {!recited && (
          <div className="k-card is-waiting verify-missing">
            <p className="verify-privacy"><Icon name="mic" size={20} />{t("verify.later.missing")}</p>
            <Button variant="primary" block icon="mic" label={t("verify.later.reciteNow")} onClick={() => goScreen("recite")} />
          </div>
        )}
        {!ready && recited && <p className="verify-privacy"><Icon name="info" size={20} />{t("verify.sub.need")}</p>}
      </StepShell>
    </div>
  );
}
