// Work package (builder: work). Portal sign-in, no access, dashboard, pandits, the pandit page with the
// review card, the three daily queues (listening, identity checks, change requests), helping a
// pandit, suspend and reinstate. The portal is English only (decisions, Admin portal), so the words
// are written here in English and not registered as strings. Console screens get the frame from the shell.
import { useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import type { ScreenProps } from "../../mock/registry";
import {
  Avatar, Banner, Bars, Button, IconButton, CameraFrame, Chips, EmptyState, GlowLogo, HelpingStrip, Icon, Input,
  MapStandIn, Note, OtpBoxes, PageHead, PujaRing, StatTiles, StatusBadge, StepShell, Table,
  Tabs, TextArea, Timeline, TimelineNode, Turning, type ChipOption, type IconName,
} from "../../kit";
import { PujaArt, DocArt, PayArt, StageArt } from "../../art";
import { pujaBySlug, formatRupees } from "../../data/pujas";
import { SHLOKAS } from "../../data/shlokas";
import { PANDITS, type Pandit as PanditT } from "../../data/pandits";
import { APPLICATION, IDENTITY, STANDING, type Tone } from "../../data/status";
import { SIGNUP_FLOW } from "../../data/flow";
import { can, SIGNED_IN } from "../../data/staff";
import { pick } from "../../i18n";
import { useMock, setScratch, getState, useReducedMotion, type MockState } from "../../mock/store";
import { go } from "../../mock/router";
import { homeFor } from "../nav";
import { useCounts, markDone, type Counts } from "../counts";
import {
  CHANGES, FREE, PRICES, R, SLOTS, TODAY, WEEK, byId, shortName, type Recording, type IdCase,
} from "./data";
import {
  liveById, usePandits, livePandits, waitingApps, reviewableApp, attemptsOf, historyOf, openRecordings, openCases, recShloka, recAt, caseAt,
  recFact, idFact, setRecFact, setIdFact, setDecidedFact, decidedFact, fmtWhen, fmtDay, parseWhen, waited, type Attempt,
} from "../facts";
import { CaseHead, DecideBar, Fact, History, Masked, PhoneFrame, QueueHead, ReasonPicker, ScoreGrid, ShlokaBlocks, StepHead, VideoStandIn, logView } from "./parts";
import * as AboutS from "../../pandit/about/screens";
import * as OfferS from "../../pandit/offer/screens";
import { screens as aboutScreens } from "../../pandit/about/index";
import { screens as offerScreens } from "../../pandit/offer/index";
import { setFlowHost } from "../../pandit/shared/flow";
import { DELETIONS } from "../manage/data";
import "./work.css";

const first = (full: string) => full.split(" ")[0];
const RAMESH_ID = R.id;
const pujaName = (slug: string) => pujaBySlug(slug)?.name.en ?? slug;
const app = (p: PanditT) => ({ label: APPLICATION[p.application].en, tone: APPLICATION[p.application].tone });
const ident = (p: PanditT) => ({ label: IDENTITY[p.identity].en, tone: IDENTITY[p.identity].tone, icon: "shield" as IconName });
const standing = (p: PanditT) => ({ label: STANDING[p.standing].en, tone: STANDING[p.standing].tone });
const passed = (p: PanditT) => Object.values(p.pujas).filter((x) => x === "verified").length;

// ======================================================================= sign-in

export function SignIn({ state, setState }: ScreenProps) {
  return <SignInBody key={state} state={state} setState={setState} />;
}

function SignInBody({ state, setState }: ScreenProps) {
  const s = useMock();
  const me = SIGNED_IN[s.role];
  const onCode = state !== "password";
  const [email, setEmail] = useState(me.email);
  const [pw, setPw] = useState("sample-pass");
  const [code, setCode] = useState(state === "error" ? "482913" : "");
  const [err, setErr] = useState(state === "error" ? "That code did not match. Type the newest one." : "");
  const [forgot, setForgot] = useState(false);
  const verify = () => {
    if (code.length < 6) { setErr("Type all 6 digits."); return; }
    go(homeFor(s.role));
  };
  return (
    <div className="oc-gate work-gate">
      <GlowLogo size={96} sparkles />
      <p className="work-gate__brand">ProPoojaPaath <span className="oc-pill"><span className="oc-pill__long">Ops console</span><span className="oc-pill__short">Ops</span></span></p>
      <ol className="work-gate__steps" aria-label="Sign-in steps">
        <li className={onCode ? "is-done" : "is-now"}><span><Icon name={onCode ? "check" : "key"} size={20} /></span>Password</li>
        <li className={onCode ? "is-now" : ""}><span><Icon name="shield" size={20} /></span>Code</li>
      </ol>
      <form className="oc-gateform work-gate__form" onSubmit={(e) => e.preventDefault()} noValidate>
        {!onCode ? (
          <>
            <h1 className="work-gate__title">Sign in</h1>
            <Input label="Work email" type="email" icon="mail" value={email} autoComplete="username" onChange={(e) => setEmail(e.target.value)} />
            <Input label="Password" type="password" icon="key" value={pw} autoComplete="current-password" onChange={(e) => setPw(e.target.value)} />
            <Button variant="primary" block label="Continue" iconEnd="forward" onClick={() => setState("code")} />
            {forgot ? <Note icon="users">Ask a super admin to send a new invite.</Note>
              : <Button variant="link" label="Forgot password?" onClick={() => setForgot(true)} />}
          </>
        ) : (
          <>
            <h1 className="work-gate__title">Authenticator code</h1>
            <OtpBoxes label="6 digits from your authenticator app" value={code} onChange={(v) => { setCode(v); setErr(""); }} error={err} />
            <Button variant="primary" block label="Verify and sign in" icon="shield" onClick={verify} />
            <Button variant="link" label="Back to password" onClick={() => setState("password")} />
          </>
        )}
      </form>
      <p className="work-gate__foot"><Icon name="mail" size={20} />By invite only</p>
    </div>
  );
}

export function NoAccess() {
  const s = useMock();
  return (
    <div className="oc-gate work-gate">
      <GlowLogo size={96} />
      <p className="work-gate__brand">ProPoojaPaath <span className="oc-pill"><span className="oc-pill__long">Ops console</span><span className="oc-pill__short">Ops</span></span></p>
      <span className="k-iconcircle k-iconcircle--lg"><Icon name="lock" size={30} /></span>
      <h1>No access yet</h1>
      <p>A super admin needs to give you a role.</p>
      <p className="work-gate__who"><Icon name="mail" size={20} />{SIGNED_IN[s.role].email}</p>
      <Button variant="secondary" label="Sign out" icon="out" onClick={() => go("signin")} />
    </div>
  );
}

// ======================================================================= dashboard

/** The queues on the dashboard. Every value and note is worked out from the live facts. */
type Queue = { id?: keyof Counts; cap: Parameters<typeof can>[1]; label: string; note: (s: MockState) => string; icon: IconName; phone?: boolean; to: () => void };
const oldest = (t: number | undefined) => (t === undefined ? "Nothing waiting" : `Oldest: ${waited(t)}`);
const QUEUES: Queue[] = [
  { id: "listening", cap: "recitations", label: "Recitations to hear", icon: "wave", phone: true, to: () => go("listening"),
    note: (s) => { const a = openRecordings(s, false).length, b = openRecordings(s, true).length; return `${a} new, ${b} ${b === 1 ? "audit" : "audits"}`; } },
  { id: "identity-checks", cap: "identity_review", label: "Identity checks", icon: "idcard", phone: true, to: () => go("identity-checks"),
    note: (s) => { const c = openCases(s)[0]; return oldest(c ? caseAt(c) : undefined); } },
  { id: "change-requests", cap: "review", label: "Change requests", icon: "edit", phone: true, to: () => go("change-requests"),
    note: (s) => { const done = (s.scratch["work.chDone"] as string[] | undefined) ?? []; const c = CHANGES.filter((x) => !done.includes(x.id)); return c.length ? `Oldest: ${c[c.length - 1].asked.split(",")[0].toLowerCase()}` : "Nothing waiting"; } },
  { id: "expert", cap: "expert", label: "Expert approvals", icon: "star", phone: true, to: () => go("expert"), note: () => "Texts and readings" },
  { id: "applications", cap: "review", label: "Applications to review", icon: "eye", to: () => go("pandits", "needs-review"), note: () => "Waiting for a decision" },
  { cap: "assist", label: "Helping now", icon: "headset", to: () => go("helping", "helping"), note: () => "Ramesh: 23 hours left" },
  { cap: "assist", label: "Stuck in sign-up", icon: "users", to: () => go("pandits"), note: () => "May want your help" },
];
const STATIC: Record<string, number> = { "Helping now": 1, "Stuck in sign-up": 3 };
const SCHEDULED = DELETIONS.filter((d) => d.status === "scheduled").length;

/** Under 760px the portal shows only the daily queues; a matching media query, read once per change. */
function useNarrow(max = 759) {
  const q = `(max-width: ${max}px)`;
  const [narrow, setNarrow] = useState(() => { try { return window.matchMedia(q).matches; } catch { return false; } });
  useEffect(() => {
    let m: MediaQueryList | undefined;
    try { m = window.matchMedia(q); } catch { return; }
    const on = () => setNarrow(!!m?.matches);
    m.addEventListener("change", on);
    return () => m?.removeEventListener("change", on);
  }, [q]);
  return narrow;
}

/** The one thing a reviewer (or super admin) should do first, from the live queues. */
function reviewerNext(s: MockState, live: Counts): { icon: IconName; title: string; line: string; action: string; to: () => void } {
  const hear = openRecordings(s, false), audit = openRecordings(s, true);
  if (hear.length) return { icon: "wave", title: `Hear ${hear.length} ${hear.length === 1 ? "recitation" : "recitations"}`, line: `${audit.length ? `Then ${audit.length} ${audit.length === 1 ? "audit" : "audits"}. ` : ""}The oldest has waited ${waited(recAt(hear[0]))}.`, action: "Start listening", to: () => go("listening") };
  const cases = openCases(s);
  if (cases.length) return { icon: "idcard", title: `Check ${cases.length} ${cases.length === 1 ? "identity" : "identities"}`, line: `The oldest has waited ${waited(caseAt(cases[0]))}.`, action: "Open identity checks", to: () => go("identity-checks") };
  if (live.applications) return { icon: "eye", title: `Review ${live.applications} ${live.applications === 1 ? "application" : "applications"}`, line: "Identity and recitations are done for the first ones.", action: "Open applications", to: () => go("pandits", "needs-review") };
  if (audit.length) return { icon: "wave", title: `Audit ${audit.length} auto-passes`, line: "New recordings are all heard.", action: "Open the audit", to: () => go("listening", "audit") };
  return { icon: "check", title: "All queues are clear", line: "New work comes here.", action: "See the pandits", to: () => go("pandits") };
}

export function Dashboard() {
  const s = useMock();
  const live = useCounts();
  const me = SIGNED_IN[s.role];
  const narrow = useNarrow();
  const helper = s.role === "support";
  const next = helper
    ? { icon: "headset" as IconName, title: "Ramesh allowed your help", line: "23 hours left", action: "Open his steps", to: () => go("helping", "helping") }
    : reviewerNext(s, live);
  const mine = QUEUES.filter((q) => can(s.role, q.cap) && (q.cap !== "expert" || s.role === "expert"));
  // A phone shows only the daily queues, as full-width cards (the rest needs a computer).
  const tiles = mine.filter((q) => !narrow || q.phone).map((q) => ({ label: q.label, value: q.id ? live[q.id] : STATIC[q.label] ?? 0, note: q.note(s), icon: q.icon, onClick: q.to }));
  const pandits = livePandits(s);
  const counts = (["draft", "submitted", "in_review", "changes_requested", "approved", "rejected"] as const)
    .map((a) => ({ label: APPLICATION[a].en, value: pandits.filter((p) => p.application === a).length, tone: APPLICATION[a].tone }));
  return (
    <div className={`work-dash${narrow ? " is-phone" : ""}`}>
      <PageHead title={`Namaste, ${first(me.name)}`} note={TODAY} />
      <Banner className="work-next">
        <span className="work-next__icon"><Icon name={next.icon} size={34} /></span>
        <div className="work-next__text">
          <p className="work-next__kicker">Next for you</p>
          <h2>{next.title}</h2>
          <p>{next.line}</p>
        </div>
        {(!narrow || !helper) && <Button variant="primary" label={next.action} iconEnd="forward" onClick={next.to} />}
      </Banner>
      {tiles.length > 0 && <h2 className="work-h2">Your queues</h2>}
      {tiles.length > 0 && <StatTiles tiles={tiles} />}
      {narrow && <Note icon="phone">Pandit pages, helping and settings open on a computer.</Note>}
      {!narrow && can(s.role, "deletions") && (
        // information, not a queue: deletions run by themselves
        <button type="button" className="work-info" onClick={() => go("deletions")}>
          <span className="k-iconcircle"><Icon name="trash" size={20} /></span>
          <span className="k-grow"><strong>{SCHEDULED} {SCHEDULED === 1 ? "account" : "accounts"} will be deleted by themselves</strong><small>48 hours after each request. Nothing for you to do.</small></span>
          <Icon name="chevron" size={22} />
        </button>
      )}
      {!narrow && can(s.role, "review") && (
        <section className="oc-card">
          <h2>Applications</h2>
          <Bars rows={counts} onRow={() => go("pandits")} />
        </section>
      )}
    </div>
  );
}

// ======================================================================= pandits

const FILTERS: { id: string; label: string; match: (p: PanditT) => boolean }[] = [
  { id: "all", label: "All", match: () => true },
  // one rule everywhere (menu count, dashboard tile, this filter): applications waiting for a decision
  { id: "review", label: "Applications", match: (p) => reviewableApp(p.application) },
  { id: "identity", label: "Identity check", match: (p) => p.next.label === "Needs identity check" },
  { id: "recitation", label: "Recitation", match: (p) => /Recitation|listener/.test(p.next.label) },
  { id: "pandit", label: "With the pandit", match: (p) => /^Waiting for|Helped|Asked for a change/.test(p.next.label) },
  { id: "live", label: "Live", match: (p) => p.next.tone === "good" },
  { id: "suspended", label: "Suspended", match: (p) => p.standing === "suspended" },
];

function PujaDots({ p }: { p: PanditT }) {
  const states = Object.values(p.pujas);
  const n = passed(p);
  const word = p.application === "approved" && p.standing === "active" ? "live" : "passed";
  return (
    <span className="work-dots">
      <span aria-hidden="true">{states.map((x, i) => <i key={i} className={x === "verified" ? "is-on" : x === "checking" ? "is-half" : ""} />)}</span>
      {n} of {states.length} {word}
    </span>
  );
}

export function Pandits({ state }: ScreenProps) {
  return <PanditsBody key={state} state={state} />;
}

function PanditsBody({ state }: { state: string }) {
  const [q, setQ] = useState(state === "empty" ? "Tiwari" : "");
  const [f, setF] = useState(state === "filtered" ? "identity" : state === "needs-review" ? "review" : "all");
  const pandits = usePandits();
  const filter = FILTERS.find((x) => x.id === f) ?? FILTERS[0];
  const needle = q.trim().toLowerCase();
  const rows = pandits.filter(filter.match).filter((p) => !needle || `${p.name.en} ${p.city} ${p.phone}`.toLowerCase().includes(needle));
  const options: ChipOption[] = FILTERS.map((x) => ({ value: x.id, label: `${x.label} ${pandits.filter(x.match).length}` }));
  return (
    <div className="work-list">
      <PageHead title="Pandits" note={`${PANDITS.length} in all`} />
      <div className="work-find">
        <Input label="Find a pandit" icon="search" placeholder="Name, city or mobile" value={q} onChange={(e) => setQ(e.target.value)} />
        <Chips label="Show" options={options} value={[f]} onChange={(v) => setF(v[0] ?? "all")} />
      </div>
      {rows.length === 0 ? (
        <EmptyState icon="search" title="No pandit found" note={`Nothing matches "${q}".`}
          action={<Button variant="primary" label="Clear search" onClick={() => { setQ(""); setF("all"); }} />} />
      ) : (
        <Table caption="Pandits" rows={rows} rowKey={(p) => p.id} onRow={(p) => openPandit(p.id)} columns={[
          { key: "who", label: "Pandit", render: (p) => (
            <button type="button" className="work-namebtn" onClick={(e) => { e.stopPropagation(); openPandit(p.id); }}>
              <Avatar name={p.name.en} size={40} />
              <span><strong>{p.name.en}</strong><small>{p.city}</small></span>
            </button>
          ) },
          { key: "next", label: "Needed next", render: (p) => <StatusBadge label={p.next.label} tone={p.next.tone} /> },
          { key: "pujas", label: "Pujas", render: (p) => <PujaDots p={p} /> },
          { key: "since", label: "Since", render: (p) => <span className="work-nowrap">{p.submitted ?? p.joined}</span> },
        ]} />
      )}
    </div>
  );
}

// ======================================================================= the pandit page

const TABS = [
  { id: "overview", label: "Overview" },
  { id: "identity", label: "Identity" },
  { id: "pujas", label: "Pujas" },
  { id: "recitations", label: "Recitations" },
  { id: "areas", label: "Areas and times" },
  { id: "history", label: "History" },
];
const DECISION_STATES = ["ask-changes", "decided", "reject"];

/** Open one pandit's page (the list, the dashboard and the queues all come through here). */
export function openPandit(id: string) { setScratch("admin.pandit", id); go("pandit"); }
/** The pandit the page shows: the one chosen in the list, Ramesh by default. */
function usePandit(): PanditT {
  const s = useMock();
  return liveById(s, (s.scratch["admin.pandit"] as string | undefined) ?? R.id);
}
/** Conflict rule: whoever helped a pandit sign up never decides on him. */
function helpedByMe(p: PanditT, state?: string): boolean {
  const s = getState();
  const who = s.scratch[`admin.helped.${p.id}`] as string | undefined;
  return state === "helped-by-me" || (!!who && who === SIGNED_IN[s.role].name);
}
/** Waiting for a decision (on his live facts; a decision made in this visit moves him out). */
const reviewable = (p: PanditT) => reviewableApp(byId(p.id).application);

/** Decisions made in this visit (per pandit), shared with the counts, the list and the audit log. */
export function getDecisions(): Record<string, Exclude<Done, "">> {
  return (getState().scratch["work.decisions"] as Record<string, Exclude<Done, "">> | undefined) ?? {};
}
export function useDecisions(): Record<string, Exclude<Done, "">> {
  const s = useMock();
  return (s.scratch["work.decisions"] as Record<string, Exclude<Done, "">> | undefined) ?? {};
}
function recordDecision(id: string, d: Done, detail?: { fix?: string[]; message?: string; reason?: string }) {
  const all = { ...getDecisions() };
  if (d) all[id] = d; else delete all[id];
  setScratch("work.decisions", all);
  setDecidedFact(id, d ? detail ?? {} : undefined);
}
/** The applications still waiting for a decision (the dashboard tile, the menu count and the filter use this). */
export function waitingApplications(): PanditT[] {
  return waitingApps(getState());
}
/** "Next application": the next pandit waiting for a decision, else the list filtered to Needs review. */
function nextApplication(fromId: string) {
  const rest = waitingApplications().filter((p) => p.id !== fromId);
  if (rest.length) openPandit(rest[0].id);
  else go("pandits", "needs-review");
}

export function Pandit({ state, setState }: ScreenProps) {
  const s = useMock();
  const P = usePandit();
  const isTab = TABS.some((t) => t.id === state);
  const [tab, setTab] = useState(isTab ? state : "overview");
  const decisions = useDecisions();
  const [done, setDoneLocal] = useState<Done>(state === "decided" ? "approve" : decisions[P.id] ?? "");
  const setDone = (d: Done, detail?: Detail) => { setDoneLocal(d); recordDecision(P.id, d, detail); };
  const internal = useRef(false);
  useEffect(() => {
    if (TABS.some((t) => t.id === state)) setTab(state);
    if (internal.current) { internal.current = false; return; }
    // the "decided" state (mock bar) is a real decision, so the list, counts and history agree with it
    if (state === "decided" && !getDecisions()[P.id]) recordDecision(P.id, "approve", {});
    setDoneLocal(state === "decided" ? (getDecisions()[P.id] ?? "approve") : getDecisions()[P.id] ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);
  // another pandit opened on the same screen: his own decision (if any) and his first tab
  const shown = useRef(P.id);
  useEffect(() => {
    if (shown.current === P.id) return;
    shown.current = P.id;
    setDoneLocal(getDecisions()[P.id] ?? "");
    setTab("overview");
  }, [P.id]);
  const openTab = (id: string) => { setTab(id); if (!DECISION_STATES.includes(state)) { internal.current = true; setState(id); } };
  const appBadge = done === "approve" ? { label: APPLICATION.approved.en, tone: APPLICATION.approved.tone }
    : done === "changes" ? { label: APPLICATION.changes_requested.en, tone: APPLICATION.changes_requested.tone }
      : done === "reject" ? { label: APPLICATION.rejected.en, tone: APPLICATION.rejected.tone } : app(P);
  const actions = (
    <div className="oc-row">
      {can(s.role, "assist") && P.application === "draft" && <Button variant="small" icon="headset" label="Help him" onClick={() => go("helping")} />}
      {can(s.role, "suspend") && P.standing !== "suspended" && <Button variant="small" className="work-danger" icon="pausecircle" label="Suspend" onClick={() => openStanding(P.id, false)} />}
      {can(s.role, "suspend") && P.standing === "suspended" && <Button variant="small" icon="refresh" label="Reinstate" onClick={() => openStanding(P.id, true)} />}
    </div>
  );
  const panel = tab === "identity" ? <IdentityTab p={P} /> : tab === "pujas" ? <PujasTab p={P} /> : tab === "recitations" ? <RecitationsTab p={P} />
    : tab === "areas" ? <AreasTab p={P} /> : tab === "history" ? <HistoryTab p={P} /> : <OverviewTab p={P} onTab={openTab} />;
  return (
    <div className="work-pandit">
      <PageHead back={{ label: "Pandits", onClick: () => go("pandits") }} title={P.name.en} actions={actions} />
      <div className="work-split">
        <div className="work-split__main">
          <div className="work-pandit__who">
            <CaseHead p={P} size={64} hideName line={`${P.city} · ${P.years} years · joined ${P.joined}`} badges={[appBadge, ident(P), standing(P)]} />
          </div>
          <Tabs label="Pandit page" tabs={TABS} value={tab} onChange={openTab} />
          <div role="tabpanel" aria-label={TABS.find((t) => t.id === tab)?.label} className="work-panel">{panel}</div>
        </div>
        <aside className="work-split__side">
          {reviewable(P) || done
            ? <ReviewCard key={`${P.id}-${DECISION_STATES.includes(state) ? state : "base"}`} p={P} initial={state} onTab={openTab} done={done} setDone={setDone} locked={helpedByMe(P, state)} />
            : <StandingCard p={P} />}
        </aside>
      </div>
    </div>
  );
}

const FIX: ChipOption[] = [
  { value: "name-photo", label: "Name and photo", icon: "camera" },
  { value: "experience", label: "Experience", icon: "star" },
  { value: "tradition", label: "Tradition", icon: "flame" },
  { value: "education", label: "Education", icon: "book" },
  { value: "intro", label: "Intro", icon: "chat" },
  { value: "choose-pujas", label: "Pujas", icon: "diya" },
  { value: "puja-details", label: "Dakshina", icon: "rupee" },
  { value: "service-areas", label: "Areas", icon: "pin" },
  { value: "weekly", label: "Times", icon: "calendar" },
  { value: "home-address", label: "Home address", icon: "home" },
];
const REJECT: ChipOption[] = [
  { value: "identity", label: "Identity not matched", icon: "idcard" },
  { value: "practice", label: "Not a practising pandit", icon: "user" },
  { value: "duplicate", label: "Duplicate account", icon: "users" },
  { value: "other", label: "Other", icon: "help" },
];

type Done = "" | "approve" | "changes" | "reject";
type Detail = { fix?: string[]; message?: string; reason?: string };

/** For a pandit who is not waiting for a decision: where he stands and the one thing staff may do. */
function StandingCard({ p }: { p: PanditT }) {
  const s = useMock();
  const live = passed(p);
  const o = p.standing === "suspended"
    ? { icon: "pausecircle" as IconName, tone: "attention", word: "Suspended", line: "Families cannot book him.", btn: can(s.role, "suspend") ? { label: "Reinstate", to: () => openStanding(p.id, true) } : null }
    : p.application === "approved"
      ? { icon: "check" as IconName, tone: "good", word: "Live", line: `${live} of ${Object.keys(p.pujas).length} pujas can be booked.`, btn: null }
      : p.application === "changes_requested"
        ? { icon: "edit" as IconName, tone: "waiting", word: "Changes asked", line: "Waiting for him to fix them.", btn: can(s.role, "assist") ? { label: "Help him sign up", to: () => go("helping") } : null }
        : p.application === "rejected"
          ? { icon: "close" as IconName, tone: "attention", word: "Not approved", line: p.next.label, btn: null }
          : { icon: "user" as IconName, tone: "waiting", word: "Still signing up", line: "Nothing to decide yet.", btn: can(s.role, "assist") ? { label: "Help him sign up", to: () => go("helping") } : null };
  return (
    <section className="oc-card work-review" aria-label="Standing">
      <div className="work-outcome">
        <span className={`work-outcome__mark is-${o.tone}`}><Icon name={o.icon} size={34} /></span>
        <h2>{o.word}</h2>
        <p>{o.line}</p>
      </div>
      {o.btn && <Button variant="secondary" block label={o.btn.label} onClick={o.btn.to} />}
    </section>
  );
}

function ReviewCard({ p, initial, onTab, done, setDone, locked }: { p: PanditT; initial: string; onTab: (t: string) => void; done: Done; setDone: (d: Done, detail?: Detail) => void; locked: boolean }) {
  const s = useMock();
  const him = first(p.name.en.replace(/^Pt\.\s*/, ""));
  const me = SIGNED_IN[s.role];
  const canDecide = can(s.role, "review");
  const [mode, setMode] = useState<"" | "changes" | "reject">(initial === "ask-changes" ? "changes" : initial === "reject" ? "reject" : "");
  const [ticks, setTicks] = useState<string[]>(initial === "decided" ? ["photo", "intro"] : []);
  // the flagged check (dakshina above range) comes pre-chosen as a part to fix
  const [fix, setFix] = useState<string[]>(initial === "ask-changes" ? ["name-photo", "puja-details"] : ["puja-details"]);
  const [msg, setMsg] = useState(initial === "ask-changes" ? "Please add a clear photo in daylight, and check the Griha Pravesh dakshina." : "");
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  // the automatic checks are worked out from HIS facts (never fixed in code)
  const idOk = p.identity === "verified";
  const nPassed = passed(p);
  const nPujas = Object.keys(p.pujas).length;
  const outside = p.id === RAMESH_ID ? Object.values(PRICES).filter((x) => x.outside).length : 0;
  const auto = [
    { id: "identity", icon: "shield" as IconName, label: idOk ? "Identity verified" : "Identity not verified yet", ok: idOk, note: idOk ? undefined : IDENTITY[p.identity].en, tab: "identity" },
    { id: "recite", icon: "mic" as IconName, label: nPassed ? "A recitation passed" : "No recitation passed yet", ok: nPassed > 0, note: `${nPassed} of ${nPujas} passed`, tab: "recitations" },
    { id: "prices", icon: "rupee" as IconName, label: "Dakshina in range", ok: outside === 0, note: outside ? `${outside} above range` : undefined, tab: "pujas" },
    { id: "areas", icon: "pin" as IconName, label: "Areas and times set", ok: p.areas.length > 0, tab: "areas" },
  ];
  // the plan's go-live rule: identity verified and at least one verified shloka
  const blocked = !idOk ? "Identity must be verified first." : nPassed === 0 ? "At least one recitation must pass first." : "";
  const manual = [
    { id: "photo", icon: "camera" as IconName, label: "Photo looks right", tab: "overview" },
    { id: "intro", icon: "chat" as IconName, label: "Intro reads well", tab: "overview" },
  ];
  const ready = auto.filter((a) => a.ok).length + ticks.length;
  const ticked = manual.every((m) => ticks.includes(m.id));
  const warns = auto.filter((a) => !a.ok && a.id === "prices");
  const send = () => {
    if (mode === "changes" && (!fix.length || !msg.trim())) { setErr("Tap at least one part and write a short message."); return; }
    if (mode === "reject" && !reason) { setErr(`Pick a reason. ${him} will see it.`); return; }
    setErr("");
    if (mode === "changes") setDone("changes", { fix, message: msg.trim() });
    else setDone("reject", { reason: REJECT.find((r) => r.value === reason)?.label, message: msg.trim() });
  };
  if (done) {
    const live = Object.keys(p.pujas).filter((k) => p.pujas[k] === "verified");
    const asked = decidedFact(s, p.id);
    const nFix = asked?.fix?.length ?? fix.length;
    const o = done === "approve" ? { word: "Approved", tone: "good", icon: "check", line: live.length ? `${live.map(pujaName).join(", ")} ${live.length === 1 ? "is" : "are"} live now.` : "No puja is live yet." }
      : done === "changes" ? { word: "Changes asked", tone: "waiting", icon: "edit", line: `His Home card opens ${nFix} ${nFix === 1 ? "step" : "steps"}.` }
        : { word: "Not approved", tone: "attention", icon: "close", line: "He sees the reason. He may apply again on 24 Dec." };
    return (
      <section className="oc-card work-review" aria-label="Review">
        <div className="work-outcome">
          <span className={`work-outcome__mark is-${o.tone}`}><Icon name={o.icon as IconName} size={34} /></span>
          <h2>{o.word}</h2>
          <p className="oc-muted">{asked ? `${asked.by}, ${fmtWhen(asked.t).toLowerCase()}` : `${me.name}, just now`}</p>
          <p>{o.line}</p>
        </div>
        <Button variant="primary" block label="Next application" iconEnd="forward" onClick={() => nextApplication(p.id)} />
      </section>
    );
  }
  return (
    <section className={`oc-card work-review${mode !== "" && canDecide && !locked ? " is-form" : ""}`} aria-label="Review">
      <div className="work-review__head">
        <h2>Review</h2>
        <span className="work-review__count">{ready} of {auto.length + manual.length}</span>
      </div>
      {mode !== "" && (
        <ul className="work-check is-compact" aria-label="Checks">
          {[...auto.map((a) => ({ id: a.id, icon: a.icon, ok: a.ok, label: a.label })), ...manual.map((m) => ({ id: m.id, icon: m.icon, ok: ticks.includes(m.id), label: m.label }))].map((c) => (
            <li key={c.id} title={c.label} role="img" aria-label={`${c.label}: ${c.ok ? "done" : "not yet"}`}>
              <span className={`work-check__mark ${c.ok ? "is-ok" : "is-warn"}`}>{c.ok ? <Icon name="check" size={18} /> : "!"}</span>
              <Icon name={c.icon} size={20} />
            </li>
          ))}
        </ul>
      )}
      {mode === "" && <ul className="work-check">
        {auto.map((a) => (
          <li key={a.id}>
            <button type="button" onClick={() => onTab(a.tab)}>
              <span className={`work-check__mark ${a.ok ? "is-ok" : "is-warn"}`}>{a.ok ? <Icon name="check" size={18} /> : "!"}</span>
              <Icon name={a.icon} size={20} />
              <span className="work-check__label">{a.label}{a.note && <small>{a.note}</small>}</span>
            </button>
          </li>
        ))}
        {manual.map((m) => {
          const on = ticks.includes(m.id);
          return (
            <li key={m.id} className="work-check__pair">
              <button type="button" role="checkbox" aria-checked={on} disabled={!canDecide} onClick={() => setTicks(on ? ticks.filter((x) => x !== m.id) : [...ticks, m.id])}>
                <span className={`work-check__mark ${on ? "is-tick" : "is-empty"}`}>{on && <Icon name="check" size={18} />}</span>
                <Icon name={m.icon} size={20} />
                <span className="work-check__label">{m.label}</span>
              </button>
              {/* look first: opens the photo / intro on the Overview tab */}
              <IconButton icon="eye" variant="outline" label={m.id === "photo" ? "See his photo" : "Read his intro"} onClick={() => onTab(m.tab)} />
            </li>
          );
        })}
      </ul>}
      {canDecide && locked ? (
        <>
          <Note icon="lock">You helped {him} sign up. Another reviewer decides.</Note>
          <p className="work-hint"><Icon name="users" size={20} />Nobody decides on work they prepared.</p>
        </>
      ) : !canDecide ? (
        <>
          <Note icon="users">A reviewer decides.</Note>
          {can(s.role, "assist") && (p.application === "draft" || p.application === "changes_requested") && <Button variant="secondary" block icon="headset" label="Help him sign up" onClick={() => go("helping")} />}
        </>
      ) : mode === "changes" ? (
        <div className="work-review__form">
          <StepHead>Tap what {him} must fix</StepHead>
          <Chips multi label="Parts to fix" columns={2} options={FIX} value={fix} onChange={setFix} />
          <TextArea label={`Message to ${him}`} value={msg} rows={3} onChange={(e) => setMsg(e.target.value)} />
          <p className="work-hint"><Icon name="home" size={20} />His Home card opens these steps.</p>
          {err && <p className="oc-error" role="alert">{err}</p>}
          <Button variant="primary" block label={`Send to ${him}`} icon="forward" onClick={send} />
          <Button variant="link" label="Cancel" onClick={() => { setMode(""); setErr(""); }} />
        </div>
      ) : mode === "reject" ? (
        <div className="work-review__form">
          <ReasonPicker title="Why not approved?" reasons={REJECT} reason={reason} onReason={(r) => { setReason(r); setErr(""); }} note={msg} onNote={setMsg} noteLabel={`Note to ${him}`} error={err} />
          <p className="work-hint"><Icon name="calendar" size={20} />He may apply again on 24 Dec.</p>
          <Button variant="danger" block label="Confirm: not approved" onClick={send} />
          <Button variant="link" label="Cancel" onClick={() => { setMode(""); setErr(""); }} />
        </div>
      ) : (
        <div className="work-review__buttons">
          {warns.length > 0 && <p className="work-hint is-warn"><Icon name="alert" size={20} />{warns.map((w) => w.note ?? w.label).join(", ")}</p>}
          <Button variant="primary" block icon="check" label="Approve" disabled={!ticked || !!blocked} onClick={() => setDone("approve")} />
          {blocked ? <p className="work-hint is-warn"><Icon name="lock" size={20} />{blocked}</p>
            : !ticked && <p className="work-hint"><Icon name="info" size={20} />Tick the photo and intro first.</p>}
          <div className="work-review__more">
            <Button variant="secondary" label="Ask for changes" onClick={() => setMode("changes")} />
            <Button variant="danger" label="Not approved" onClick={() => setMode("reject")} />
          </div>
        </div>
      )}
    </section>
  );
}

const LANG_NAME: Record<string, string> = { hi: "Hindi", en: "English", ta: "Tamil", mr: "Marathi", bn: "Bengali", gu: "Gujarati", ml: "Malayalam", kn: "Kannada", te: "Telugu", bh: "Bhojpuri" };

function OverviewTab({ p, onTab }: { p: PanditT; onTab: (t: string) => void }) {
  const R = p;
  return (
    <div className="work-stack">
      {/* the reviewer ticks "Photo looks right": the photo he ticks is here, large */}
      <section className="oc-card work-photo">
        <figure className="work-photo__pic"><CameraFrame portrait faceGuide={false} label={`${p.name.en}: his profile photo`} /></figure>
        <div className="work-photo__text">
          <h2>His profile photo</h2>
          <p className="oc-muted">Families see this photo. Check it is him, clear, in daylight, in traditional dress.</p>
          <Button variant="small" icon="idcard" label="Compare with his ID photo" onClick={() => onTab("identity")} />
        </div>
      </section>
      <section className="oc-card">
        <h2>About him</h2>
        <div className="work-facts">
          <Fact icon="star" label="Experience" value={`${R.years} years`} />
          <Fact icon="chat" label="Speaks" value={R.languages.map((c) => LANG_NAME[c] ?? c).join(", ")} />
          <Fact icon="flame" label="Dharma" value={`Sanatan · ${R.sampradaya}`} />
          <Fact icon="book" label="Shakha" value={R.shakha} />
          <Fact icon="users" label="Gotra" value={R.gotra} />
          <Fact icon="home" label="Guru / gurukul" value={R.guru} />
          <Fact icon="idcard" label="Education" value={R.education} />
          <Fact icon="pin" label="Based in" value={`${R.city}, ${R.state}`} />
        </div>
      </section>
      <section className="oc-card work-intro">
        <h2>His intro</h2>
        <blockquote>{R.intro.en}</blockquote>
        <p className="work-hint"><Icon name="video" size={20} />Intro video, 0:28</p>
      </section>
      <section className="oc-card">
        <h2>His pujas</h2>
        <div className="work-rings">
          {Object.entries(R.pujas).map(([slug, st]) => <PujaRing key={slug} slug={slug} state={st} size={76} label={pujaName(slug)} onClick={() => onTab("pujas")} />)}
        </div>
      </section>
    </div>
  );
}

/** His identity card, worded from HIS facts: the path he took, where it stands, the face match, when
 *  it was checked and by whom (a manual check in this visit shows the reviewer and the time). */
function identityCard(s: MockState, p: PanditT): { art: "digilocker" | "voter"; title: string; line: string; badge?: { label: string; tone: Tone; icon?: IconName } } {
  const k = p.kyc;
  const f = idFact(s, p.id);
  const path = k?.path === "documents" ? `ID card${k.card ? ` · ${k.card.split(" ••")[0]}` : ""}` : "DigiLocker";
  const art = k?.path === "documents" ? "voter" as const : "digilocker" as const;
  const match = k?.match;
  const matchBadge = (tone: Tone) => (match !== undefined ? { label: `Face match ${match}`, tone, icon: (tone === "good" ? "check" : "alert") as IconName } : undefined);
  switch (p.identity) {
    case "verified":
      return f ? { art, title: path, line: `Verified ${fmtWhen(f.t).toLowerCase()} by ${f.by}, after a manual check`, badge: matchBadge(match !== undefined && match >= 80 ? "good" : "waiting") }
        : { art, title: path, line: k?.checkedOn ? `Verified ${fmtDay(parseWhen(k.checkedOn))}` : "Verified", badge: matchBadge("good") };
    case "manual_review":
      return { art, title: path, line: `Sent ${fmtDay(parseWhen(k?.sentOn))}. Waiting for a person to check it.`, badge: matchBadge("waiting") ?? { label: "Waiting for a person", tone: "waiting" } };
    case "doc_scan_pending":
      return { art, title: path, line: `Card photos sent ${fmtDay(parseWhen(k?.sentOn))}. Waiting for a person to check them.`, badge: { label: "Waiting for a person", tone: "waiting", icon: "clock" } };
    case "failed":
      return { art, title: path, line: f ? `Not matched ${fmtWhen(f.t).toLowerCase()} by ${f.by}${f.reason ? ` · ${f.reason}` : ""}` : `Not matched ${k?.checkedOn ? fmtDay(parseWhen(k.checkedOn)) : ""}`.trim(), badge: matchBadge("attention") ?? { label: "Not matched", tone: "attention" } };
    case "digilocker_pending": case "liveness_pending":
      return { art, title: path, line: f ? `Asked to send it again ${fmtWhen(f.t).toLowerCase()} by ${f.by}` : "Started, not finished yet.", badge: { label: IDENTITY[p.identity].en, tone: "waiting", icon: "clock" } };
    default:
      return { art, title: "Identity", line: f ? `Asked to send it again ${fmtWhen(f.t).toLowerCase()} by ${f.by}` : "He has not started this step yet.", badge: { label: "Not started", tone: "neutral" } };
  }
}

function IdentityTab({ p }: { p: PanditT }) {
  const s = useMock();
  const k = p.kyc;
  const fullName = k?.legalName ?? p.name.en.replace(/^Pt\.\s*/, "");
  const maskName = fullName.split(" ").map((w) => w[0] + "••••").join(" ");
  const full = can(s.role, "identity_full");
  const payFull = can(s.role, "payout");
  const payMasked = s.role === "reviewer";
  const sent = !!k?.path && p.identity !== "not_started";
  const card = identityCard(s, p);
  const year = k?.dob?.split(" ").pop();
  const dobNum = k?.dob ? (() => { const t = new Date(parseWhen(k.dob)); return `${String(t.getUTCDate()).padStart(2, "0")}/${String(t.getUTCMonth() + 1).padStart(2, "0")}/${t.getUTCFullYear()}`; })() : "";
  // the ID photo and the selfie are identity details too: opening them is recorded
  useEffect(() => { if (full && sent) logView("Viewed identity photos (Identity tab)", undefined, p.id); }, [p.id, full, sent]);
  return (
    <div className="work-stack">
      <section className="oc-card">
        <div className="work-cardhead">
          <DocArt kind={card.art} size={56} />
          <div className="k-grow"><h2>{card.title}</h2><p className="oc-muted">{card.line}</p></div>
          {card.badge && <StatusBadge label={card.badge.label} tone={card.badge.tone} icon={card.badge.icon} />}
        </div>
        <div className="work-idgrid">
        {full && sent && (
          <div className="work-faces">
            <figure><CameraFrame portrait faceGuide={false} dim label={k?.path === "documents" ? "Photo on his ID card" : "Photo from DigiLocker"} /><figcaption>{k?.path === "documents" ? "ID card" : "DigiLocker"}</figcaption></figure>
            <figure><CameraFrame portrait faceGuide={false} label="His selfie" /><figcaption>Selfie</figcaption></figure>
          </div>
        )}
        {sent ? (
          <div className="work-maskeds">
            <Masked key={`n-${p.id}`} label="Name" masked={maskName} full={fullName} canShow={full} what="Identity: name" pandit={p.id} />
            <Masked key={`d-${p.id}`} label="Date of birth" masked={k?.dob ? `••/••/${year}` : "Not given"} full={dobNum || "Not given"} canShow={full && !!k?.dob} what="Identity: date of birth" pandit={p.id} />
            <Masked key={`a-${p.id}`} label="Address" masked={`••• •••, ${p.city}`} full={k?.address ?? p.city} canShow={full} what="Identity: address" pandit={p.id} />
          </div>
        ) : <p className="oc-muted">Nothing to show until he sends his details.</p>}
        </div>
        {sent && (full ? <Note icon="eye">Each Show is recorded in History.</Note> : <Note icon="lock">Masked for your role.</Note>)}
      </section>
      {(payFull || payMasked) && (
        <section className="oc-card">
          <div className="work-cardhead">
            <PayArt kind="bank" size={56} />
            <div className="k-grow"><h2>Payout</h2><p className="oc-muted">{p.application === "draft" ? "Not added yet" : `Added ${fmtDay(parseWhen(p.submitted ?? p.joined) - 2 * 86_400_000)}`}</p></div>
          </div>
          {p.application !== "draft" && (
            <>
              <div className="work-maskeds">
                <Masked key={`b-${p.id}`} label="Bank account" masked={p.id === RAMESH_ID ? "SBI ••••4521" : `Bank ••••${p.id.slice(-4)}`} full={p.id === RAMESH_ID ? "SBI 3021 0045 4521 · SBIN0001234" : `Bank of Baroda 4410 0201 ${p.id.slice(-4)} · BARB0VJ${p.id.slice(-4)}`} canShow={payFull} needReason what="Payout: bank account" pandit={p.id} />
              </div>
              {payFull ? <Note icon="eye">Needs a reason. Recorded in History.</Note> : <Note icon="lock">Masked for your role.</Note>}
            </>
          )}
        </section>
      )}
    </div>
  );
}

const REC_TONE: Record<string, { label: string; tone: Tone }> = {
  verified: { label: "Passed", tone: "good" }, checking: { label: "With a listener", tone: "waiting" },
  ready: { label: "Not recited yet", tone: "neutral" }, locked: { label: "Not recited yet", tone: "neutral" },
};

function PujasTab({ p }: { p: PanditT }) {
  const s = useMock();
  const attempts = attemptsOf(s, p);
  const rows = Object.entries(p.pujas).map(([slug, st]) => ({ slug, st }));
  // a puja sent back by a listener reads "Recite again", not "Not recited yet"
  const recLabel = (slug: string, st: string) => {
    if (st === "ready" && attempts.some((a) => a.puja === slug && a.tone === "attention")) return { label: "Recite again", tone: "attention" as Tone };
    return REC_TONE[st];
  };
  return (
    <Table caption="His pujas" rows={rows} rowKey={(r) => r.slug} columns={[
      { key: "puja", label: "Puja", render: (r) => <span className="work-puja"><PujaArt slug={r.slug} size={44} /><strong>{pujaName(r.slug)}</strong></span> },
      { key: "rec", label: "Recitation", render: (r) => { const x = recLabel(r.slug, r.st); return <StatusBadge label={x.label} tone={x.tone} />; } },
      { key: "price", label: "Dakshina", render: (r) => {
        const pz = pujaBySlug(r.slug); const pr: { price: number; outside?: boolean } = (p.id === RAMESH_ID && PRICES[r.slug]) || { price: pz?.priceMin ?? 0 };
        return (
          <span className="work-price">
            <strong>{formatRupees(pr.price)}</strong>
            {pr.outside ? <StatusBadge label="Above range" tone="attention" /> : <small>{pz ? `${formatRupees(pz.priceMin)}–${formatRupees(pz.priceMax)}` : ""}</small>}
          </span>
        );
      } },
      { key: "time", label: "Time", render: (r) => <span className="work-nowrap">{Math.round((pujaBySlug(r.slug)?.durationMin ?? 60) / 60 * 10) / 10} h</span> },
    ]} />
  );
}

/** Open one recording in the Listening queue (its own tab, at that recording). */
function openRecording(r: Recording) {
  setScratch("work.listenAt", r.id);
  go("listening", r.kind === "audit" ? "audit" : "default");
}

function RecitationsTab({ p }: { p: PanditT }) {
  const s = useMock();
  const rows = attemptsOf(s, p);
  const [shown, setShown] = useState<string | null>(null);
  const pick = rows.find((a) => a.id === shown);
  const play = (a: Attempt) => { if (a.rec && a.open) openRecording(a.rec); else setShown(shown === a.id ? null : a.id); };
  if (!rows.length) return <EmptyState icon="mic" title="No recitation yet" note="His recordings come here." />;
  return (
    <div className="work-stack">
      <Table caption="His recitations" rows={rows} rowKey={(a) => a.id} columns={[
        { key: "shloka", label: "Shloka", render: (a) => <span className="work-cell2"><strong>{SHLOKAS[a.shloka]?.short}</strong><small>{pujaName(a.puja)}</small></span> },
        { key: "when", label: "When", render: (a) => <span>{fmtWhen(a.t)}</span> },
        { key: "result", label: "Result", render: (a) => <StatusBadge label={a.result} tone={a.tone} /> },
        // the score and its play button share one narrow column, so the table fits beside the review card
        { key: "score", label: "Score", render: (a) => (a.score
          ? <span className="work-scoreplay"><strong>{a.score}</strong><IconButton icon="play" variant="outline" label={a.open ? `Hear ${SHLOKAS[a.shloka]?.short ?? ""} in Listening` : `Hear ${SHLOKAS[a.shloka]?.short ?? ""}, ${fmtWhen(a.t)}`} onClick={() => play(a)} /></span>
          : <span className="oc-muted">–</span>) },
      ]} />
      {pick && <AttemptPlayer key={pick.id} a={pick} onClose={() => setShown(null)} />}
    </div>
  );
}

/** One past attempt, read-only: the recording, the text with its weak parts, and the score details. */
function AttemptPlayer({ a, onClose }: { a: Attempt; onClose: () => void }) {
  const r = a.rec;
  const pass = SHLOKAS[a.shloka]?.passMark ?? 80;
  const ref = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => { try { ref.current?.scrollIntoView({ block: "nearest", behavior: reduced ? "auto" : "smooth" }); } catch { /* ignore */ } }, [reduced]);
  return (
    <section className="oc-card work-attempt" ref={ref} aria-label={`Recording of ${SHLOKAS[a.shloka]?.short}`}>
      <div className="work-cardhead">
        <div className="k-grow"><h2>{SHLOKAS[a.shloka]?.short} · {pujaName(a.puja)}</h2><p className="oc-muted">{fmtWhen(a.t)}{a.by ? ` · heard by ${a.by}` : ""}</p></div>
        <StatusBadge label={a.result} tone={a.tone} />
        <IconButton icon="close" variant="outline" label="Close the recording" onClick={onClose} />
      </div>
      <div className="work-listen">
        <div className="work-listen__video"><VideoStandIn length={r?.length ?? "0:40"} label={`Recording of ${SHLOKAS[a.shloka]?.short}`} /></div>
        <div className="work-listen__text"><ShlokaBlocks slug={a.shloka} weak={r?.weak ?? a.weak ?? []} /></div>
        <div className="work-listen__scores"><ScoreGrid score={a.score} pass={pass} coverage={r?.coverage ?? Math.min(99, a.score + 9)} accuracy={r?.accuracy ?? a.score + 1} skip={r?.skip ?? "0 s"} control={r?.control ?? "Clear"} face={r?.face ?? "3 of 3"} /></div>
      </div>
    </section>
  );
}

function AreasTab({ p }: { p: PanditT }) {
  const R = p;
  return (
    <div className="work-stack">
      <section className="oc-card">
        <h2>Where he travels</h2>
        <div className="work-areas">
          <ul className="work-arealist">
            {R.areas.map((a) => (
              <li key={a.pin}><span className="k-iconcircle"><Icon name="pin" size={20} /></span><span><strong>{a.place}</strong><small>PIN {a.pin}</small></span><StatusBadge label={`${a.km} km`} /></li>
            ))}
          </ul>
          <MapStandIn radiusKm={R.areas[0]?.km ?? 10} place={R.areas[0]?.place ?? R.city} showChips={false} />
        </div>
      </section>
      <section className="oc-card">
        <h2>Usual free times</h2>
        <div className="work-week" role="table" aria-label="Usual free times">
          <div role="row" className="work-week__row"><span role="columnheader" />{WEEK.map((d) => <span role="columnheader" key={d}>{d}</span>)}</div>
          {SLOTS.map((slot, si) => (
            <div role="row" className="work-week__row" key={slot}>
              <span role="rowheader">{slot}</span>
              {WEEK.map((d, di) => <span role="cell" key={d} className={FREE[di][si] ? "is-free" : ""} aria-label={FREE[di][si] ? "Free" : "Busy"}>{FREE[di][si] && <Icon name="check" size={18} />}</span>)}
            </div>
          ))}
        </div>
        <div className="oc-row work-gap">
          <StatusBadge icon="calendar" label="Leave 1–5 Dec" />
          <StatusBadge icon="diya" label="Busy on Diwali" />
        </div>
      </section>
    </div>
  );
}

function HistoryTab({ p }: { p: PanditT }) {
  const items = historyOf(useMock(), byId(p.id));
  return <section className="oc-card"><h2>History</h2><History items={items} /></section>;
}

// ======================================================================= listening

const LABELS: ChipOption[] = [
  { value: "good", label: "Good", icon: "check" },
  { value: "partial", label: "Partial", icon: "minus" },
  { value: "wrong", label: "Wrong shloka", icon: "close" },
  { value: "mumbled", label: "Mumbled", icon: "wave" },
  { value: "playback", label: "Played back", icon: "speaker" },
];

export function Listening({ state, setState }: ScreenProps) {
  const s = useMock();
  const tab = state === "audit" ? "audit" : "hear";
  const nHear = openRecordings(s, false).length;
  const nAudit = openRecordings(s, true).length;
  const tabs = (
    <Tabs label="Listening queue" value={tab} onChange={(id) => setState(id === "audit" ? "audit" : "default")}
      tabs={[{ id: "hear", label: "To hear", count: state === "empty" ? 0 : nHear }, { id: "audit", label: "Auto-pass audit", count: nAudit }]} />
  );
  if (state === "empty") return <ListenEmpty audit={false} tabs={tabs} setState={setState} />;
  return <ListenBody key={state} audit={tab === "audit"} labelled={state === "labelled"} tabs={tabs} setState={setState} />;
}

function ListenEmpty({ audit, tabs, setState }: { audit: boolean; tabs: ReactNode; setState: (s: string) => void }) {
  return (
    <div className="work-queue">
      <QueueHead title="Listening" tabs={tabs} label="Recordings" />
      {audit
        ? <EmptyState icon="check" title="No auto-passes to audit" note="A sample of auto-passes comes here." action={<Button variant="secondary" label="To hear" onClick={() => setState("default")} />} />
        : <EmptyState icon="check" title="All heard" note="New recordings come here." action={<Button variant="secondary" label="Auto-pass audit" onClick={() => setState("audit")} />} />}
    </div>
  );
}

function ListenBody({ audit, labelled, tabs, setState }: { audit: boolean; labelled: boolean; tabs: ReactNode; setState: (s: string) => void }) {
  const s = useMock();
  // the recordings still waiting when the queue was opened; decided ones stay until Next is pressed
  const [list] = useState<Recording[]>(() => openRecordings(getState(), audit));
  // opened from a pandit's Recitations tab: start at that recording
  const [i, setI] = useState(() => Math.max(0, list.findIndex((r) => r.id === getState().scratch["work.listenAt"])));
  useEffect(() => { if (getState().scratch["work.listenAt"]) setScratch("work.listenAt", undefined); }, []);
  const r = list[i] as Recording | undefined;
  const fact = r ? recFact(s, r.id) : undefined;
  const [label, setLabel] = useState(labelled ? "good" : "");
  // the "labelled" state (mock bar) shows a decision that is not stored until Next
  const [preview, setPreview] = useState(labelled);
  const [confirm, setConfirm] = useState(false);
  // he must play the recording before he may label it (the labelled hook state counts as played)
  const [played, setPlayed] = useState(labelled);
  const reduced = useReducedMotion();
  const card = useRef<HTMLElement>(null);
  if (!r) return <ListenEmpty audit={audit} tabs={tabs} setState={setState} />;
  const p = liveById(s, r.pandit);
  const sh = recShloka(r);
  const last = i + 1 >= list.length;
  const decision: "" | "pass" | "fail" = fact ? fact.result : preview ? "pass" : "";
  const shownLabel = fact ? (LABELS.find((l) => l.label === fact.label)?.value ?? label) : label;
  const labelName = LABELS.find((l) => l.value === shownLabel)?.label ?? "";
  const doubtful = label === "wrong" || label === "mumbled" || label === "playback";
  const decide = (result: "pass" | "fail") => { setRecFact(r.id, { result, label: labelName }); setPreview(false); setConfirm(false); };
  const pass = () => { if (doubtful && !confirm) { setConfirm(true); return; } decide("pass"); };
  const next = () => {
    if (!fact && preview) setRecFact(r.id, { result: "pass", label: labelName });
    if (last) { setState(audit ? "default" : "empty"); return; }
    setI(i + 1); setLabel(""); setPreview(false); setConfirm(false); setPlayed(false);
    // the next recording starts at its own top (name, video, text), never at the buttons
    requestAnimationFrame(() => { try { card.current?.scrollIntoView({ block: "start", behavior: reduced ? "auto" : "smooth" }); } catch { /* ignore */ } });
  };
  const outcome = decision === "pass" ? `${audit ? "Pass stands" : "Passed"} · ${labelName}` : `${audit ? "Pass taken back" : "Not passed"} · ${labelName}`;
  const reason = r.kind === "audit" ? { label: "Auto-passed", tone: "good" as Tone } : r.kind === "asked" ? { label: "He asked for a listener", tone: "waiting" as Tone } : { label: "Below pass mark", tone: "waiting" as Tone };
  return (
    <div className="work-queue">
      <QueueHead title="Listening" tabs={tabs} step={i + 1} total={list.length} label="Recordings in this queue" />
      <article className="oc-card work-card" ref={card}>
        <CaseHead p={p} line={`${pujaName(r.puja)} · try ${r.tryNo} of 3 · waited ${waited(recAt(r)).replace(/ /g, " ")}`} badges={[reason]} />
        <div className="work-listen">
          <div className="work-listen__video"><VideoStandIn key={r.id} length={r.length} label={`Recording of ${p.name.en}`} onPlay={() => setPlayed(true)} /></div>
          <div className="work-listen__text"><ShlokaBlocks slug={sh} weak={r.weak} /></div>
          <div className="work-listen__scores"><ScoreGrid score={r.score} pass={SHLOKAS[sh]?.passMark ?? 80} coverage={r.coverage} accuracy={r.accuracy} skip={r.skip} control={r.control} face={r.face} /></div>
          <div className="work-listen__act">
        <div className="work-section">
          <StepHead n={1}>What do you hear?</StepHead>
          <Chips label="Label" options={LABELS} value={shownLabel ? [shownLabel] : []} disabled={!played && !fact} onChange={(v) => { if (!decision) { setLabel(v[0] ?? ""); setConfirm(false); } }} />
          {!played && !fact && <p className="work-hint"><Icon name="play" size={20} />Play the recording first.</p>}
        </div>
        <div className="work-section">
          <StepHead n={2}>{audit ? "Does the pass stand?" : "Your decision"}</StepHead>
          <DecideBar done={!!decision} outcome={outcome} tone={decision === "pass" ? "good" : "attention"} onNext={next} onUndo={() => { setLabel(shownLabel); setRecFact(r.id, undefined); setPreview(false); }} nextLabel={last ? "Finish" : "Next recording"}>
            {confirm && (
              <div className="work-confirm" role="alert">
                <p><Icon name="alert" size={20} />You heard "{labelName}". Pass it anyway?</p>
                <div className="work-decide__row">
                  <Button variant="primary" label="Yes, pass it" onClick={() => decide("pass")} />
                  <Button variant="link" label="No" onClick={() => setConfirm(false)} />
                </div>
              </div>
            )}
            <div className="work-decide__row">
              <Button variant="primary" icon="check" label={audit ? "Pass stands" : "Passed"} disabled={!label} onClick={pass} />
              <Button variant="danger" icon="close" label={audit ? "Should not pass" : "Not passed"} disabled={!label} onClick={() => decide("fail")} />
            </div>
            {played && !label && <p className="work-hint"><Icon name="info" size={20} />Pick a label first.</p>}
          </DecideBar>
        </div>
          </div>
        </div>
      </article>
    </div>
  );
}

// ======================================================================= identity checks

const AGAIN: ChipOption[] = [
  { value: "selfie", label: "New selfie", icon: "camera" },
  { value: "card", label: "New ID card photo", icon: "idcard" },
  { value: "digilocker", label: "DigiLocker again", icon: "shield" },
];
const NOT_MATCHED: ChipOption[] = [
  { value: "person", label: "Different person", icon: "user" },
  { value: "unreadable", label: "Card unreadable", icon: "idcard" },
  { value: "details", label: "Details differ", icon: "list" },
  { value: "other", label: "Other", icon: "help" },
];

export function IdentityChecks({ state, setState }: ScreenProps) {
  if (state === "empty") {
    return (
      <div className="work-queue">
        <PageHead title="Identity checks" />
        <EmptyState icon="check" title="No identity checks waiting" note="New cases come here." />
      </div>
    );
  }
  return <IdBody key={state} documents={state === "documents"} setState={setState} />;
}

function Portrait({ caption, dim = false }: { caption: string; dim?: boolean }) {
  return <figure className="work-portrait"><CameraFrame portrait faceGuide={false} dim={dim} label={caption} /><figcaption>{caption}</figcaption></figure>;
}
function CardPic({ caption, back = false }: { caption: string; back?: boolean }) {
  return (
    <figure className="work-portrait">
      <span className={`work-cardpic${back ? " is-back" : ""}`} role="img" aria-label={caption}><DocArt kind="voter" size={88} /></span>
      <figcaption>{caption}</figcaption>
    </figure>
  );
}

function IdBody({ documents, setState }: { documents: boolean; setState: (s: string) => void }) {
  const s = useMock();
  // the cases still waiting when the queue was opened; decided ones stay until Next is pressed
  const [list] = useState<IdCase[]>(() => openCases(getState()));
  const [i, setI] = useState(() => (documents ? Math.max(0, list.findIndex((x) => x.path === "documents")) : 0));
  const [mode, setMode] = useState<"" | "again" | "fail">("");
  const [pickd, setPickd] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const c = list[i] as IdCase | undefined;
  // the case shows his legal name, birth date, address and both photos: opening it is recorded
  useEffect(() => { if (c) logView("Viewed identity (identity check)", undefined, c.pandit); }, [c?.id]);
  if (!c) return <div className="work-queue"><PageHead title="Identity checks" /><EmptyState icon="check" title="No identity checks waiting" note="New cases come here." /></div>;
  const p = liveById(s, c.pandit);
  const fact = idFact(s, c.pandit);
  const done: "" | "ok" | "again" | "fail" = fact ? fact.result : "";
  const last = i + 1 >= list.length;
  const next = () => {
    if (last) { setState("empty"); return; }
    setI(i + 1); setMode(""); setPickd(""); setNote(""); setErr("");
  };
  const confirm = () => {
    if (!pickd) { setErr(mode === "again" ? "Pick what he should send again." : "Pick a reason."); return; }
    if (mode === "again") setIdFact(c.pandit, { result: "again", what: pickd });
    else setIdFact(c.pandit, { result: "fail", reason: NOT_MATCHED.find((x) => x.value === pickd)?.label, what: note.trim() || undefined });
  };
  const source = c.path === "digilocker" ? "DigiLocker" : "ID card";
  const outcome = done === "ok" ? "Identity verified" : done === "again" ? `Asked ${shortName(p)} to send it again` : "Not matched";
  return (
    <div className="work-queue">
      <QueueHead title="Identity checks" step={i + 1} total={list.length} label="Cases in this queue" />
      <article className="oc-card work-card">
        <CaseHead p={p} line={`${source} · waited ${waited(caseAt(c)).replace(/ /g, " ")}`} badges={[{ label: c.why, tone: "waiting" }]} />
        <div className="work-case">
        <div className="work-case__look">
        <div className={`work-compare${c.path === "documents" ? " is-three" : ""}`}>
          {c.path === "digilocker" ? (
            <>
              <Portrait caption="DigiLocker photo" dim />
              <Portrait caption="Selfie" />
            </>
          ) : (
            <>
              <CardPic caption="Card, front" />
              <CardPic caption="Card, back" back />
              <Portrait caption="Selfie" />
            </>
          )}
        </div>
        {c.match !== undefined && (
          <p className="work-match"><span className="work-match__num">{c.match}</span><span>Face match<small>needs 80</small></span></p>
        )}
        </div>
        <div className="work-case__act">
        <div className="work-idfacts" role="table" aria-label="Details">
          <div role="row" className="work-idfacts__head"><span role="columnheader" /><span role="columnheader">His profile</span><span role="columnheader">{source}</span></div>
          {c.facts.map(([label, mine, theirs, same]) => (
            <div role="row" key={label} className={`work-idfacts__row${same ? "" : " is-diff"}`}>
              <span role="rowheader"><span className={`work-check__mark ${same ? "is-ok" : "is-warn"}`}>{same ? <Icon name="check" size={16} /> : "!"}</span>{label}</span>
              <span role="cell">{mine}</span>
              <span role="cell"><strong>{theirs}</strong></span>
            </div>
          ))}
        </div>
        <Note icon="eye">Opening this case is recorded.</Note>
        <div className="work-section">
          <StepHead>Your decision</StepHead>
          <DecideBar done={!!done} outcome={outcome} tone={done === "ok" ? "good" : done === "again" ? "waiting" : "attention"} onNext={next} onUndo={() => { setIdFact(c.pandit, undefined); setMode(""); setPickd(""); }} nextLabel={last ? "Finish" : "Next case"}>
            {mode === "" ? (
              <div className="work-decide__row is-three">
                <Button variant="primary" icon="check" label="Verified" onClick={() => setIdFact(c.pandit, { result: "ok" })} />
                <Button variant="secondary" icon="refresh" label="Ask again" onClick={() => setMode("again")} />
                <Button variant="danger" icon="close" label="Not matched" onClick={() => setMode("fail")} />
              </div>
            ) : (
              <div className="work-review__form">
                {mode === "again" ? (
                  <>
                    <StepHead>What should he send again?</StepHead>
                    <Chips label="Send again" options={AGAIN} value={pickd ? [pickd] : []} onChange={(v) => { setPickd(v[0] ?? ""); setErr(""); }} />
                    {err && <p className="oc-error" role="alert">{err}</p>}
                  </>
                ) : (
                  <ReasonPicker title="Why not matched?" reasons={NOT_MATCHED} reason={pickd} onReason={(r) => { setPickd(r); setErr(""); }} note={note} onNote={setNote} noteLabel="Note for the team" error={err} />
                )}
                <div className="work-decide__row">
                  <Button variant={mode === "again" ? "primary" : "danger"} label={mode === "again" ? `Send to ${shortName(p)}` : "Confirm: not matched"} onClick={confirm} />
                  <Button variant="link" label="Cancel" onClick={() => { setMode(""); setPickd(""); setErr(""); }} />
                </div>
              </div>
            )}
          </DecideBar>
        </div>
        </div>
        </div>
      </article>
    </div>
  );
}

// ======================================================================= change requests

const DECLINE: ChipOption[] = [
  { value: "photo", label: "Photo unclear", icon: "camera" },
  { value: "id", label: "Does not match his ID", icon: "idcard" },
  { value: "owner", label: "Account not in his name", icon: "bank" },
  { value: "other", label: "Other", icon: "help" },
];

export function ChangeRequests({ state, setState }: ScreenProps) {
  if (state === "empty") {
    return (
      <div className="work-queue">
        <PageHead title="Change requests" />
        <EmptyState icon="check" title="No change requests" note="New requests come here." />
      </div>
    );
  }
  return <ChangeBody key={state} start={state === "payout" ? 1 : 0} setState={setState} />;
}

function ChangeBody({ start, setState }: { start: number; setState: (s: string) => void }) {
  const s = useMock();
  const [i, setI] = useState(start);
  const [mode, setMode] = useState<"" | "decline">("");
  const [done, setDone] = useState<"" | "ok" | "no">("");
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const c = CHANGES[i];
  const p = byId(c.pandit);
  const last = i + 1 >= CHANGES.length;
  const payout = c.fields.some((f) => f.masked);
  const next = () => {
    markDone("work.chDone", c.id);
    if (last) { setState("empty"); return; }
    setI(i + 1); setMode(""); setDone(""); setReason(""); setNote(""); setErr("");
  };
  return (
    <div className="work-queue">
      <QueueHead title="Change requests" step={i + 1} total={CHANGES.length} label="Requests in this queue" />
      <article className="oc-card work-card">
        <CaseHead p={p} line={`Live pandit · asked ${c.asked}`} badges={c.fields.map((f) => ({ label: f.label, icon: f.icon as IconName, tone: "waiting" as Tone }))} />
        <div className="work-case">
        <div className="work-case__look">
        {c.fields.map((f) => (
          <section key={f.label} className="work-change">
            <p className="work-change__label"><span className="k-iconcircle"><Icon name={f.icon as IconName} size={20} /></span>{f.label}</p>
            <div className="work-change__pair">
              <div className="work-change__side">
                <small>Now</small>
                {f.photo ? <Portrait caption={f.old} dim /> : f.masked && f.full ? <Masked masked={f.old} full={f.full[0]} canShow={can(s.role, "payout")} needReason what={`Payout: ${f.label}`} pandit={p.id} /> : <strong>{f.old}</strong>}
              </div>
              <span className="work-change__arrow" aria-hidden="true"><Icon name="forward" size={26} /></span>
              <div className="work-change__side is-new">
                <small>Asked for</small>
                {f.photo ? <Portrait caption={f.asked} /> : f.masked && f.full ? <Masked masked={f.asked} full={f.full[1]} canShow={can(s.role, "payout")} needReason what={`Payout: ${f.label}`} pandit={p.id} /> : <strong>{f.asked}</strong>}
              </div>
            </div>
          </section>
        ))}
        </div>
        <div className="work-case__act">
        {payout && (
          <p className="work-proof"><span className="work-check__mark is-ok"><Icon name="check" size={18} /></span>
            <span><strong>Account holder name matches his legal name</strong><small>From the bank's own check. No digits shown.</small></span></p>
        )}
        <Note icon="info">{payout ? "Payouts go to the old account until you accept." : "His live profile keeps the old values until you accept."}</Note>
        <div className="work-section">
          <StepHead>Your decision</StepHead>
          <DecideBar done={!!done} outcome={done === "ok" ? "Accepted. His profile shows it now." : "Declined. He sees why."} tone={done === "ok" ? "good" : "attention"} onNext={next} onUndo={() => { setDone(""); setMode(""); }} nextLabel={last ? "Finish" : "Next request"}>
            {mode === "" ? (
              <div className="work-decide__row">
                <Button variant="primary" icon="check" label="Accept" onClick={() => setDone("ok")} />
                <Button variant="danger" icon="close" label="Decline" onClick={() => setMode("decline")} />
              </div>
            ) : (
              <div className="work-review__form">
                <ReasonPicker title="Why decline?" reasons={DECLINE} reason={reason} onReason={(r) => { setReason(r); setErr(""); }} note={note} onNote={setNote} noteLabel={`Note to ${shortName(p)}`} error={err} />
                <div className="work-decide__row">
                  <Button variant="danger" label="Confirm: decline" onClick={() => (reason ? setDone("no") : setErr("Pick a reason. He will see it."))} />
                  <Button variant="link" label="Cancel" onClick={() => { setMode(""); setErr(""); }} />
                </div>
              </div>
            )}
          </DecideBar>
        </div>
        </div>
        </div>
      </article>
    </div>
  );
}

// ======================================================================= helping a pandit

const LOCKED = ["identity", "payout", "device-check", "recite", "submit"];

export function Helping({ state, setState }: ScreenProps) {
  const s = useMock();
  if (!can(s.role, "assist")) {
    return <EmptyState icon="lock" title="Support staff help pandits" note="Your role cannot start a helping session." />;
  }
  if (state === "waiting") return <HelpWaiting setState={setState} />;
  if (state === "helping" || state === "locked-step") return <HelpSession key={state} start={state === "locked-step" ? "payout" : "choose-pujas"} setState={setState} />;
  return <HelpList setState={setState} />;
}

function HelpList({ setState }: { setState: (s: string) => void }) {
  const [num, setNum] = useState("98765 43210");
  return (
    <div className="work-help">
      <PageHead title="Helping pandits" />
      <div className="work-help__grid">
        <NowHelping setState={setState} />
        <section className="oc-card work-ask">
          <h2>Help a pandit sign up</h2>
          <ol className="work-how">
            <li><span className="k-iconcircle k-iconcircle--lg"><Icon name="phone" size={28} /></span>You ask</li>
            <li aria-hidden="true" className="work-how__arrow"><Icon name="forward" size={22} /></li>
            <li><span className="k-iconcircle k-iconcircle--lg"><Icon name="check" size={28} /></span>He allows on his phone</li>
            <li aria-hidden="true" className="work-how__arrow"><Icon name="forward" size={22} /></li>
            <li><span className="k-iconcircle k-iconcircle--lg"><Icon name="edit" size={28} /></span>You fill his steps</li>
          </ol>
          <Input label="His mobile number" prefix="+91" inputMode="numeric" icon="phone" value={num} onChange={(e) => setNum(e.target.value)} />
          <Button variant="wide" label="Ask his permission" iconEnd="forward" onClick={() => setState("waiting")} />
          <Note icon="lock">Never ask for his code. Bank and recitation stay with him.</Note>
        </section>
      </div>
    </div>
  );
}

function NowHelping({ setState }: { setState: (s: string) => void }) {
  return (
        <section className="oc-card">
          <h2>Now helping</h2>
          <ul className="work-sessions">
            <li>
              <Avatar name="Ramesh" size={48} />
              <span className="k-grow"><strong>{R.name.en}</strong><small>Step 6 of 18</small></span>
              <StatusBadge label="23 hours left" tone="good" icon="clock" />
              <Button variant="primary" label="Open his steps" iconEnd="forward" onClick={() => setState("helping")} />
            </li>
            <li>
              <Avatar name="Jagdish" size={48} />
              <span className="k-grow"><strong>{byId("p-1012").name.en}</strong><small>Asked 09:15</small></span>
              <StatusBadge label="Waiting for him" tone="waiting" icon="clock" />
              <Button variant="link" label="Send again" onClick={() => setState("waiting")} />
            </li>
          </ul>
        </section>
  );
}

function HelpWaiting({ setState }: { setState: (s: string) => void }) {
  const [sent, setSent] = useState(false);
  return (
    <div className="work-help">
      <PageHead back={{ label: "Helping pandits", onClick: () => setState("list") }} title="Waiting for Ramesh" />
      <section className="oc-card work-wait">
        <Turning size={168} label="Waiting"><span className="work-wait__phone"><Icon name="phone" size={40} /></span></Turning>
        <h2>He taps Allow on his phone</h2>
        <Timeline label="Request">
          <TimelineNode state="done" title="SMS sent" when="10:42" index={0} />
          <TimelineNode state="now" title="He allows" index={1} />
          <TimelineNode state="todo" title="You help, for 24 hours" index={2} last />
        </Timeline>
        <div className="work-decide__row">
          <Button variant="secondary" icon="refresh" label={sent ? "Sent again" : "Send again"} labels={["Send again", "Sent again"]} onClick={() => setSent(true)} />
          <Button variant="link" label="Cancel request" onClick={() => setState("list")} />
        </div>
        {/* the page would move on by itself when he allows; checking again does the same */}
        <Button variant="link" icon="refresh" label="He has allowed? Check again" onClick={() => setState("helping")} />
      </section>
    </div>
  );
}

function HelpSession({ start, setState }: { start: string; setState: (s: string) => void }) {
  const [cur, setCur] = useState(start);
  // the conflict rule remembers who helped him: that person never decides on his application
  const me = SIGNED_IN[useMock().role].name;
  useEffect(() => { setScratch(`admin.helped.${R.id}`, me); }, [me]);
  // his step screens' own Save / Back move this session to the next / previous step
  useEffect(() => {
    setFlowHost((screen) => { const f = SIGNUP_FLOW.find((x) => x.screen === screen); if (f) setCur(f.id); });
    return () => setFlowHost(null);
  }, []);
  const idx = SIGNUP_FLOW.findIndex((f) => f.id === cur);
  const at = SIGNUP_FLOW.findIndex((f) => f.id === "choose-pujas");
  const step = SIGNUP_FLOW[idx];
  const locked = LOCKED.includes(cur);
  const move = (d: number) => { const n = Math.min(SIGNUP_FLOW.length - 1, Math.max(0, idx + d)); setCur(SIGNUP_FLOW[n].id); };
  const nextOpen = () => {
    const n = SIGNUP_FLOW.findIndex((f, k) => k > idx && !LOCKED.includes(f.id));
    setCur(SIGNUP_FLOW[n >= 0 ? n : idx].id);
  };
  return (
    <div className="work-helping">
      <HelpingStrip who="Ramesh" hoursLeft={23} onEnd={() => setState("list")} />
      <div className="work-helpsplit">
        <section className="oc-card work-steps">
          <h2>His steps</h2>
          <ol>
            {SIGNUP_FLOW.map((f, k) => {
              const lock = LOCKED.includes(f.id);
              const st = k < at ? "done" : f.id === cur ? "now" : "todo";
              return (
                <li key={f.id}>
                  <button type="button" className={`is-${st}${lock ? " is-locked" : ""}${f.id === cur ? " is-current" : ""}`} aria-current={f.id === cur ? "step" : undefined} onClick={() => setCur(f.id)}>
                    <span className="work-steps__mark">{lock ? <Icon name="lock" size={18} /> : st === "done" ? <Icon name="check" size={18} /> : k + 1}</span>
                    <span className="work-steps__text">{f.title.en}{lock && <small>On his phone</small>}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
        <PhoneFrame caption={<><Icon name="eye" size={20} />His screen, as he sees it</>}>
          {locked || !HIS_SCREENS[cur] ? (
            <StepShell step={idx + 1} total={SIGNUP_FLOW.length} title={pick(step.title)} onBack={() => move(-1)}
              footer={<Button variant="primary" block label="Go to his next step" iconEnd="forward" onClick={nextOpen} />}>
              <LockedStep id={cur} />
            </StepShell>
          ) : <HisStep key={cur} id={cur} />}
        </PhoneFrame>
      </div>
    </div>
  );
}

function LockedStep({ id }: { id: string }) {
  const art = id === "payout" ? <PayArt kind="bank" size={120} /> : id === "identity" ? <DocArt kind="digilocker" size={120} />
    : id === "submit" ? <StageArt stage="review" size={120} /> : <StageArt stage="recitation" size={120} />;
  return (
    <div className="work-locked">
      <span className="work-locked__art">{art}<span className="work-locked__lock"><Icon name="lock" size={26} /></span></span>
      <h2>Ramesh does this on his phone</h2>
      <p className="oc-muted">You cannot see or fill this step.</p>
    </div>
  );
}

/** The pandit's own step screens, shown inside the phone frame exactly as he sees them. */
const HIS_SCREENS: Record<string, ComponentType<ScreenProps>> = {
  "name-photo": AboutS.NamePhoto, experience: AboutS.Experience, tradition: AboutS.Tradition, education: AboutS.Education, intro: AboutS.Intro,
  "choose-pujas": OfferS.ChoosePujas, "puja-details": OfferS.PujaDetails, "service-areas": OfferS.ServiceAreas, weekly: OfferS.Weekly,
  "days-off": OfferS.DaysOff, festivals: OfferS.Festivals, "home-address": OfferS.HomeAddress,
};
const firstState = (id: string) => [...aboutScreens, ...offerScreens].find((x) => x.id === id)?.states[0] ?? "default";

function HisStep({ id }: { id: string }) {
  const Comp = HIS_SCREENS[id];
  const [st, setSt] = useState(firstState(id));
  if (!Comp) return null;
  return <Comp state={st} setState={setSt} />;
}
// ======================================================================= suspend and reinstate

const SUSPEND: ChipOption[] = [
  { value: "complaint", label: "Complaint from a family", icon: "chat" },
  { value: "identity", label: "Identity concern", icon: "idcard" },
  { value: "recitation", label: "Recitation concern", icon: "mic" },
  { value: "break", label: "He asked for a break", icon: "pausecircle" },
  { value: "other", label: "Other", icon: "help" },
];

export function Suspend({ state }: ScreenProps) {
  const s = useMock();
  if (!can(s.role, "suspend")) {
    return <EmptyState icon="lock" title="Reviewers and super admins suspend" note="Your role cannot change standing." />;
  }
  return <SuspendBody key={state} reinstate={state === "reinstate"} />;
}

/** Open Suspend (or Reinstate) for the pandit whose page it was pressed on. */
export function openStanding(id: string, reinstate: boolean) {
  setScratch("admin.standing", id);
  go("suspend", reinstate ? "reinstate" : undefined);
}

function SuspendBody({ reinstate }: { reinstate: boolean }) {
  const s = useMock();
  // the pandit chosen on his page; p-1003 / p-1009 only when the screen is opened from the mock bar
  const chosen = s.scratch["admin.standing"] as string | undefined;
  const fits = (id?: string) => !!id && (byId(id).id === id) && (reinstate ? byId(id).standing === "suspended" : byId(id).standing !== "suspended");
  const p = byId(fits(chosen) ? chosen! : reinstate ? "p-1009" : "p-1003");
  const back = () => openPandit(p.id);
  const live = passed(p);
  const [reason, setReason] = useState("");
  const [note, setNote] = useState("");
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const name = shortName(p);
  return (
    <div className="work-queue">
      <PageHead back={{ label: p.name.en, onClick: back }} title={reinstate ? "Reinstate" : "Suspend"} />
      <article className="oc-card work-card">
        <CaseHead p={p} line={`${p.city} · ${live} ${live === 1 ? "puja" : "pujas"} ${reinstate ? "hidden" : "live"}`} badges={[app(p), done ? (reinstate ? { label: "Active", tone: "good" } : { label: "Suspended", tone: "attention" }) : standing(p)]} />
        {done ? (
          <div className="work-outcome">
            <span className={`work-outcome__mark ${reinstate ? "is-good" : "is-attention"}`}><Icon name={reinstate ? "check" : "pausecircle"} size={34} /></span>
            <h2>{reinstate ? "Active again" : "Suspended"}</h2>
            <p>{reinstate ? `His ${live} pujas are live again.` : `His ${live} pujas are hidden. He sees a suspension card.`}</p>
            <Button variant="primary" label={`Back to ${name}`} iconEnd="forward" onClick={back} />
          </div>
        ) : reinstate ? (
          <>
            <div className="work-warn">
              <span className="k-iconcircle k-iconcircle--lg"><Icon name="refresh" size={30} /></span>
              <div><h2>Reinstate {name}?</h2><p className="oc-muted">His {live} pujas go live again.</p></div>
            </div>
            <History items={[{ when: "18 Nov, 16:20", who: "Nisha Verma", what: "Suspended", badge: "Complaint from a family", tone: "attention", note: "Family says he did not come on the day. Checked: the family had the wrong date." }]} />
            <TextArea label="Note for the team" value={note} rows={2} onChange={(e) => setNote(e.target.value)} />
            <Note icon="info">Only his standing changes. His approval stays.</Note>
            <div className="work-decide__row is-compact">
              <Button variant="primary" icon="check" label="Reinstate" onClick={() => setDone(true)} />
              <Button variant="link" label="Cancel" onClick={back} />
            </div>
          </>
        ) : (
          <>
            <div className="work-warn">
              <span className="k-iconcircle k-iconcircle--lg"><Icon name="pausecircle" size={30} /></span>
              <div><h2>Suspend {name}?</h2><p className="oc-muted">{live === 1 ? "His live puja is" : `His ${live} live pujas are`} hidden at once.</p></div>
            </div>
            <ReasonPicker title="Why?" reasons={SUSPEND} reason={reason} onReason={(r) => { setReason(r); setErr(""); }} note={note} onNote={setNote} noteLabel="Note for the team" error={err} />
            <div className="work-decide__row is-compact">
              <Button variant="danger" icon="pausecircle" label="Suspend now" onClick={() => (reason ? setDone(true) : setErr("Pick a reason."))} />
              <Button variant="link" label="Cancel" onClick={back} />
            </div>
          </>
        )}
      </article>
    </div>
  );
}
