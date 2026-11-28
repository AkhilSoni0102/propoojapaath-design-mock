// Home, the same for every state, as the website draws it now (apps/web/ui/screens/home.tsx): the
// muted namaste line and a headline (with one paragraph on a wide screen); "Your next step", the
// maroon card with the status badge (to Updates), the progress bar the logo rides, one line of
// guidance and ONE gold button; the notice card only when there is something to do; four action
// cards with ticks; his pujas in their rings; four maroon benefit cards; the three steps of how it
// works. Phone: one column, the action cards 2 by 2, the benefits a sideways strip. Wide: the
// greeting left of the card, four across, the steps three across.
// Everything comes from the store's facts, so every scenario is the same code.
import type { CSSProperties } from "react";
import type { ScreenProps } from "../../mock/registry";
import { Button, GlowLogo, Icon, PujaRing, type IconName } from "../../kit";
import { useT, pick } from "../../i18n";
import { useMock, type MockState } from "../../mock/store";
import { go } from "../../mock/router";
import { currentStep, editStep } from "../shared/flow";
import { SIGNUP_FLOW } from "../../data/flow";
import { RAMESH } from "../../data/pandits";
import { DO, nextPuja, openRecite, pujaName, sectionOf, firstStepOf, shownPujaState } from "./shared";
import "./app.css";

type Tone = "neutral" | "waiting" | "good" | "attention";
type T = (k: string, v?: Record<string, string | number>) => string;

interface Card {
  badge: string;
  tone: Tone;
  guide: string;
  time?: string | null;
  sub?: string | null;
  btn?: { label: string; icon: IconName; onClick: () => void } | null;
}

const indexOf = (screen: string) => SIGNUP_FLOW.findIndex((x) => x.screen === screen);

function useCard(s: MockState, t: T): Card {
  const mins = (n?: number) => (n ? (n === 1 ? t("kit.oneMinute") : t("kit.minutes", { n })) : null);
  if (s.standing === "suspended") {
    return { badge: t("app.h.badge.hold"), tone: "attention", guide: t("app.home.suspended.title"),
      btn: { label: t("app.home.talk"), icon: "headset", onClick: () => go("help") } };
  }
  if (s.application === "rejected") {
    return { badge: t("app.h.badge.rejected"), tone: "attention", guide: t("app.home.rejected.title"),
      btn: { label: t("app.home.talk"), icon: "headset", onClick: () => go("help") } };
  }
  if (s.application === "changes_requested") {
    const first = s.fixSections.map((x) => sectionOf(x)).find(Boolean);
    const to = first ? firstStepOf(first.id)?.screen : undefined;
    return { badge: t("app.h.badge.fix"), tone: "attention", guide: t("app.h.fixTitle"),
      btn: { label: t("app.h.fixBtn"), icon: "edit", onClick: () => (to ? editStep(to) : go("profile")) } };
  }
  if (s.application === "in_review" || s.application === "submitted") {
    return { badge: t("app.h.badge.review"), tone: "waiting", guide: t("app.h.reviewTitle"), sub: t("app.h.reviewLine") };
  }
  if (s.application === "approved") {
    const slug = nextPuja(s.chosenPujas, s.pujaStates);
    return {
      badge: t("app.h.badge.verified"), tone: "good", guide: t("app.h.approvedTitle"),
      sub: s.paused ? t("app.h.pausedLine") : t("app.h.approvedLine"),
      btn: slug
        ? { label: t("app.h.record"), icon: "mic", onClick: () => openRecite(slug) }
        : { label: t("app.h.availability"), icon: "calendar", onClick: () => go("availability") },
    };
  }
  // Draft: the next step of the guided chain.
  const step = currentStep(s.flowIndex);
  const badge = t("app.h.badge.draft");
  if (!step || step.stage === "review") {
    return { badge, tone: "neutral", guide: t("app.home.send"), time: mins(step?.minutes ?? 1),
      btn: { label: t("app.home.sendBtn"), icon: "forward", onClick: () => go(step?.screen ?? "profile-preview") } };
  }
  if (step.screen === "recite") {
    const slug = nextPuja(s.chosenPujas, s.pujaStates) ?? s.chosenPujas[0];
    return { badge, tone: "neutral", guide: t("app.home.reciteFor", { puja: pujaName(slug) }), time: mins(step.minutes),
      btn: { label: t("app.home.record"), icon: "mic", onClick: () => openRecite(slug) } };
  }
  return { badge, tone: "neutral", guide: pick(DO[step.screen] ?? step.title), time: mins(step.minutes),
    btn: { label: s.flowIndex === 0 ? t("app.home.start") : t("app.home.continue"), icon: "forward", onClick: () => go(step.screen) } };
}

