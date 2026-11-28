// Inner pages (the shell adds Back + title): how families see you, refer a pandit, updates, help, my account.
import { useEffect, useRef, useState } from "react";
import type { ScreenProps } from "../../mock/registry";
import { Banner, Button, Empty, Icon, Sheet, StatusBadge, Switch, Timeline, TimelineNode, Rows, Row, type IconName, type NodeState } from "../../kit";
import { PujaArt, StageArt } from "../../art";
import { useT, pick } from "../../i18n";
import { useMock, setState, usePlatform, type MockState } from "../../mock/store";
import { showMockToast } from "../../mock/mocktoast";
import { ShareSheet } from "../../mock/system";
import { go } from "../../mock/router";
import { editStep, useStations } from "../shared/flow";
import { RAMESH } from "../../data/pandits";
import { LANGUAGES } from "../../data/languages";
import { ArtRing, LanguageRow, LinkRow, firstStepOf, priceOf, pujaName, rupees, sectionOf } from "./shared";
import { SamplePortrait } from "../about/pictures";
import "./app.css";

// ---------------------------------------------------------------- Share (public-preview and refer)
// One string pair per mode (P-27). Website from 760px (a computer): "Copy link" -> "Link copied" (the
// clipboard). Website narrow (a phone browser): "Share link" -> "Link shared" (the browser's share).
// Android and iOS: "Share link" opens the system share sheet ("share-sheet"); choosing a target (WhatsApp,
// Messages, Mail or Gmail, Copy) = "shared"; closing it without a choice (system Back, Escape, the close
// control, a tap on the scrim) shares nothing and returns to the state it was opened from.
// Each button keeps one size for both of its labels.
function ShareButton({ url, state, setScreen }: { url: string; state: string; setScreen: (s: string) => void }) {
  const t = useT();
  const { app } = usePlatform();
  const shared = state === "shared";
  // the state the sheet was opened from (a sheet opened straight from the mock bar: "default")
  const before = useRef<"default" | "shared">("default");
  const share = [t("app.share.share"), t("app.share.shared")];
  const copy = [t("app.share.copy"), t("app.share.copied")];
  const button = (pair: string[], icon: "share" | "link", onClick: () => void) => (
    <Button variant="primary" block icon={shared ? "check" : icon} label={shared ? pair[1] : pair[0]} labels={pair} onClick={onClick} />
  );
  if (app) {
    return (
      <>
        {button(share, "share", () => { before.current = shared ? "shared" : "default"; setScreen("share-sheet"); })}
        {state === "share-sheet" && <ShareSheet url={url} onClose={(choice) => setScreen(choice === "close" ? before.current : "shared")} />}
      </>
    );
  }
  const toClipboard = () => {
    try { navigator.clipboard?.writeText(`https://${url}`).catch(() => undefined); } catch { /* not allowed here: carry on */ }
    setScreen("shared");
  };
  return (
    <>
      <span className="k-narrow">{button(share, "share", () => setScreen("shared"))}</span>
      <span className="k-wide">{button(copy, "link", toClipboard)}</span>
    </>
  );
}

