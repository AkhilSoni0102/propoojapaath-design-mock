// #kit: every kit component in its states, for the owner and the builders (foundation-owned).
import { useState, type ReactNode } from "react";
import {
  GlowLogo, LogoReveal, LotusMark, RiderBar, Turning, Button, IconButton, Input, TextArea, OtpBoxes, Chips, Switch,
  SpeakerButton, Card, Banner, StatusBadge, Timeline, TimelineNode, StationStrip, PujaRing, Tile, SectionTile, TryMarks,
  HintCard, Notice, Rows, Row, Avatar, IconCircle, Sheet, Toast, Empty, GlobeButton, LanguageList, TopBar, BottomTabs,
  StepShell, StepFooter, CameraFrame, AppleButton, RecChip, MapStandIn, Bell, Icon, ICON_NAMES,
  ConsoleTopBar, SideList, Table, PlainTable, Tabs, StatTiles, Bars, Note, HistoryList, EmptyState, DecisionCard, HelpingStrip, PageHead,
} from "../../kit";
import { PujaArt, StageArt, HintArt, DocArt, PayArt, CategoryArt } from "../../art";
import { PUJAS, PUJA_CATEGORIES } from "../../data/pujas";
import { SHLOKAS } from "../../data/shlokas";
import { PANDITS, RAMESH } from "../../data/pandits";
import { useMock, setState } from "../../mock/store";
import { useT, pick } from "../../i18n";
import type { ScreenProps } from "../../mock/registry";
import { SystemDialog, NotificationPrompt, PermissionPrompt, SmsConsentSheet, QuickTypeBar, ShareSheet, InAppBrowserBar } from "../../mock/system";
import { usePlatform } from "../../mock/store";
import "./kit-screen.css";

function Sec({ title, children, note }: { title: string; children: ReactNode; note?: string }) {
  return (
    <section className="kit-sec">
      <h2 className="k-h2--display">{title}</h2>
      {note && <p className="k-muted k-small">{note}</p>}
      <div className="kit-sec__body">{children}</div>
    </section>
  );
}
const Demo = ({ label, children, className = "" }: { label: string; children: ReactNode; className?: string }) => (
  <div className={`kit-demo ${className}`}><div className="kit-demo__stage">{children}</div><p className="kit-demo__label">{label}</p></div>
);

/** The kit screen's states that open one system stand-in each (for the owner, the builders and screenshots). */
export const KIT_STATES = ["default", "system-dialog", "system-notify", "system-mic", "system-sms", "system-quicktype", "system-share"];

/** Mock-only system stand-ins (src/mock/system.tsx) and the iOS Apple button: open each one. Only what exists
 *  on the current platform is offered: none on the website (the browser shows its own prompts), SMS consent on Android, QuickType and the Apple button on iOS, the
 *  in-app browser bar in the apps (statePlatforms in main.tsx keeps the states in step). */
function SystemSec({ state, setState: setScreen }: ScreenProps) {
  const { platform, app } = usePlatform();
  const close = () => setScreen("default");
  const open = (x: string) => () => setScreen(x);
  return (
    <Sec title="System stand-ins (mock only)" note={`Neutral, with the System tag; they follow the Platform switch (now: ${platform}). Not product UI.`}>
      {app ? (
        <div className="kit-row">
          <Button variant="secondary" label="System dialog" onClick={open("system-dialog")} />
          <Button variant="secondary" label="Notification prompt" onClick={open("system-notify")} />
          <Button variant="secondary" label="Microphone prompt" onClick={open("system-mic")} />
          {platform === "android" && <Button variant="secondary" label="SMS consent (Android)" onClick={open("system-sms")} />}
          {platform === "ios" && <Button variant="secondary" label="QuickType (iOS)" onClick={open("system-quicktype")} />}
          <Button variant="secondary" label="Share sheet" onClick={open("system-share")} />
        </div>
      ) : (
        <p className="k-muted">The website has no system stand-ins: the browser shows its own prompts. Switch Platform to Android or iOS to see them.</p>
      )}
      {app && <div className="kit-demo--frame"><InAppBrowserBar domain="digilocker.gov.in" onClose={() => undefined} /></div>}
      {platform === "ios" && <Demo label="AppleButton (iOS only): sign-in and google-link"><div className="k-stack"><AppleButton /><AppleButton kind="continue" /></div></Demo>}
      {state === "system-dialog" && app && <SystemDialog title="Delete this draft?" body="This cannot be undone." buttons={[{ label: "Cancel", onClick: close }, { label: "Delete", onClick: close }]} onBack={close} />}
      {state === "system-notify" && app && <NotificationPrompt onAllow={close} onDeny={close} />}
      {state === "system-mic" && app && <PermissionPrompt kind="mic" onAllow={close} onDeny={close} />}
      {state === "system-sms" && platform === "android" && <SmsConsentSheet onAllow={close} onDeny={close} />}
      {state === "system-quicktype" && platform === "ios" && <QuickTypeBar onPick={close} />}
      {state === "system-share" && app && <ShareSheet url={`propoojapaath.com/p/${RAMESH.slug}`} onClose={close} />}
    </Sec>
  );
}

