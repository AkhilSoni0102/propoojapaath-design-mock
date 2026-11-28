// Home (decisions, Home): a namaste line; ONE maroon next-step card (picture, the action as its title,
// a time estimate, one gold button); the four-station strip; a row of puja pictures in rings. Nothing else.
// The card is computed from the store's facts, so every scenario (and Home after a recitation) is the same code.
import type { CSSProperties, ReactNode } from "react";
import type { ScreenProps } from "../../mock/registry";
import { Banner, Button, Icon, PujaRing, StationStrip, Turning, type IconName } from "../../kit";
import { MANDALA_OUTER_MASK } from "../../kit/motion";
import { PujaArt, StageArt } from "../../art";
import { useT, pick } from "../../i18n";
import { useMock, type MockState } from "../../mock/store";
import { go } from "../../mock/router";
import { currentStep, editStep, useStations } from "../shared/flow";
import { RAMESH } from "../../data/pandits";
import { ArtRing, StepPic, DO, nextPuja, openRecite, pujaName, sectionOf, firstStepOf, shownPujaState } from "./shared";
import "./app.css";

interface Next {
  kind: string;
  art: ReactNode;
  eyebrow: boolean;
  title: string;
  minutes?: number;
  body?: ReactNode;
  btn?: { label: string; icon?: IconName; iconEnd?: IconName; onClick: () => void };
}

function useNext(s: MockState, t: (k: string, v?: Record<string, string | number>) => string): Next {
  const art = (node: ReactNode, glow = true) => <ArtRing glow={glow}>{node}</ArtRing>;

  if (s.standing === "suspended") {
    return {
      kind: "suspended", eyebrow: false, title: t("app.home.suspended.title"),
      art: art(<Icon name="pausecircle" size={64} />, false),
      body: <p className="app-next__line"><Icon name="info" size={20} />{t("app.home.suspended.reason")}</p>,
      btn: { label: t("app.home.talk"), icon: "headset", onClick: () => go("help") },
    };
  }
  if (s.application === "rejected") {
    return {
      kind: "rejected", eyebrow: false, title: t("app.home.rejected.title"),
      art: <span className="app-days" role="img" aria-label={`30 ${t("app.home.days")}`}><b>30</b><small>{t("app.home.days")}</small></span>,
      body: (
        <>
          <p className="app-next__line"><Icon name="info" size={20} />{t("app.home.rejected.reason")}</p>
          <p className="app-next__line"><Icon name="calendar" size={20} />{t("app.home.rejected.again", { date: t("app.home.rejected.date") })}</p>
        </>
      ),
      btn: { label: t("app.home.talk"), icon: "headset", onClick: () => go("help") },
    };
  }
  if (s.application === "changes_requested" && s.fixSections.length) {
    const marked = s.fixSections.map((x) => ({ screen: x, sec: sectionOf(x) })).filter((x) => x.sec);
    const first = marked[0];
    return {
      kind: "fix", eyebrow: true, title: t("app.home.fix.title"),
      art: art(<StepPic step={firstStepOf(first.sec!.id)?.screen ?? first.screen} />),
      body: (
        <ul className="app-fixchips">
          {marked.map((m) => (
            <li key={m.screen}><span className="app-fixchips__icon"><Icon name={m.sec!.icon as IconName} size={22} /></span>{pick(m.sec!.name)}</li>
          ))}
        </ul>
      ),
      btn: { label: t("app.home.fix.btn", { section: pick(first.sec!.name) }), icon: "edit",
        onClick: () => editStep(firstStepOf(first.sec!.id)?.screen ?? first.screen) },
    };
  }
  if (s.application === "in_review" || s.application === "submitted") {
    return {
      kind: "waiting", eyebrow: false, title: t("app.home.review.title"),
      art: <Turning size={120} />,
      body: <p className="app-next__line"><Icon name="bell" size={20} />{t("app.home.review.line")}</p>,
    };
  }
  if (s.application === "approved") {
    const slug = nextPuja(s.chosenPujas, s.pujaStates);
    if (slug) {
      return {
        kind: "recite", eyebrow: true, title: t("app.home.reciteFor", { puja: pujaName(slug) }), minutes: 2,
        art: art(<PujaArt slug={slug} size={92} />),
        btn: { label: t("app.home.record"), icon: "mic", onClick: () => openRecite(slug) },
      };
    }
    return {
      kind: "avail", eyebrow: true, title: t("app.home.avail.title"), minutes: 1,
      art: art(<Icon name="calendar" size={56} />),
      btn: { label: t("app.home.avail.btn"), iconEnd: "forward", onClick: () => go("availability") },
    };
  }
  // Draft: the next step of the guided chain.
  const step = currentStep(s.flowIndex);
  if (!step) {
    return {
      kind: "send", eyebrow: true, title: t("app.home.send"), minutes: 1,
      art: art(<StageArt stage="review" size={88} />),
      btn: { label: t("app.home.sendBtn"), iconEnd: "forward", onClick: () => go("profile-preview") },
    };
  }
  if (step.screen === "recite") {
    const slug = nextPuja(s.chosenPujas, s.pujaStates) ?? s.chosenPujas[0];
    return {
      kind: "recite", eyebrow: true, title: t("app.home.reciteFor", { puja: pujaName(slug) }), minutes: step.minutes,
      art: art(<PujaArt slug={slug} size={92} />),
      btn: { label: t("app.home.record"), icon: "mic", onClick: () => openRecite(slug) },
    };
  }
  if (step.stage === "review") {
    return {
      kind: "send", eyebrow: true, title: t("app.home.send"), minutes: 2,
      art: art(<StageArt stage="review" size={88} />),
      btn: { label: t("app.home.sendBtn"), iconEnd: "forward", onClick: () => go(step.screen) },
    };
  }
  const isNew = s.flowIndex === 0;
  return {
    kind: "step", eyebrow: true, title: pick(DO[step.screen] ?? step.title), minutes: step.minutes,
    art: art(<StepPic step={step.screen} puja={s.chosenPujas[0]} />),
    btn: { label: isNew ? t("app.home.start") : t("app.home.continue"), iconEnd: "forward", onClick: () => go(step.screen) },
  };
}