/** The progress bar with no number: the gold fill, the glowing logo riding its front edge. */
function RiderProgress({ value, label, text }: { value: number; label: string; text: string }) {
  const v = Math.max(0, Math.min(1, value));
  return (
    <div className="app-h-rider" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100}
      aria-valuenow={Math.round(v * 100)} aria-valuetext={text} style={{ "--v": v } as CSSProperties}>
      <span className="app-h-rider__track"><span /></span>
      <span className="app-h-rider__logo"><GlowLogo size={34} /></span>
    </div>
  );
}

const BENEFITS: { key: string; icon: IconName }[] = [
  { key: "b1", icon: "users" }, { key: "b2", icon: "shield" }, { key: "b3", icon: "calendar" }, { key: "b4", icon: "phone" },
];

export function Home({ state }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const card = useCard(s, t);
  const just = state === "after-recitation" ? "lakshmi-puja" : null;
  const verified = s.application === "approved" && s.standing === "active";
  const draft = s.application === "draft";
  const total = SIGNUP_FLOW.length;
  const value = verified ? 1
    : draft ? s.flowIndex / total
    : s.application === "changes_requested" ? (total - Math.max(1, s.fixSections.length)) / total
    : 1;
  const percent = Math.round(Math.max(0, Math.min(1, value)) * 100);
  const past = (screen: string) => !draft || s.flowIndex > indexOf(screen);

  // the notice: what our team asked (a fix), or why the profile was not approved or is on hold
  const fixes = s.application === "changes_requested"
    ? s.fixSections.map((x) => ({ screen: x, sec: sectionOf(x) })).filter((x) => x.sec) : [];
  const notice = s.standing === "suspended" ? (
    <>
      <h2 className="app-h-notice__title">{t("app.home.suspended.title")}</h2>
      <p className="app-h-line"><Icon name="info" size={20} />{t("app.home.suspended.reason")}</p>
    </>
  ) : s.application === "rejected" ? (
    <>
      <h2 className="app-h-notice__title">{t("app.home.rejected.title")}</h2>
      <p className="app-h-line"><Icon name="info" size={20} />{t("app.home.rejected.reason")}</p>
      <p className="app-h-line"><Icon name="calendar" size={20} />{t("app.home.rejected.again", { date: t("app.home.rejected.date") })}</p>
    </>
  ) : fixes.length ? (
    <>
      <h2 className="app-h-notice__title">{t("app.h.fixesTitle")}</h2>
      {fixes.map((f) => (
        <button key={f.screen} type="button" className="app-h-fix" onClick={() => editStep(firstStepOf(f.sec!.id)?.screen ?? f.screen)}>
          <Icon name={f.sec!.icon as IconName} size={20} /><span>{pick(f.sec!.name)}</span><Icon name="forward" size={18} />
        </button>
      ))}
    </>
  ) : null;

  const actions: { key: string; icon: IconName; done: boolean; onClick: () => void }[] = [
    { key: "doProfile", icon: "user", done: past("profile-preview"), onClick: () => go("profile") },
    { key: "doAvailability", icon: "calendar", done: past("weekly"), onClick: () => go("availability") },
    { key: "doVerify", icon: "mic", done: verified, onClick: () => go("recite") },
    { key: "doArea", icon: "pin", done: past("service-areas"), onClick: () => editStep("service-areas") },
  ];

  return (
    <div className="k-page k-page--wide app-h k-enter">
      <div className="app-h-intro">
        <p className="app-h-hello">
          <span>{t("app.home.namaste", { name: pick(RAMESH.firstName) })}</span>
          {verified && <span className="app-h-tick" role="img" aria-label={t("app.h.badge.verified")}><Icon name="check" size={16} /></span>}
          {just && <span className="app-hello__live"><Icon name="check" size={18} />{t("app.home.justLive", { puja: pujaName(just) })}</span>}
        </p>
        <h1 className="app-h-headline">{t("app.h.headline")}</h1>
        <p className="app-h-lead">{t("app.h.intro")}</p>
      </div>

      <section className={`app-h-banner${verified ? " is-verified" : ""}`} aria-labelledby="app-h-next">
        <div className="app-h-banner__top">
          <h2 className="app-h-banner__title" id="app-h-next">{t("app.home.next")}</h2>
          <button type="button" className={`app-h-badge is-${card.tone}`} onClick={() => go("updates")}>
            {card.badge}<span className="k-sr"> ({t("kit.updates")})</span><span aria-hidden="true">›</span>
          </button>
        </div>
        <RiderProgress value={value} label={t("app.h.progress")} text={t("app.h.progressValue", { n: percent })} />
        <p className="app-h-guide">
          {card.guide}
          {card.time ? <span className="app-h-time"> · {card.time}</span> : null}
        </p>
        {card.sub ? <p className="app-h-sub">{card.sub}</p> : null}
        {card.btn && (
          <Button variant="primary" block className="app-h-banner__btn" icon={card.btn.icon} label={card.btn.label} onClick={card.btn.onClick} />
        )}
      </section>

      {notice && <section className="k-card is-attention app-h-notice">{notice}</section>}

      <section className="app-h-sec" aria-labelledby="app-h-can">
        <h2 className="app-h-h2" id="app-h-can">{t("app.h.canDo")}</h2>
        <ul className="app-h-actions">
          {actions.map((c) => (
            <li key={c.key}>
              <button type="button" className="app-h-action" onClick={c.onClick}>
                <span className="app-h-action__icon" aria-hidden="true"><Icon name={c.icon} size={24} /></span>
                <strong className="app-h-action__title">
                  {t(`app.h.${c.key}.title`)}
                  {c.done && <span className="app-h-tick is-small" role="img" aria-label={t("app.h.done")}><Icon name="check" size={14} /></span>}
                </strong>
                <span className="app-h-action__line">{t(`app.h.${c.key}.line`)}</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <section className="app-h-sec" aria-labelledby="app-h-pujas">
        <h2 className="app-h-h2" id="app-h-pujas">{t("app.home.pujas")}</h2>
        {s.chosenPujas.length ? (
          // only the four decided ring states (shownPujaState)
          <ul className="app-rings">
            {s.chosenPujas.map((slug) => (
              <li key={slug} className={slug === just ? "is-just" : undefined}>
                <PujaRing slug={slug} state={shownPujaState(s, slug)} size={64} label={pujaName(slug)} showState={false} onClick={() => go("my-pujas")} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="app-rings is-empty">
            <span className="app-rings__one" aria-hidden="true"><Icon name="plus" size={28} /></span>
            <span className="app-rings__text"><span className="k-muted">{t("app.home.noPujas")}</span></span>
          </div>
        )}
      </section>

      <section className="app-h-sec" aria-labelledby="app-h-get">
        <h2 className="app-h-h2" id="app-h-get">{t("app.h.get")}</h2>
        <ul className="app-h-benefits">
          {BENEFITS.map((b) => (
            <li key={b.key} className="app-h-benefit">
              <span className="app-h-benefit__icon" aria-hidden="true"><Icon name={b.icon} size={26} /></span>
              <strong className="app-h-benefit__title">{t(`app.h.${b.key}.title`)}</strong>
              <span className="app-h-benefit__line">{t(`app.h.${b.key}.line`)}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="app-h-sec" aria-labelledby="app-h-how">
        <h2 className="app-h-h2" id="app-h-how">{t("app.h.how")}</h2>
        <ol className="app-h-how">
          {["h1", "h2", "h3"].map((x, i) => (
            <li key={x} className="app-h-step">
              <span className="app-h-step__no" aria-hidden="true">{i + 1}</span>
              <span className="app-h-step__text"><strong>{t(`app.h.${x}.title`)}</strong><span>{t(`app.h.${x}.line`)}</span></span>
            </li>
          ))}
        </ol>
      </section>
    </div>
  );
}