export function KitScreen(props: ScreenProps) {
  const t = useT();
  const s = useMock();
  const [replay, setReplay] = useState(0);
  const [saved, setSaved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [otp, setOtp] = useState("4829");
  const [chips, setChips] = useState(["hi", "sa"]);
  const [on, setOn] = useState(true);
  const [radius, setRadius] = useState(10);
  const [tileSel, setTileSel] = useState<string[]>(["satyanarayan-katha", "ganesh-puja"]);
  const [sheet, setSheet] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [tab, setTab] = useState("overview");
  const name = (slug: string) => pick(PUJAS.find((p) => p.slug === slug)!.name);

  return (
    <div className="k-page k-page--wide kit">
      <header className="kit-head">
        <GlowLogo size={64} sparkles />
        <div>
          <h1 className="k-title">Kit</h1>
          <p className="k-intro">Every shared piece in its states. Language and theme follow the mock bar.</p>
        </div>
      </header>

      <Sec title="Logo, reveal, waiting">
        <div className="kit-row">
          <Demo label="GlowLogo 34"><GlowLogo size={34} /></Demo>
          <Demo label="GlowLogo 92 + sparkles"><GlowLogo size={92} sparkles /></Demo>
          <Demo label="Turning 120"><Turning size={120} /></Demo>
          <Demo label="Turning plain (in buttons)"><span className="kit-gold"><Turning size={32} plain /></span></Demo>
          <Demo label="LotusMark"><LotusMark key={replay} size={120} /></Demo>
        </div>
        <Demo label="LogoReveal (tap to skip; replay)" className="kit-demo--frame kit-demo--reveal">
          <LogoReveal key={replay} onDone={() => undefined} final={s.settled} />
        </Demo>
        <Button variant="small" icon="refresh" label="Replay the reveal" onClick={() => setReplay((x) => x + 1)} />
      </Sec>

      <Sec title="Rider bar" note="One dot per step and a small count. Plain bar (no count) on banners.">
        <div className="kit-col">
          <RiderBar step={1} total={18} label="Step 1" />
          <RiderBar step={6} total={18} label="Step 6" />
          <RiderBar step={18} total={18} label="Step 18" />
          <Banner><RiderBar value={0.45} label="Progress" onDark /></Banner>
        </div>
      </Sec>

      <Sec title="Buttons">
        <div className="kit-row">
          <Button variant="primary" label={t("kit.saveContinue")} />
          <Button variant="secondary" label={t("kit.skip")} />
          <Button variant="small" icon="edit" label={t("kit.edit")} />
          <Button variant="link" label="Change number" />
          <Button variant="danger" label="Delete my account" />
          <Button variant="primary" label={t("kit.saving")} busy />
          <Button variant="primary" label="Disabled" disabled />
        </div>
        <div className="kit-row">
          <Button variant="primary" label={saved ? t("kit.saved") : t("kit.save")} labels={[t("kit.save"), t("kit.saved")]} icon={saved ? "check" : undefined} onClick={() => setSaved(!saved)} />
          <Button variant="secondary" label={busy ? "Playing…" : "Play"} labels={["Play", "Playing…"]} icon={busy ? "pause" : "play"} onClick={() => setBusy(!busy)} />
          <span className="k-muted k-small">Tap these: the label changes, the button keeps its size.</span>
        </div>
        <Button variant="wide" art={<DocArt kind="digilocker" size={40} />} label="Photograph my ID card" />
        <Banner><div className="kit-row"><Button variant="primary" label="Continue" /><Button variant="on-dark" label="Update availability" /></div></Banner>
        <div className="kit-row">
          <IconButton icon="back" label="Back" variant="outline" />
          <IconButton icon="close" label="Close" />
          <IconButton icon="menu" label="Menu" variant="gold" />
          <Bell count={0} />
          <Bell count={3} />
          <Bell count={12} />
          <SpeakerButton />
          <SpeakerButton speaking />
          <GlobeButton value={s.lang} onChange={(c) => setState({ lang: c })} />
          <GlobeButton value={s.lang} onChange={(c) => setState({ lang: c })} showName />
        </div>
      </Sec>

      <Sec title="Fields">
        <div className="kit-grid2">
          <Input label="Mobile number" prefix="+91" inputMode="numeric" defaultValue="98765 43210" />
          <Input label="Gotra" hint="As your family says it" optional placeholder="Bharadwaj" />
          <Input label="Date of birth" defaultValue="31/02/1980" error="This date does not exist" />
          <TextArea label="A few words about you" defaultValue={pick({ en: "I have performed pujas in Varanasi homes for 18 years.", hi: "मैं 18 वर्षों से वाराणसी के घरों में पूजा कराता हूँ।" })} />
          <OtpBoxes label="Code" value={otp} onChange={setOtp} />
          <OtpBoxes label="Code (wrong)" value="482900" onChange={() => undefined} error="This code is not right. Try again." />
        </div>
        <Chips label="Languages" multi value={chips} onChange={setChips} options={[
          { value: "hi", label: "हिन्दी", lang: "hi" }, { value: "sa", label: "संस्कृतम्", lang: "sa" }, { value: "en", label: "English" },
          { value: "mr", label: "मराठी", lang: "mr" }, { value: "bn", label: "বাংলা", lang: "bn" }, { value: "ta", label: "தமிழ்", lang: "ta" },
        ]} />
        <Rows>
          <Row icon="bell" title="Notifications" note={on ? t("kit.on") : t("kit.off")} titleId="kit-sw" end={<Switch checked={on} onChange={setOn} labelledBy="kit-sw" />} />
          <Row icon="pausecircle" title="Pause new bookings" note={t("kit.off")} titleId="kit-sw2" end={<Switch checked={false} onChange={() => undefined} labelledBy="kit-sw2" />} />
          <Row icon="globe" title={t("kit.language")} note="हिन्दी" onClick={() => setSheet(true)} />
        </Rows>
      </Sec>

      <Sec title="Cards, banner, badges">
        <div className="kit-grid2">
          <Card><h3 className="k-card__title">Card</h3><p className="k-muted">1.5px line border, 16px radius.</p></Card>
          <Card tone="attention"><h3 className="k-card__title">Attention</h3><p className="k-muted">A reviewer asked for a change.</p></Card>
        </div>
        <div className="kit-grid2">
          <Banner>
            <div className="kit-banner-head"><StageArt stage="recitation" size={72} /><StatusBadge label="Not submitted" onDark onClick={() => undefined} /></div>
            <h2>{t("kit.puja.ready")}: {name("satyanarayan-katha")}</h2>
            <p className="kit-clock"><Icon name="clock" size={18} />{t("kit.minutes", { n: 2 })}</p>
            <Button variant="primary" icon="mic" label="Start" block />
          </Banner>
          <Banner verified>
            <div className="kit-banner-head"><GlowLogo size={56} sparkles /><StatusBadge label="Verified" tone="good" onDark /></div>
            <h2>2 pujas are live</h2>
            <p>Families near Varanasi can now find you.</p>
            <Button variant="on-dark" icon="calendar" label="Update availability" block />
          </Banner>
        </div>
        <div className="kit-row">
          <StatusBadge label="Not submitted" />
          <StatusBadge label="Under review" tone="waiting" />
          <StatusBadge label="Verified" tone="good" icon="check" />
          <StatusBadge label="Changes needed" tone="attention" onClick={() => undefined} />
        </div>
        <Notice title="Please check two parts">Add your gotra, and choose the areas you really travel to.</Notice>
        <Notice tone="waiting" icon="clock" title="Our team will listen">We will tell you soon.</Notice>
      </Sec>

      <Sec title="Stations, timeline, try marks, hints">
        <StationStrip stations={[
          { id: "profile", label: "Profile", icon: "user", state: "done" },
          { id: "identity", label: "Identity", icon: "shield", state: "done" },
          { id: "recitation", label: "Recitation", icon: "mic", state: "now" },
          { id: "review", label: "Review", icon: "eye", state: "todo" },
        ]} onClick={() => undefined} />
        <Banner>
          <StationStrip onDark stations={[
            { id: "profile", label: "Profile", icon: "user", state: "attention" },
            { id: "identity", label: "Identity", icon: "shield", state: "done" },
            { id: "recitation", label: "Recitation", icon: "mic", state: "done" },
            { id: "review", label: "Review", icon: "eye", state: "now" },
          ]} />
        </Banner>
        <Timeline>
          <TimelineNode index={0} state="done" title="Profile submitted" when="22 Nov" />
          <TimelineNode index={1} state="done" title="Recitation checked" when="22 Nov" />
          <TimelineNode index={2} state="attention" title="Changes needed" when="23 Nov" message="Please add your gotra." action={<Button variant="small" label="Fix this" />} />
          <TimelineNode index={3} state="todo" title="Verified" last />
        </Timeline>
        <div className="kit-row">
          <TryMarks used={0} /><TryMarks used={1} /><TryMarks used={2} /><TryMarks used={3} />
        </div>
        <div className="kit-grid3">
          <HintCard kind="quiet" /><HintCard kind="incomplete" /><HintCard kind="mismatch" />
        </div>
      </Sec>

      <Sec title="Puja rings" note="Locked (dashed + lock), ready (dotted gold), being checked (turning), verified (solid glow + tick).">
        <div className="kit-row kit-row--top">
          <PujaRing slug="rudrabhishek" state="locked" label={name("rudrabhishek")} />
          <PujaRing slug="satyanarayan-katha" state="ready" label={name("satyanarayan-katha")} onClick={() => undefined} />
          <PujaRing slug="griha-pravesh" state="checking" label={name("griha-pravesh")} />
          <PujaRing slug="lakshmi-puja" state="verified" label={name("lakshmi-puja")} />
        </div>
      </Sec>

      <Sec title="Tiles">
        <div className="k-tiles">
          {["satyanarayan-katha", "griha-pravesh", "ganesh-puja", "havan"].map((slug) => (
            <Tile key={slug} art={<PujaArt slug={slug} size={88} />} label={name(slug)} selected={tileSel.includes(slug)}
              onClick={() => setTileSel(tileSel.includes(slug) ? tileSel.filter((x) => x !== slug) : [...tileSel, slug])} />
          ))}
        </div>
        <div className="k-stiles">
          <SectionTile icon="user" label="About you" done />
          <SectionTile icon="flame" label="Tradition" done={false} attention />
          <SectionTile icon="pin" label="Areas" done={false} />
          <SectionTile icon="calendar" label="Free time" done />
          <SectionTile icon="rupee" label="Bank or UPI" done={false} />
        </div>
        <div className="kit-row">
          <Avatar name="Ramesh" size={84} />
          <Avatar name="Ramesh" size={44} />
          <IconCircle icon="shield" />
          <IconCircle icon="mic" lg />
        </div>
      </Sec>

      <Sec title="Camera and map stand-ins">
        <div className="kit-grid2">
          <Demo label="Ready (face guide)"><CameraFrame /></Demo>
          <Demo label="Countdown with the shloka name"><CameraFrame overlay={<><span className="kit-cam-name">{SHLOKAS.shantakaram.short}</span><span className="kit-cam-count">3</span></>} dim /></Demo>
          <Demo label="Recording"><CameraFrame ring="recording" chip={<RecChip seconds={12} />} /></Demo>
          <Demo label="Being checked"><CameraFrame ring="waiting" dim overlay={<Turning size={110} />} /></Demo>
          <Demo label="Verified (lotus blooms in the frame)"><CameraFrame ring="verified" dim faceGuide={false} overlay={<><LotusMark key={replay} size={110} /><strong className="kit-cam-name">Verified</strong></>} /></Demo>
          <Demo label="Selfie (portrait)"><CameraFrame portrait /></Demo>
        </div>
        <MapStandIn radiusKm={radius} onChange={setRadius} place="Lanka, Varanasi 221005" />
      </Sec>

      <Sec title="Pictures (art contract placeholders)">
        <div className="kit-art">
          {PUJAS.map((p) => <Demo key={p.slug} label={pick(p.name)}><PujaArt slug={p.slug} size={72} /></Demo>)}
        </div>
        <div className="kit-art">
          {(["profile", "identity", "recitation", "review"] as const).map((x) => <Demo key={x} label={x}><StageArt stage={x} size={72} /></Demo>)}
          {(["quiet", "incomplete", "mismatch", "mic", "camera", "light", "offline"] as const).map((x) => <Demo key={x} label={x}><HintArt kind={x} size={72} /></Demo>)}
          {(["digilocker", "aadhaar", "selfie", "certificate"] as const).map((x) => <Demo key={x} label={x}><DocArt kind={x} size={72} /></Demo>)}
          {(["bank", "upi", "later"] as const).map((x) => <Demo key={x} label={x}><PayArt kind={x} size={72} /></Demo>)}
          {PUJA_CATEGORIES.map((c) => <Demo key={c.id} label={pick(c.name)}><CategoryArt category={c.id} size={72} /></Demo>)}
        </div>
      </Sec>

      <Sec title="Line icons (1.7 stroke)">
        <div className="kit-icons">{ICON_NAMES.map((n) => <span key={n} title={n}><Icon name={n} size={26} /><small>{n}</small></span>)}</div>
      </Sec>

      <Sec title="Top bar, tabs, step shell">
        <div className="kit-demo--frame kit-shellbox">
          <TopBar lang={s.lang} onLang={(c) => setState({ lang: c })} unread={2} avatarName="Ramesh" onHome={() => undefined}
            tabs={[{ id: "home", label: t("kit.tab.home"), on: true, onClick: () => undefined }, { id: "pujas", label: t("kit.tab.pujas"), on: false, onClick: () => undefined },
              { id: "a", label: t("kit.tab.availability"), on: false, onClick: () => undefined }, { id: "p", label: t("kit.tab.profile"), on: false, onClick: () => undefined }]}
            menu={[{ label: t("kit.myProfile"), onClick: () => undefined }]} />
          <div className="kit-shellbox__body"><Empty art={<GlowLogo size={56} />} title="Page" note="Content goes here." /></div>
          <BottomTabs tabs={[
            { id: "home", label: t("kit.tab.home"), icon: "home", on: true, onClick: () => undefined },
            { id: "pujas", label: t("kit.tab.pujas"), icon: "lotus", on: false, onClick: () => undefined },
            { id: "availability", label: t("kit.tab.availability"), icon: "calendar", on: false, onClick: () => undefined },
            { id: "profile", label: t("kit.tab.profile"), icon: "user", on: false, onClick: () => undefined },
          ]} />
        </div>
        <div className="kit-demo--frame kit-shellbox">
          <TopBar title={t("kit.updates")} onBack={() => undefined} lang={s.lang} onLang={(c) => setState({ lang: c })} avatarName="Ramesh" />
        </div>
        <div className="kit-demo--frame kit-shellbox">
          <StepShell step={6} total={18} title="Pujas you perform" section="Profile" art={<CategoryArt category="puja" size={88} />}
            footer={<StepFooter onNext={() => setToast(t("kit.saved"))} onSkip={() => undefined} error="Choose at least one puja." />}>
            <p className="k-muted">The step content sits here. The footer follows the content and never covers it.</p>
          </StepShell>
        </div>
        <div className="kit-row">
          <Button variant="secondary" label="Open the language sheet" icon="globe" onClick={() => setSheet(true)} />
          <Button variant="secondary" label="Show a toast" onClick={() => setToast(t("kit.saved"))} />
        </div>
        <Sheet open={sheet} onClose={() => setSheet(false)} title={t("kit.chooseLanguage")}>
          <LanguageList value={s.lang} onChange={(c) => { setState({ lang: c }); setSheet(false); }} />
        </Sheet>
        <Toast message={toast} onDone={() => setToast(null)} />
      </Sec>

      <SystemSec {...props} />

      <Sec title="Language list">
        <LanguageList value={s.lang} onChange={(c) => setState({ lang: c })} />
      </Sec>

      <Sec title="Ops console pieces" note="Portal only (English).">
        <div className="kit-demo--frame kit-opsbox">
          <ConsoleTopBar name="Nisha Verma" sub="Super admin" menu={[{ label: "Sign out", icon: "out", onClick: () => undefined }]} />
          <HelpingStrip who="Ramesh" hoursLeft={23} onEnd={() => undefined} />
          <div className="kit-opsbox__frame">
            <SideList groups={[
              { id: "work", label: "Work", items: [
                { id: "d", label: "Dashboard", icon: "chart", on: true, onClick: () => undefined },
                { id: "p", label: "Pandits", icon: "users", onClick: () => undefined },
                { id: "l", label: "Listening", icon: "wave", count: 7, onClick: () => undefined },
                { id: "i", label: "Identity checks", icon: "idcard", count: 3, onClick: () => undefined },
              ] },
              { id: "content", label: "Content", items: [{ id: "c", label: "Pujas and shlokas", icon: "book", onClick: () => undefined }] },
            ]} />
            <div className="oc-main">
              <PageHead title="Pandits" note="13 pandits" actions={<Button variant="small" icon="search" label="Search" />} />
              <StatTiles tiles={[{ label: "To listen", value: 7, icon: "wave" }, { label: "Identity checks", value: 3, icon: "idcard" }, { label: "Live pandits", value: 4, icon: "check" }]} />
              <Tabs label="Pandit" value={tab} onChange={setTab} tabs={[{ id: "overview", label: "Overview" }, { id: "identity", label: "Identity" }, { id: "pujas", label: "Pujas", count: 2 }]} />
              <Table caption="Pandits" rowKey={(r) => r.id} rows={PANDITS.slice(0, 4)} onRow={() => undefined} columns={[
                { key: "n", label: "Name", render: (r) => r.name.en },
                { key: "c", label: "City", render: (r) => r.city },
                { key: "x", label: "Next", render: (r) => <StatusBadge label={r.next.label} tone={r.next.tone} /> },
              ]} />
              <div className="oc-cols" style={{ marginTop: 14 }}>
                <div className="oc-card">
                  <h2>By status</h2>
                  <Bars rows={[{ label: "Under review", value: 4, tone: "waiting" }, { label: "Live", value: 6, tone: "good" }, { label: "Changes needed", value: 2, tone: "attention" }, { label: "Draft", value: 3 }]} />
                  <Note>Approve needs no reason; the other decisions do.</Note>
                  <PlainTable caption="Facts" rowKey={(r) => r.k} rows={[{ k: "Application", v: "Under review" }, { k: "Identity", v: "Verified" }]} columns={[{ key: "k", label: "Fact", render: (r) => r.k }, { key: "v", label: "Value", render: (r) => r.v }]} />
                </div>
                <DecisionCard sections={[{ id: "tradition", label: "Tradition" }, { id: "service-areas", label: "Service areas" }]} />
              </div>
              <div className="oc-cols" style={{ marginTop: 14 }}>
                <div className="oc-card"><h2>History</h2><HistoryList items={[{ when: "23 Nov 10:40", who: "Arjun Mehta", what: "asked for changes", badge: "Changes", tone: "waiting", note: "Please add your gotra." }, { when: "22 Nov 18:02", who: "System", what: "recitation passed", badge: "Passed", tone: "good" }]} /></div>
                <EmptyState title="Nothing to listen to" note="New recitations appear here." />
              </div>
            </div>
          </div>
        </div>
      </Sec>
    </div>
  );
}
