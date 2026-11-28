// Local pieces for the work package. Candidates for the kit are listed in the builder's report
// (needs_from_kit): ReviewCard (checklist + four decisions), DecideBar, ReasonPicker, CaseHead,
// ScoreGrid, ShlokaBlocks, VideoStandIn, Masked, PhoneFrame.
import { useState, type ReactNode } from "react";
import { Avatar, Button, Chips, Icon, RiderBar, StatusBadge, TextArea, CameraFrame, type IconName, type ChipOption } from "../../kit";
import type { Pandit } from "../../data/pandits";
import type { Tone } from "../../data/status";
import { shlokaNow } from "../manage/data";
import { stamp, fmtWhen } from "../time";
import { SHLOKAS } from "../../data/shlokas";
import { getState, setScratch, useMock } from "../../mock/store";
import { TEXT_LINES } from "./data";

/** Who the case is about: photo circle, name, a short line and badges. */
export function CaseHead({ p, line, badges = [], size = 56, hideName = false }: { p: Pandit; line?: string; badges?: { label: string; tone?: Tone; icon?: IconName }[]; size?: number; hideName?: boolean }) {
  return (
    <div className="work-who">
      <Avatar name={p.name.en} size={size} />
      <div className="work-who__text">
        {!hideName && <strong>{p.name.en}</strong>}
        {line && <span className="oc-muted">{line}</span>}
      </div>
      {badges.length > 0 && <div className="work-who__badges">{badges.map((b) => <StatusBadge key={b.label} label={b.label} tone={b.tone} icon={b.icon} />)}</div>}
    </div>
  );
}

/** A labelled fact with an icon (profile facts, score details). */
export function Fact({ icon, label, value, tone }: { icon: IconName; label: string; value: ReactNode; tone?: Tone }) {
  return (
    <div className={`work-fact${tone ? ` is-${tone}` : ""}`}>
      <span className="k-iconcircle"><Icon name={icon} size={20} /></span>
      <span className="work-fact__text"><small>{label}</small><strong>{value}</strong></span>
    </div>
  );
}

/** The scorer's details that staff may see (never shown to the pandit). */
export function ScoreGrid({ score, pass, coverage, accuracy, skip, control, face }: { score: number; pass: number; coverage: number; accuracy: number; skip: string; control: string; face: string }) {
  const below = score < pass;
  return (
    <div className="work-scores">
      <div className={`work-score${below ? " is-below" : ""}`}>
        <small>Score</small>
        <strong>{score}</strong>
        <span>pass mark {pass}</span>
      </div>
      <div className="work-scores__grid">
        <Fact icon="list" label="Covered" value={`${coverage}%`} />
        <Fact icon="check" label="Accurate" value={`${accuracy}%`} />
        <Fact icon="clock" label="Longest skip" value={skip} />
        <Fact icon="layers" label="Other shlokas" value={control} tone={control === "Clear" ? "good" : "waiting"} />
        <Fact icon="user" label="Face seen" value={face} />
      </div>
    </div>
  );
}

/** The shloka's text panel: each line labelled (the verse itself is not drawn here); the parts the
 *  scorer found weak are named in gold on their line. */