export function Home({ state }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const stations = useStations();
  const next = useNext(s, t);
  const just = state === "after-recitation" ? "lakshmi-puja" : null;
  const verified = s.application === "approved" && s.standing === "active";
  const time = next.minutes ? (next.minutes === 1 ? t("kit.oneMinute") : t("kit.minutes", { n: next.minutes })) : null;

  return (
    <div className="k-page k-page--wide app-home k-enter">
      <h1 className="app-hello">
        <span>{t("app.home.namaste", { name: pick(RAMESH.firstName) })}</span>
        {just && <span className="app-hello__live"><Icon name="check" size={18} />{t("app.home.justLive", { puja: pujaName(just) })}</span>}
      </h1>

      <Banner className={`app-next is-${next.kind}`} verified={verified} aria-label={next.title}>
        <div className="app-next__art">{next.art}</div>
        <div className="app-next__body">
          {next.eyebrow && <p className="app-next__eyebrow">{t("app.home.next")}</p>}
          <h2 className="app-next__title">{next.title}</h2>
          {next.body}
          {time && <p className="app-next__time"><Icon name="clock" size={20} />{time}</p>}
          {next.btn && (
            <Button variant="primary" block className="app-next__btn" label={next.btn.label} icon={next.btn.icon} iconEnd={next.btn.iconEnd} onClick={next.btn.onClick} />
          )}
        </div>
      </Banner>

      <div className="app-home__side">
        <span className="app-home__mandala" style={{ "--app-mandala": MANDALA_OUTER_MASK } as CSSProperties} aria-hidden="true" />
        <section className="app-home__journey" aria-label={t("app.home.journey")}>
          <h2 className="k-h2 app-home__h app-wideonly">{t("app.home.journey")}</h2>
          <StationStrip stations={stations} />
        </section>

        <section className="app-home__pujas" aria-label={t("app.home.pujas")}>
          <h2 className="k-h2 app-home__h">{t("app.home.pujas")}</h2>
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
            // the one action is the next-step card: here only an empty ring and one quiet line
            <div className="app-rings is-empty">
              <span className="app-rings__one" aria-hidden="true"><Icon name="plus" size={28} /></span>
              <span className="app-rings__text"><span className="k-muted">{t("app.home.noPujas")}</span></span>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
