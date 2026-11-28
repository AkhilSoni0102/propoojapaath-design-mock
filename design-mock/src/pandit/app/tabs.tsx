// The other three tabs: My pujas, Availability, Profile.
import { useState } from "react";
import type { ScreenProps } from "../../mock/registry";
import { Banner, Button, Icon, PujaRing, SectionTile, StatusBadge, Switch, Empty, type IconName } from "../../kit";
import { useT, pick } from "../../i18n";
import { useMock, setState } from "../../mock/store";
import { go } from "../../mock/router";
import { editStep } from "../shared/flow";
import { RAMESH } from "../../data/pandits";
import { FESTIVALS } from "../../data/festivals";
import { APPLICATION, type PujaState, type Tone } from "../../data/status";
import { ArtRing, LanguageRow, LinkRow, draftNext, firstStepOf, nextPuja, openRecite, priceOf, pujaName, reachedRecite, rupees, shownPujaState, useSectionStates } from "./shared";
import { WeekGrid, type Week } from "../offer/parts";
import "../offer/offer.css";
import { SamplePortrait } from "../about/pictures";
import "./app.css";

// ---------------------------------------------------------------- My pujas
const STATE_TONE: Record<PujaState, Tone> = { locked: "neutral", ready: "waiting", checking: "waiting", verified: "good" };
const STATE_ICON: Record<PujaState, IconName> = { locked: "lock", ready: "mic", checking: "clock", verified: "check" };

export function MyPujas(_: ScreenProps) {
  const t = useT();
  const s = useMock();
  // while signing up before the recitation, the one action is Home's next step (never a Record button)
  const reached = reachedRecite(s);
  const draft = reached ? null : draftNext(s);
  const nextBtn = draft && (
    <Button variant="primary" block iconEnd="forward" label={draft.isNew ? t("app.home.start") : t("app.home.continue")} onClick={() => go(draft.screen)} />
  );
  if (!s.chosenPujas.length) {
    return (
      <div className="k-page app-pujas is-empty k-enter">
        <h1 className="k-title">{t("app.pujas.title")}</h1>
        <div className="app-pujas__empty">
          {/* before the chain reaches "choose pujas" the words only say where they will show (the one action is Home's) */}
          {draft && draft.screen !== "choose-pujas"
            ? <Empty art={<span className="app-pujas__plus" aria-hidden="true"><Icon name="plus" size={44} /></span>} title={t("app.home.noPujas")} note={t("app.pujas.emptyLine")} />
            : <Empty art={<span className="app-pujas__plus" aria-hidden="true"><Icon name="plus" size={44} /></span>} title={t("app.pujas.emptyTitle")} note={t("app.pujas.emptyLine")} />}
          {draft && draft.screen !== "choose-pujas" ? (
            <div className="app-pujas__next">
              <p className="app-pujas__nexttitle"><span className="k-muted">{t("app.pujas.nextStep")}</span><strong>{draft.title}</strong></p>
              {nextBtn}
            </div>
          ) : (
            <Button variant="primary" block icon="plus" label={t("app.pujas.choose")} onClick={() => (draft ? go("choose-pujas") : editStep("choose-pujas"))} />
          )}
        </div>
      </div>
    );
  }
  const states = Object.fromEntries(s.chosenPujas.map((x) => [x, shownPujaState(s, x)]));
  const first = reached ? nextPuja(s.chosenPujas, states) : null;
  return (
    <div className="k-page k-page--wide app-pujas k-enter">
      <h1 className="k-title">{t("app.pujas.title")}</h1>
      {draft && (
        <div className="k-card app-pujas__next is-card">
          <p className="app-pujas__nexttitle"><span className="k-muted">{t("app.pujas.nextStep")}</span><strong>{draft.title}</strong></p>
          {nextBtn}
        </div>
      )}
      <ul className="app-pcards">
        {s.chosenPujas.map((slug) => {
          const st = states[slug];
          // once the chain has reached the recitation: one puja at a time; the next one carries the gold
          // Record button, a ready one may be recorded too, a locked one says which puja comes before it
          const isNext = slug === first;
          const waits = st === "locked" && !isNext && !!first;
          const word = st === "verified" ? t("app.pujas.live") : st === "checking" ? t("app.pujas.listening")
            : !reached ? t("app.pujas.afterProfile") : waits ? t("app.pujas.after", { puja: pujaName(first!) }) : t(`kit.puja.${st}`);
          const canRecite = reached && (isNext || st === "ready") && (st === "ready" || st === "locked") && s.application !== "rejected" && s.standing === "active";
          return (
            <li key={slug} className={`k-card app-pcard is-${st}`}>
              <PujaRing slug={slug} state={st} size={76} showState={false} />
              <div className="app-pcard__text">
                <strong className="app-pcard__name">{pujaName(slug)}</strong>
                <span className="app-pcard__price">{rupees(priceOf(slug))}</span>
                <StatusBadge label={word} tone={STATE_TONE[st]} icon={waits || !reached ? "clock" : STATE_ICON[st]} />
              </div>
              {canRecite && (
                <Button className="app-pcard__btn" variant={isNext ? "primary" : "secondary"} icon="mic" label={t("app.pujas.record")} onClick={() => openRecite(slug)} />
              )}
            </li>
          );
        })}
      </ul>
      {reached && <Button variant="wide" icon="plus" label={t("app.pujas.add")} onClick={() => editStep("choose-pujas")} />}
    </div>
  );
}