export function ShlokaBlocks({ slug, weak, version }: { slug: string; weak: number[]; version?: number }) {
  const s = SHLOKAS[slug];
  // the approved (live) version the pandit recited, from the shloka's own facts
  const sc = useMock().scratch;
  const v = version ?? Math.max(1, shlokaNow(sc, slug).liveVersion);
  return (
    <div className="work-text">
      <p className="work-text__name">{s?.short ?? slug}</p>
      <p className="work-text__en oc-muted">Approved text v{v}</p>
      {/* each line labelled; the parts the scorer found weak are named in gold on their line */}
      <ol className="work-text__rows" aria-label={`Text of ${s?.short ?? slug}, ${weak.length} weak parts marked`}>
        {TEXT_LINES.map((line, li) => {
          const bad = line.map((_, bi) => bi).filter((bi) => weak.includes(li * 10 + bi));
          return (
            <li key={li} className={bad.length ? "is-weak" : ""}>
              <span className="work-text__ln">Line {li + 1}</span>
              {bad.length
                ? <span className="work-text__mark">{bad.length === 1 ? "Part" : "Parts"} {bad.map((b) => b + 1).join(", ")} weak</span>
                : <span className="work-text__ok"><Icon name="check" size={16} />Clear</span>}
            </li>
          );
        })}
      </ol>
      <p className="work-text__key"><i className="is-weak" aria-hidden="true" />Weak parts{weak.length ? `: ${weak.length}` : ": none"}</p>
    </div>
  );
}

/** The recording, drawn: the camera stand-in with one big play button. No media is loaded. */
export function VideoStandIn({ length, label, onPlay }: { length: string; label: string; onPlay?: () => void }) {
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const toggle = () => { if (!playing) { onPlay?.(); setStarted(true); } setPlaying(!playing); };
  const at = started ? "0:12" : "0:00";
  return (
    <div className="work-video">
      <CameraFrame plain faceGuide={false} ring={playing ? "recording" : "none"} label={label}
        chip={<span className="work-chip"><Icon name="video" size={18} />{playing ? `0:12 / ${length}` : length}</span>}
        overlay={
          <button type="button" className={`work-play${playing ? " is-on" : ""}`} aria-pressed={playing} aria-label={playing ? "Pause" : "Play"} onClick={toggle}>
            <Icon name={playing ? "pause" : "play"} size={34} />
          </button>
        } />
      {/* the scrubber: played part in gold, the time on the left and the length on the right */}
      <div className="work-scrub" role="img" aria-label={`${at} of ${length}`}><span style={{ width: started ? "25%" : "2%" }} /></div>
      <p className="work-scrub__times" aria-hidden="true"><span>{at}</span><span>{length}</span></p>
    </div>
  );
}

/** Chips (one reason) plus a short note. Used by Not approved, Not matched, Decline and Suspend. */
export function ReasonPicker({ title, reasons, reason, onReason, note, onNote, noteLabel = "Note", error }: {
  title: string; reasons: ChipOption[]; reason: string; onReason: (r: string) => void; note: string; onNote: (n: string) => void; noteLabel?: string; error?: string;
}) {
  return (
    <div className="work-reason">
      <p className="work-step">{title}</p>
      <Chips label={title} options={reasons} value={reason ? [reason] : []} onChange={(v) => onReason(v[0] ?? "")} />
      <TextArea label={noteLabel} value={note} onChange={(e) => onNote(e.target.value)} rows={2} />
      {error && <p className="oc-error" role="alert">{error}</p>}
    </div>
  );
}

/** The one-row decision area of a queue card. When the decision is made it becomes the outcome and
 *  a gold "Next" in the same space, so nothing below it moves. */
export function DecideBar({ done, outcome, tone = "good", onNext, onUndo, nextLabel = "Next", children }: { done: boolean; outcome?: string; tone?: Tone; onNext: () => void; onUndo?: () => void; nextLabel?: string; children: ReactNode }) {
  return (
    <div className="work-decide">
      {done ? (
        <div className="work-done">
          <span className={`work-done__mark is-${tone}`}><Icon name={tone === "good" ? "check" : tone === "attention" ? "close" : "refresh"} size={26} /></span>
          <strong className="k-grow">{outcome}</strong>
          {/* until Next is pressed, the decision can still be changed */}
          {onUndo && <Button variant="link" icon="refresh" label="Change" onClick={onUndo} />}
          <Button variant="primary" label={nextLabel} iconEnd="forward" onClick={onNext} />
        </div>
      ) : children}
    </div>
  );
}

