// Expert approvals: the ONLY page the Expert role sees. One item at a time: the text set large, the
// reference recording, then Approve (gold) or Send back with a note. Works on a phone too.
import { useEffect, useRef, useState } from "react";
import { useMock, setScratch, getState } from "../../mock/store";
import { stamp } from "../time";
import { SIGNED_IN } from "../../data/staff";
import type { ScreenProps } from "../../mock/registry";
import { Button, Icon, StatusBadge, Toast, GlowLogo, RecChip } from "../../kit";
import { PujaArt } from "../../art";
import { SHLOKAS } from "../../data/shlokas";
import { pujaBySlug, PUJA_CATEGORIES } from "../../data/pujas";
import { LANGUAGES } from "../../data/languages";
import { expertQueue, type ExpertItem } from "./data";
import { ArtDisc, Gauge, Player, TextStandIn } from "./parts";
import "./manage.css";

/** The queue as content filled it (see expertQueue): what content sent in this visit first, then what
 *  was already waiting. Items the expert already decided leave the queue. */
export function useExpertQueue(): ExpertItem[] {
  return expertQueue(useMock().scratch);
}

export function Expert({ state, setState }: ScreenProps) {
  const s = useMock();
  const me = SIGNED_IN[s.role].name;
  const queue = useExpertQueue();
  const i = 0;
  const [note, setNote] = useState("");
  // The sent-back state shows a sample note only when it is opened from the mock bar or the hook;
  // a real click on Send back opens an empty note, so the expert writes his own.
  const clicked = useRef(false);
  useEffect(() => {
    if (state === "sent-back" && !clicked.current) setNote((n) => n || "Line 3: please write the visarga as in the Kashi edition.");
    clicked.current = false;
  }, [state]);
  const [toast, setToast] = useState<string | null>(null);
  const [err, setErr] = useState("");
  const item = queue[i];
  // he hears the reference (or records it, for a new reading) before Approve wakes up
  const [heard, setHeard] = useState<Record<string, boolean>>({});
  const recorded = !!item && s.scratch[`mg.rec.${item.id}`] === "done";
  const needs = !item ? "" : item.kind === "reading" ? (recorded ? "" : "Record the reference first.")
    : item.kind === "shloka" ? (heard[item.id] ? "" : "Listen to the reference first.") : "";
  const left = queue.length;
  const next = (msg: string, verdict: "approved" | "sent-back") => {
    setToast(msg); setNote(""); setErr("");
    setScratch(`mg.decided.${item.id}`, verdict);
    setScratch(`mg.decidedAt.${item.id}`, { by: me, t: stamp() });
    if (verdict === "sent-back") setScratch(`mg.note.${item.id}`, note.trim());
    if (queue.length <= 1) setState("empty"); else setState("default");
  };
  const again = () => {
    Object.keys(getState().scratch).filter((k) => k.startsWith("mg.decided.")).forEach((k) => setScratch(k, undefined));
    setState("default");
  };
  const mine = !!item && item.author === me;
  if (state === "empty" || !item) {
    return (
      <div className="mg-expert">
        <div className="mg-done">
          <GlowLogo size={120} />
          <h1>All done</h1>
          <p>New texts will appear here.</p>
          <Button variant="secondary" icon="refresh" label="See the first one again" onClick={again} />
        </div>
        <Toast message={toast} onDone={() => setToast(null)} />
      </div>
    );
  }
  const sending = state === "sent-back";
  return (
    <div className="mg-expert">
      <div className="mg-expert__top">
        <h1>Expert approvals</h1>
        <span className="mg-expert__count"><Icon name="star" size={20} />{left} waiting</span>
      </div>
      <article className="oc-card mg-xcard">
        <ItemBody item={item} onHeard={() => setHeard((h) => ({ ...h, [item.id]: true }))} />
        {mine ? (
          <p className="oc-note mg-xlock"><Icon name="lock" size={20} /><span>You wrote this version. Another expert approves.</span></p>
        ) : !sending ? (
          <div className="mg-xactions">
            {/* in the page flow, under the text and the player: read, hear, then decide */}
            <Button variant="primary" icon="check" label="Approve" block disabled={!!needs} onClick={() => next("Approved and locked. Thank you.", "approved")} />
            {needs && <p className="oc-muted mg-xneeds"><Icon name={item.kind === "reading" ? "mic" : "headset"} size={20} />{needs}</p>}
            <Button variant="secondary" icon="back" label="Send back" block onClick={() => { clicked.current = true; setState("sent-back"); }} />
          </div>
        ) : (
          <div className="mg-xnote">
            <label className="oc-field">What should change?
              <textarea className="oc-input oc-input--area" value={note} onChange={(e) => setNote(e.target.value)} />
            </label>
            {err && <p className="oc-error" role="alert">{err}</p>}
            <div className="mg-xactions">
              <Button variant="primary" icon="back" label="Send back with this note" block onClick={() => { if (!note.trim()) { setErr("Write what should change."); return; } next("Sent back to the content team.", "sent-back"); }} />
              <Button variant="link" label="Cancel" onClick={() => { setErr(""); setState("default"); }} />
            </div>
          </div>
        )}
      </article>
      <Toast message={toast} onDone={() => setToast(null)} />
    </div>
  );
}