// ---------------------------------------------------------------- Availability
// Mon..Sun x morning / afternoon / evening: free mornings and evenings, afternoons at the weekend.
const START_WEEK: Week = Array.from({ length: 7 }, (_, d) => [true, d >= 5, true]);

export function Availability({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const [week, setWeek] = useState(START_WEEK);
  const [fest, setFest] = useState<Record<string, boolean>>({ "makar-sankranti": true, "maha-shivaratri": false, holi: true, "ram-navami": true });
  const paused = state === "paused" || s.paused;
  const saved = state === "saved";
  const touch = () => { if (saved) setScreen("default"); };
  const pause = (v: boolean) => { setState({ paused: v }); setScreen(v ? "paused" : "default"); };
  const upcoming = FESTIVALS.slice(0, 4);

  return (
    <div className={`k-page k-page--wide app-avail k-enter${paused ? " is-paused" : ""}`}>
      <h1 className="k-title">{t("app.avail.title")}</h1>

      {paused ? (
        <Banner className="app-pause is-on">
          <div className="app-pause__row">
            <ArtRing size={72} glow={false}><Icon name="pausecircle" size={40} /></ArtRing>
            <div><h2 className="k-banner__title">{t("app.avail.paused")}</h2><p>{t("app.avail.pausedLine")}</p></div>
          </div>
          <Button variant="primary" block icon="play" label={t("app.avail.resume")} onClick={() => pause(false)} />
        </Banner>
      ) : (
        <div className="k-card app-pause">
          <span className="k-iconcircle"><Icon name="pausecircle" /></span>
          <strong className="k-grow" id="app-pause-label">{t("app.avail.pause")}</strong>
          <Switch checked={false} onChange={pause} labelledBy="app-pause-label" />
        </div>
      )}

      <div className="app-avail__cols">
        <section className="app-avail__sec" aria-labelledby="app-week-h">
          <h2 className="k-h2" id="app-week-h">{t("app.avail.week")}</h2>
          {/* the same grid as the sign-up step (whole-column toggle, shape-coded cells) */}
          <WeekGrid week={week} lang={s.lang} onChange={(w) => { setWeek(w); touch(); }} />
        </section>

        <div className="app-avail__side">
          <section className="app-avail__sec" aria-labelledby="app-off-h">
            <h2 className="k-h2" id="app-off-h">{t("app.avail.daysOff")}</h2>
            <ul className="app-offs">
              <li><Icon name="calendar" size={22} />{t("app.avail.leave1")}</li>
              <li><Icon name="calendar" size={22} />{t("app.avail.leave2")}</li>
            </ul>
            <Button variant="small" icon="plus" label={t("app.avail.addOff")} onClick={() => editStep("days-off")} />
          </section>

          <section className="app-avail__sec" aria-labelledby="app-fest-h">
            <h2 className="k-h2" id="app-fest-h">{t("app.avail.fest")}</h2>
            <ul className="app-fests">
              {upcoming.map((f) => {
                const free = fest[f.id] ?? true;
                const [day, mon] = pick(f.dateLabel).split(" ");
                return (
                  <li key={f.id}>
                    <span className="app-date" aria-hidden="true"><b>{day}</b><small>{mon}</small></span>
                    <span className="app-fests__name">{pick(f.name)}</span>
                    <Button variant="small" className={free ? "is-pressed app-fests__btn" : "app-fests__btn"} aria-pressed={free}
                      icon={free ? "check" : "close"} label={free ? t("app.avail.free") : t("app.avail.busy")} labels={[t("app.avail.free"), t("app.avail.busy")]}
                      onClick={() => { setFest({ ...fest, [f.id]: !free }); touch(); }} />
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      <div className="app-avail__save">
        <Button variant="primary" block icon="check" label={saved ? t("kit.saved") : t("kit.save")} labels={[t("kit.save"), t("kit.saved")]}
          onClick={() => setScreen("saved")} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Profile
export function Profile({ state }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const verified = state === "verified" || (s.application === "approved" && s.standing === "active");
  const tiles = useSectionStates(state === "verified");
  const [copied, setCopied] = useState(false);
  const app = APPLICATION[verified ? "approved" : s.application];
  const link = `propoojapaath.com/p/${RAMESH.slug}`;

  return (
    <div className="k-page k-page--wide app-profile k-enter">
      <div className="app-profile__cols">
        <div className="app-profile__main">
          <Banner className="app-idcard" verified={verified}>
            <span className="k-avatar is-dark app-portrait" style={{ width: 96, height: 96 }}><SamplePortrait /></span>
            <h1 className="app-idcard__name">{pick(RAMESH.name)}</h1>
            <p className="app-idcard__city"><Icon name="pin" size={18} />{t("app.profile.city")}</p>
            <StatusBadge onDark label={verified ? t("app.profile.verified") : pick(app)} tone={verified ? "good" : app.tone} icon={verified ? "check" : undefined}
              onClick={() => go("updates")} />
          </Banner>

          <h2 className="k-h2">{t("app.profile.details")}</h2>
          <div className="k-stiles app-stiles">
            {tiles.map((x) => (
              <SectionTile key={x.id} icon={x.icon as IconName} label={x.label} done={x.done} attention={x.attention}
                onClick={() => { const step = firstStepOf(x.id); if (step) editStep(step.screen); }} />
            ))}
          </div>
        </div>

        <div className="app-profile__side">
          <button type="button" className="k-card app-seecard" onClick={() => go("public-preview")}>
            <ArtRing size={64} glow={false}><Icon name="eye" size={30} /></ArtRing>
            <strong>{t("app.profile.see")}</strong>
            <Icon name="chevron" size={22} />
          </button>

          <div className="k-card app-linkcard">
            <span className="k-iconcircle"><Icon name="link" /></span>
            <div className="k-grow">
              <strong>{t("app.profile.link")}</strong>
              <p className="app-linkcard__url">{link}</p>
            </div>
            <Button variant="small" icon={copied ? "check" : "doc"} label={copied ? t("app.profile.copied") : t("app.profile.copy")}
              labels={[t("app.profile.copy"), t("app.profile.copied")]} onClick={() => setCopied(true)} />
          </div>
          <div className="k-rows">
            <LinkRow icon="users" title={t("app.title.refer")} to="refer" />
            <LanguageRow />
            <LinkRow icon="help" title={t("app.title.help")} to="help" />
            <LinkRow icon="shield" title={t("kit.myAccount")} to="account" />
            <LinkRow icon="out" title={t("kit.signOut")} to="sign-in" />
          </div>
        </div>
      </div>
    </div>
  );
}