/** A value that is masked until "Show" is pressed. Pressing it records the view in the pandit's history. */
export function Masked({ label, masked, full, canShow, what, needReason = false, pandit }: { label?: string; masked: string; full: string; canShow: boolean; what: string; needReason?: boolean; pandit?: string }) {
  const [shown, setShown] = useState(false);
  const [asking, setAsking] = useState(false);
  const [why, setWhy] = useState("");
  const [err, setErr] = useState("");
  const show = () => {
    if (needReason && why.trim().length < 5) { setErr("Say why you need it (a few words)."); return; }
    setShown(true); setAsking(false); setErr("");
    logView(what, needReason ? why : undefined, pandit);
  };
  return (
    <div className="work-masked">
      <div className="work-masked__row">
        {label && <span className="work-masked__label">{label}</span>}
        <strong className="work-masked__value">{shown ? full : masked}</strong>
        {canShow && !shown && !asking && <Button variant="small" icon="eye" label="Show" onClick={() => (needReason ? setAsking(true) : show())} />}
      </div>
      {asking && (
        <div className="work-masked__ask">
          <label className="oc-field">Why do you need it?
            <input className="oc-input" value={why} onChange={(e) => setWhy(e.target.value)} />
          </label>
          {err && <p className="oc-error" role="alert">{err}</p>}
          <div className="oc-row"><Button variant="primary" icon="eye" label="Show" onClick={show} /><Button variant="link" label="Cancel" onClick={() => setAsking(false)} /></div>
        </div>
      )}
    </div>
  );
}

export interface ViewLog { when: string; t?: number; what: string; who: string; why?: string; pandit?: string }
/** Record a view of identity or payout details in that pandit's History and the audit log.
 *  `pandit` defaults to the pandit whose page is open. */
export function logView(what: string, why?: string, pandit?: string) {
  const s = getState();
  const prev = (s.scratch["work.views"] as ViewLog[] | undefined) ?? [];
  const who = { super: "Nisha Verma", reviewer: "Arjun Mehta", support: "Meera Iyer", content: "Kavita Rao", analyst: "Sanjay Gupta", expert: "Acharya Vishwanath Dixit" }[s.role];
  const id = pandit ?? (s.scratch["admin.pandit"] as string | undefined) ?? "p-1001";
  const t = stamp();
  setScratch("work.views", [{ when: fmtWhen(t), t, what, who, why, pandit: id }, ...prev]);
}
/** The views recorded in this visit (one pandit's, when `pandit` is given). */
export function useViews(pandit?: string): ViewLog[] {
  const s = useMock();
  const all = (s.scratch["work.views"] as ViewLog[] | undefined) ?? [];
  return pandit ? all.filter((v) => (v.pandit ?? "p-1001") === pandit) : all;
}

/** A phone-sized frame that is its own `app` container, so the kit's step shell lays out as on a phone. */
export function PhoneFrame({ children, caption }: { children: ReactNode; caption?: ReactNode }) {
  return (
    <figure className="work-phone">
      <div className="work-phone__screen">{children}</div>
      {caption && <figcaption>{caption}</figcaption>}
    </figure>
  );
}

/** A queue page's head: the title, optional tabs, and the rider bar with "2 / 5". */
export function QueueHead({ title, step, total, label, tabs }: { title: string; step?: number; total?: number; label: string; tabs?: ReactNode }) {
  return (
    <div className="work-qhead">
      <h1>{title}</h1>
      {tabs}
      {step !== undefined && total ? <div className="work-qhead__bar"><RiderBar step={step} total={total} label={label} /></div> : null}
    </div>
  );
}

/** The kit's HistoryList (its separator is fixed in the kit). */
export { HistoryList as History } from "../../kit";

/** A small numbered step heading inside a queue card ("1 Label", "2 Decide"). */
export function StepHead({ n, children }: { n?: number; children: ReactNode }) {
  return <p className="work-step">{n !== undefined && <b aria-hidden="true">{n}</b>}{children}</p>;
}