/** The publish gate's two checks in one small row: the expert's own recording, and the other shlokas. */
function GateRow({ reference, top }: { reference: number; top: number }) {
  return (
    <p className="mg-xgate">
      <Icon name="shield" size={20} />
      <span><strong>Gate passed</strong> · reference {reference} (needs 90) · other shlokas under 40 (top {top})</span>
    </p>
  );
}

/**
 * A new reading has no reference yet: the expert records it here (a drawn recorder, no microphone),
 * the publish gate runs on his recording, and the result shows as two gauges. Kept in the store so
 * the content manager's Readings tab shows the same state.
 */
function RecordReference({ item }: { item: Extract<ExpertItem, { kind: "reading" }> }) {
  const s = useMock();
  const key = `mg.rec.${item.id}`;
  const st = (s.scratch[key] as "recording" | "done" | undefined) ?? "idle";
  const set = (v: "recording" | "done" | undefined) => setScratch(key, v);
  return (
    <section className={`mg-rec is-${st}`} aria-label="Record the reference">
      <p className="mg-rec__title"><Icon name="mic" size={22} />Record the reference</p>
      {st !== "done" ? (
        <div className="mg-rec__row">
          <span className={`mg-rec__mic${st === "recording" ? " is-on" : ""}`}><Icon name="mic" size={40} /></span>
          <div className="mg-rec__side">
            {st === "recording" ? <RecChip seconds={12} /> : <p className="oc-muted">Read it aloud once. The gate checks your recording.</p>}
            <Button variant="primary" icon={st === "recording" ? "stop" : "mic"} label={st === "recording" ? "Stop and check" : "Record the reference"}
              labels={["Record the reference", "Stop and check"]} onClick={() => set(st === "recording" ? "done" : "recording")} />
          </div>
        </div>
      ) : (
        <>
          <div className="mg-rec__gauges">
            <div className="mg-rec__gauge"><Gauge value={item.gate.reference} pass mark={90} size={96} /><span><strong>Your recording</strong><small>needs 90</small></span></div>
            <div className="mg-rec__gauge"><Gauge value={item.gate.top} pass mark={40} size={96} /><span><strong>Other shlokas</strong><small>each under 40</small></span></div>
          </div>
          <p className="mg-xgate"><Icon name="shield" size={20} /><span><strong>Gate passed</strong> · reference {item.gate.reference} · other shlokas top {item.gate.top}</span></p>
          <div className="mg-rec__again">
            <Player seconds={item.seconds} label="Hear your recording" />
            <Button variant="link" icon="refresh" label="Record again" onClick={() => set("recording")} />
          </div>
        </>
      )}
    </section>
  );
}

function ItemBody({ item, onHeard }: { item: ExpertItem; onHeard: () => void }) {
  if (item.kind === "reading") {
    return (
      <>
        <div className="mg-xhead">
          <StatusBadge label="New reading" tone="waiting" icon="wave" />
          <span className="oc-muted">From {item.author}</span>
        </div>
        <p className="mg-xname">{SHLOKAS[item.slug]?.short} · {item.name}</p>
        <p className="oc-muted">{item.region}</p>
        <TextStandIn slug={item.slug} lines={item.lines} large caption={item.name} />
        <RecordReference item={item} />
      </>
    );
  }
  if (item.kind === "puja") {
    const p = pujaBySlug(item.slug)!;
    const cat = PUJA_CATEGORIES.find((c) => c.id === p.category);
    return (
      <>
        <div className="mg-xhead">
          <StatusBadge label="Puja entry" tone="waiting" icon="lotus" />
        </div>
        <div className="mg-xpuja">
          <ArtDisc size={132}><PujaArt slug={p.slug} size={116} /></ArtDisc>
          <p className="mg-xpuja__hi" lang="hi">{p.name.hi}</p>
          <p className="mg-xpuja__en">{p.name.en}</p>
        </div>
        <ul className="mg-xnames">
          <li><span>Category</span><strong>{cat?.name.en} · <span lang="hi">{cat?.name.hi}</span></strong></li>
          <li><span lang="ml">{LANGUAGES.find((l) => l.code === "ml")?.name}</span><strong lang="ml">{p.name.ml}</strong></li>
          <li><span>Shlokas</span><strong>{p.shlokaOptions.map((s) => SHLOKAS[s]?.short).join(", ")}</strong></li>
        </ul>
      </>
    );
  }
  return (
    <>
      <div className="mg-xhead">
        <StatusBadge label={`Shloka text · version ${item.version}`} tone="waiting" icon="book" />
        <span className="oc-muted">From {item.author}</span>
        <span className="mg-xpujas" aria-label="Pujas that use it">
          {item.pujas.slice(0, 4).map((p) => <ArtDisc key={p} size={44}><PujaArt slug={p} size={36} /></ArtDisc>)}
        </span>
      </div>
      <TextStandIn slug={item.slug} lines={item.lines} large caption={`Version ${item.version}`} />
      <p className="mg-xname">{SHLOKAS[item.slug]?.short}</p>
      <GateRow {...item.gate} />
      <Player seconds={item.seconds} big label="Hear the reference" onPlay={onHeard} />
    </>
  );
}