// ---------------------------------------------------------------- How families see you
export function PublicPreview({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const live = s.chosenPujas.filter((p) => s.pujaStates[p] === "verified");
  const approved = s.application === "approved";
  const langs = RAMESH.languages.map((c) => LANGUAGES.find((l) => l.code === c)?.name ?? c);
  return (
    <div className="k-page app-public k-enter">
      <p className="app-public__note"><Icon name="eye" size={22} />{t("app.preview.note")}</p>

      <article className="k-card app-pub">
        <header className="app-pub__head">
          <span className="k-avatar app-portrait" style={{ width: 88, height: 88 }}><SamplePortrait /></span>
          <div className="app-pub__who">
            <h2 className="app-pub__name">{pick(RAMESH.name)}</h2>
            <p className="app-pub__place"><Icon name="pin" size={18} />{t("app.preview.locality")}</p>
            {approved && <StatusBadge label={t("app.profile.verified")} tone="good" icon="check" />}
          </div>
        </header>

        <dl className="app-facts">
          <div><dt><Icon name="star" size={22} /><span>{t("app.preview.exp")}</span></dt><dd>{t("app.preview.years", { n: RAMESH.years })}</dd></div>
          <div><dt><Icon name="chat" size={22} /><span>{t("app.preview.langs")}</span></dt><dd>{langs.map((l, i) => <span key={l} lang={RAMESH.languages[i]}>{i ? ", " : ""}{l}</span>)}</dd></div>
          <div><dt><Icon name="flame" size={22} /><span>{t("app.preview.tradition")}</span></dt><dd>{t("app.preview.tradValue")}</dd></div>
        </dl>

        <p className="app-pub__intro">{pick(RAMESH.intro)}</p>

        <h2 className="k-h2">{t("app.preview.pujas")}</h2>
        {live.length ? (
          <ul className="app-pub__pujas">
            {live.map((slug) => (
              <li key={slug}><PujaArt slug={slug} size={52} /><span className="k-grow">{pujaName(slug)}</span><strong>{rupees(priceOf(slug))}</strong></li>
            ))}
          </ul>
        ) : <p className="k-muted">{t("app.preview.noLive")}</p>}
      </article>

      <p className="app-public__private"><Icon name="lock" size={20} />{t("app.preview.private")}</p>
      {/* the share button is pinned at the bottom of a phone screen (as the sign-up steps' foot): it never
          rests under the system keys and is always in reach while he reads the preview */}
      <div className="app-public__foot">
        <ShareButton url={`propoojapaath.com/p/${RAMESH.slug}`} state={state} setScreen={setScreen} />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Refer a pandit
export function Refer({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const shared = state === "shared";
  return (
    <div className="k-page app-refer k-enter">
      <div className="app-hero">
        <ArtRing size={136}><Icon name="users" size={64} /></ArtRing>
        <h1 className="k-title">{t("app.refer.title")}</h1>
        <p className="k-intro">{t("app.refer.line")}</p>
      </div>
      <div className="k-card app-code">
        <span className="k-muted">{t("app.refer.code")}</span>
        <strong className="app-code__value">RAMESH108</strong>
      </div>
      <ShareButton url="propoojapaath.com/join/RAMESH108" state={state} setScreen={setScreen} />
      <div className="app-tally">
        <div className="k-card"><Icon name="share" size={24} /><b>{shared ? 4 : 3}</b><span>{t("app.refer.invited")}</span></div>
        <div className="k-card"><Icon name="users" size={24} /><b>1</b><span>{t("app.refer.joined")}</span></div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Updates
interface Upd { icon: IconName; text: string; when: string; tone?: "good" | "attention" }
function updatesFor(s: MockState, t: (k: string, v?: Record<string, string | number>) => string): Upd[] {
  const p = (slug: string) => pujaName(slug);
  const started: Upd = { icon: "user", text: t("app.upd.started"), when: t("app.when.d18") };
  switch (s.scenario) {
    case "new": return [];
    case "part-way": return [started];
    case "ready-to-submit": return [{ icon: "check", text: t("app.upd.passed", { puja: p("satyanarayan-katha") }), when: t("app.when.today"), tone: "good" }, started];
    case "under-review": return [
      { icon: "clock", text: t("app.upd.checking", { puja: p("griha-pravesh") }), when: t("app.when.today") },
      { icon: "eye", text: t("app.upd.reviewing"), when: t("app.when.yesterday") },
      { icon: "upload", text: t("app.upd.sent"), when: t("app.when.d22") }, started];
    case "changes-requested": return [
      { icon: "edit", text: t("app.upd.changes"), when: t("app.when.today"), tone: "attention" },
      { icon: "eye", text: t("app.upd.reviewing"), when: t("app.when.yesterday") },
      { icon: "upload", text: t("app.upd.sent"), when: t("app.when.d22") }, started];
    case "rejected": return [
      { icon: "info", text: t("app.upd.rejected"), when: t("app.when.today"), tone: "attention" },
      { icon: "upload", text: t("app.upd.sent"), when: t("app.when.d22") }, started];
    case "suspended": return [
      { icon: "pausecircle", text: t("app.upd.suspended"), when: t("app.when.today"), tone: "attention" },
      { icon: "check", text: t("app.upd.approved"), when: t("app.when.d20"), tone: "good" }, started];
    default: return [
      { icon: "check", text: t("app.upd.passed", { puja: p("griha-pravesh") }), when: t("app.when.today"), tone: "good" },
      { icon: "clock", text: t("app.upd.checking", { puja: p("ganesh-puja") }), when: t("app.when.yesterday") },
      { icon: "star", text: t("app.upd.approved"), when: t("app.when.d22"), tone: "good" },
      { icon: "upload", text: t("app.upd.sent"), when: t("app.when.d20") }, started];
  }
}

export function Updates({ state }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const stations = useStations();
  // Opening the page marks everything read; the items that were unread keep their "New" mark while it is open.
  // (kept in scratch so a remount does not lose them)
  const fresh = s.unread || Number(s.scratch.updatesNew ?? 0);
  useEffect(() => { if (s.unread) setState((st) => ({ unread: 0, scratch: { ...st.scratch, updatesNew: st.unread } })); }, [s.unread]);
  const items = state === "empty" ? [] : updatesFor(s, t);
  if (!items.length) {
    return (
      <div className="k-page app-updates is-empty k-enter">
        <Empty art={<ArtRing size={132}><Icon name="bell" size={60} /></ArtRing>} title={t("app.updates.empty")} note={t("app.updates.emptyLine")} />
      </div>
    );
  }
  const fix = s.fixSections.map((x) => sectionOf(x)).filter(Boolean);
  return (
    <div className="k-page k-page--wide app-updates k-enter">
      <div className="app-updates__cols">
        <section aria-labelledby="app-where-h">
          <h2 className="k-h2" id="app-where-h">{t("app.updates.where")}</h2>
          <Timeline label={t("app.updates.where")}>
            {stations.map((st, i) => {
              const attention = st.state === "attention" && st.id === "review" && s.application === "changes_requested";
              return (
                <TimelineNode key={st.id} index={i} last={i === stations.length - 1} state={st.state as NodeState} title={st.label}
                  when={st.state === "done" ? [t("app.when.d18"), t("app.when.d20"), t("app.when.d22"), t("app.when.today")][i] : undefined}
                  message={attention ? t("app.upd.msg") : undefined}
                  action={attention && fix[0] ? <Button variant="primary" icon="edit" label={t("app.updates.fix")} onClick={() => { const step = firstStepOf(fix[0]!.id); if (step) editStep(step.screen); }} /> : undefined} />
              );
            })}
          </Timeline>
        </section>
        <section aria-labelledby="app-all-h">
          <h2 className="k-h2" id="app-all-h">{t("app.updates.all")}</h2>
          <ul className="app-feed">
            {items.map((u, i) => {
              const isNew = i < fresh;
              return (
                <li key={i} className={`app-feed__item${isNew ? " is-new" : ""}${u.tone ? ` is-${u.tone}` : ""}`}>
                  <span className="k-iconcircle"><Icon name={u.icon} /></span>
                  <div className="k-grow">
                    <p className="app-feed__text">{u.text}</p>
                    <p className="app-feed__when">{u.when}{isNew && <b className="app-feed__new">{t("app.updates.new")}</b>}</p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- Help
export function Help(_: ScreenProps) {
  const t = useT();
  const videos: { stage: "recitation" | "identity" | "profile"; key: string; min: number }[] = [
    { stage: "recitation", key: "app.help.v1", min: 2 }, { stage: "identity", key: "app.help.v2", min: 2 }, { stage: "profile", key: "app.help.v3", min: 1 },
  ];
  return (
    <div className="k-page k-page--wide app-help k-enter">
      <div className="app-help__cols">
        <section>
          <div className="app-hero app-hero--row">
            <ArtRing size={96}><Icon name="headset" size={48} /></ArtRing>
            <h1 className="k-title">{t("app.help.title")}</h1>
          </div>
          <div className="k-rows">
            <LinkRow icon="chat" title={t("app.help.whatsapp")} note="+91 90000 12345" onClick={() => undefined} />
            <LinkRow icon="phone" title={t("app.help.call")} note={t("app.help.callNote")} onClick={() => undefined} />
            <LinkRow icon="mail" title={t("app.help.mail")} note="help@propoojapaath.com" onClick={() => undefined} />
          </div>
        </section>
        <section>
          <h2 className="k-h2">{t("app.help.videos")}</h2>
          <ul className="app-videos">
            {videos.map((v) => (
              <li key={v.key}>
                <button type="button" className="k-card app-video" onClick={() => undefined}>
                  <span className="app-video__thumb"><StageArt stage={v.stage} size={72} /><span className="app-video__play"><Icon name="play" size={24} /></span></span>
                  <span className="app-video__text"><strong>{t(v.key)}</strong><small>{t("app.help.min", { n: v.min })}</small></span>
                </button>
              </li>
            ))}
          </ul>
          <div className="k-rows">
            <LinkRow icon="shield" title={t("app.help.privacy")} onClick={() => undefined} />
          </div>
        </section>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- My account
export function Account({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const { platform, app } = usePlatform();
  const [notify, setNotify] = useState(true);
  const [voice, setVoice] = useState(true);
  const [howOpen, setHowOpen] = useState(false);
  const appleLinked = s.scratch.appleLinked;
  const appleEmail = typeof appleLinked === "string" && appleLinked.includes("@") ? appleLinked : "ramesh.sharma@icloud.com";
  const paused = state === "paused" || s.paused;
  const pause = (v: boolean) => { setState({ paused: v }); setScreen(v ? "paused" : "default"); };
  return (
    <div className="k-page app-account k-enter">
      {state === "delete-ask" ? (
        <div className="k-card app-delete" role="region" aria-labelledby="app-del-h">
          <ArtRing size={72} glow={false}><Icon name="trash" size={34} /></ArtRing>
          <h2 className="app-delete__title" id="app-del-h">{t("app.acct.deleteAsk")}</h2>
          <p className="k-muted">{t("app.acct.deleteLine")}</p>
          <div className="app-delete__btns">
            <Button variant="primary" block label={t("app.acct.keep")} onClick={() => setScreen("default")} />
            <Button variant="secondary" block icon="trash" label={t("app.acct.deleteYes")} onClick={() => setScreen("delete-requested")} />
          </div>
        </div>
      ) : state === "delete-requested" ? (
        <Banner className="app-delete is-requested">
          <ArtRing size={72} glow={false}><Icon name="clock" size={34} /></ArtRing>
          <h2 className="k-banner__title">{t("app.acct.deleteReq")}</h2>
          <p>{t("app.acct.deleteReqLine")}</p>
          <Button variant="primary" block icon="refresh" label={t("app.acct.stop")} onClick={() => setScreen("default")} />
        </Banner>
      ) : null}
      <h2 className="k-h2">{t("app.acct.signin")}</h2>
      <Rows>
        <Row icon="phone" title={`+91 ${RAMESH.phone}`} note={t("app.acct.mobile")} end={<span className="app-ok"><Icon name="check" size={20} /></span>} />
        <Row icon="mail" title={t("app.acct.google")} note={t("app.acct.googleNote")} end={<Button variant="small" label={t("app.acct.link")} onClick={() => go("google-link")} />} />
        {platform === "ios" && (
          // iOS only (P-29): Apple, an optional linked sign-in, in the same row pattern
          <div className="k-row">
            <span className="k-iconcircle"><AppleGlyph /></span>
            <span className="k-row__text"><strong>{t("app.acct.apple")}</strong><small>{appleLinked ? appleEmail : t("app.acct.appleNote")}</small></span>
            {appleLinked
              ? <span className="app-ok"><Icon name="check" size={20} /></span>
              : <Button variant="small" label={t("app.acct.link")} onClick={() => go("google-link")} />}
          </div>
        )}
      </Rows>

      <h2 className="k-h2">{t("app.acct.settings")}</h2>
      <Rows>
        {state === "notify-blocked" ? (
          // P-28: turned off outside the app. The switch becomes a small button at the same row height.
          // The button sits at the end, where the switch was; it wraps under the note only when the words
          // would get narrower than about 140px.
          <div className="k-row app-acct-blocked">
            <span className="k-iconcircle"><Icon name="bell" /></span>
            <span className="k-row__text">
              <strong>{t("app.acct.notify")}</strong>
              <small>{t(app ? "app.acct.notifyOffPhone" : "app.acct.notifyOffBrowser")}</small>
            </span>
            <span className="app-acct-blocked__end">
              {app
                ? <Button variant="small" label={t("app.acct.openSettings")} onClick={() => showMockToast("Opens settings")} />
                : <Button variant="small" label={t("app.acct.howAllow")} onClick={() => setHowOpen(true)} />}
            </span>
          </div>
        ) : state === "notify-sms" ? (
          // website only: iPhone Safari in a tab has no web push, so the alerts come by SMS
          <Row icon="bell" title={t("app.acct.notify")} note={t("app.acct.notifySms")} />
        ) : (
          <Row icon="bell" title={t("app.acct.notify")} titleId="app-n" end={<Switch checked={notify} onChange={setNotify} labelledBy="app-n" />} />
        )}
        <Row icon="speaker" title={t("app.acct.voice")} titleId="app-v" end={<Switch checked={voice} onChange={setVoice} labelledBy="app-v" />} />
        <Row icon="pausecircle" title={t("app.avail.pause")} note={paused ? t("app.avail.pausedLine") : undefined} titleId="app-p" end={<Switch checked={paused} onChange={pause} labelledBy="app-p" />} />
        <LanguageRow />
      </Rows>

      <Rows>
        <LinkRow icon="out" title={t("kit.signOut")} to="sign-in" />
      </Rows>

      <Sheet open={howOpen && !app} onClose={() => setHowOpen(false)} title={t("app.acct.allowTitle")}>
        <ol className="app-howto is-three">
          {/* the same three pictures as the device check's website steps (site settings icon, Allow, refresh);
              step 3 says "Reload the page" on purpose: this sheet has no Try again button of its own */}
          {([["sliders", "verify.dev.stepWeb1"], ["check", "verify.dev.step2"], ["refresh", "app.acct.allowStep3"]] as const).map(([icon, key], i) => (
            <li key={key}>
              <span className="app-howto__pic"><Icon name={icon} size={26} /><b>{i + 1}</b></span>
              <span>{t(key)}</span>
            </li>
          ))}
        </ol>
      </Sheet>

      {state !== "delete-ask" && state !== "delete-requested" && (
        <div className="app-delete__link">
          <Button variant="link" label={t("app.acct.delete")} onClick={() => setScreen("delete-ask")} />
        </div>
      )}
    </div>
  );
}

/** The Apple logo for the account row (drawn in the row's ink, like the Google row's icon). */
function AppleGlyph() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M16.37 12.62c-.02-2.3 1.88-3.4 1.97-3.46-1.07-1.57-2.74-1.78-3.33-1.8-1.42-.14-2.77.84-3.49.84-.72 0-1.83-.82-3.01-.8-1.55.02-2.98.9-3.78 2.29-1.61 2.8-.41 6.94 1.16 9.21.77 1.11 1.68 2.36 2.88 2.31 1.16-.05 1.6-.75 3-.75s1.79.75 3.01.73c1.25-.02 2.04-1.13 2.8-2.25.88-1.29 1.24-2.54 1.26-2.6-.03-.01-2.42-.93-2.47-3.72zM14.08 5.85c.64-.78 1.07-1.85.95-2.93-.92.04-2.04.61-2.7 1.39-.59.69-1.11 1.79-.97 2.85 1.03.08 2.08-.52 2.72-1.31z" />
    </svg>
  );
}
