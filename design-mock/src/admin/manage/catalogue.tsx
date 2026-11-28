// Pujas and shlokas: the catalogue list (pujas with pictures, shlokas with status), one puja's editor,
// and one shloka's page (text versions, readings, reference recording, publish gate, pass mark, history).
// Every shloka has its OWN versions, readings and gate result (manage/data.ts shlokaNow); what content
// and the expert did in this visit is read from the same store the expert's queue uses.
import { useState } from "react";
import type { ScreenProps } from "../../mock/registry";
import { useMock, setScratch } from "../../mock/store";
import { go } from "../../mock/router";
import { PageHead, Tabs, Button, Icon, IconButton, Input, StatusBadge, Note, HistoryList, Toast, Avatar, Banner, type IconName } from "../../kit";
import { PujaArt, CategoryArt } from "../../art";
import { PUJAS, PUJA_CATEGORIES, formatRupees, pujaBySlug, type PujaCategory } from "../../data/pujas";
import { SHLOKAS } from "../../data/shlokas";
import { SIGNED_IN } from "../../data/staff";
import { LANGUAGES } from "../../data/languages";
import {
  SHLOKA_ROWS, SHLOKA_STATUS, MODES, DEFAULT_SHLOKA, GATE_SHLOKA, PUJAS_WITH_EXPERT, shlokaNow, baseReadings, addedReadings, expertQueue,
  type Mode, type ShlokaNow, type Reading, type SentFact,
} from "./data";
import { ArtDisc, Player, TextStandIn, Gauge, Segmented } from "./parts";
import { stamp, parseWhen, fmtWhen, fmtDay } from "../time";
import "./manage.css";

type Scratch = Record<string, unknown>;
const shortName = (slug: string) => SHLOKAS[slug]?.short ?? slug;
const EXPERT_NAME = "Acharya Vishwanath Dixit";

/** A puja's own approval: with the expert while it waits in his queue, else approved. */
function pujaApproval(sc: Scratch, slug: string): { label: string; tone: "good" | "waiting" | "attention" } {
  const waiting = !!sc[`mg.pujaSent.${slug}`] || PUJAS_WITH_EXPERT.includes(slug);
  const verdict = sc[`mg.decided.x-puja-${slug}`] as string | undefined;
  if (!waiting || verdict === "approved") return { label: "Approved", tone: "good" };
  if (verdict === "sent-back") return { label: "Sent back", tone: "attention" };
  return { label: "With the expert", tone: "waiting" };
}

/** What a content manager should do first, worked out from the real queue (the same facts the shloka
 *  pages show). The button opens the tab where that action is. */
export function contentNext(sc: Scratch): { icon: IconName; title: string; line: string; action: string; open: () => void } {
  const open = (slug: string, tab: string) => () => { setScratch("mg.shloka", slug); go("shloka", tab); };
  const all = SHLOKA_ROWS.map((r) => shlokaNow(sc, r.slug));
  const gate = all.find((n) => n.status === "gate" && !n.askedRec);
  if (gate) return { icon: "alert", title: `${shortName(gate.row.slug)}: stopped at the gate`, line: gateLine(gate), action: "Open Reference", open: open(gate.row.slug, "reference") };
  const back = all.find((n) => n.status === "back");
  if (back) return { icon: "back", title: `${shortName(back.row.slug)}: sent back by the expert`, line: "Read his note, fix the text, then send it again.", action: "Open the text", open: open(back.row.slug, "text") };
  const draft = all.find((n) => n.status === "draft");
  if (draft) return { icon: "edit", title: `${shortName(draft.row.slug)}: version ${draft.version} is a draft`, line: "Check it, then send it to the expert.", action: "Open the text", open: open(draft.row.slug, "text") };
  const n = expertQueue(sc).length;
  return { icon: "check", title: "Nothing waiting for you", line: n ? `The expert has ${n} ${n === 1 ? "item" : "items"} to approve.` : "The expert's queue is empty too.", action: "See the shlokas", open: () => go("catalogue", "shlokas") };
}
/** The one instruction for a shloka stopped at the gate (the catalogue banner and the Publish gate tab). */
const gateLine = (n: ShlokaNow) => `The expert's recording of version ${n.version} scored ${n.row.gate.reference}. Ask him for a new recording.`;

/* ------------------------------ Catalogue ------------------------------ */

export function Catalogue({ state, setState }: ScreenProps) {
  const s = useMock();
  const tabs = [{ id: "pujas", label: "Pujas", count: PUJAS.length }, { id: "shlokas", label: "Shlokas", count: SHLOKA_ROWS.length }];
  if (state === "puja") return <PujaEditor slug={(s.scratch["mg.puja"] as string) ?? "griha-pravesh"} onBack={() => setState("pujas")} />;
  const next = s.role === "content" ? contentNext(s.scratch) : null;
  return (
    <>
      <PageHead title="Pujas and shlokas" actions={state === "pujas"
        ? <Button variant="primary" icon="plus" label="Add a puja" onClick={() => { setScratch("mg.puja", "griha-pravesh"); setState("puja"); }} />
        : <Button variant="primary" icon="plus" label="Add a shloka" onClick={() => { setScratch("mg.shloka", DEFAULT_SHLOKA); go("shloka", "text"); }} />} />
      {next && (
        // a content manager sees what to do first, as the other roles do on their dashboard
        <Banner className="work-next">
          <span className="work-next__icon"><Icon name={next.icon} size={30} /></span>
          <div className="work-next__text">
            <p className="work-next__kicker">Next for you</p>
            <h2>{next.title}</h2>
            <p>{next.line}</p>
          </div>
          <Button variant="primary" label={next.action} iconEnd="forward" onClick={next.open} />
        </Banner>
      )}
      <Tabs label="Catalogue" tabs={tabs} value={state === "shlokas" ? "shlokas" : "pujas"} onChange={setState} />
      {state === "shlokas" ? <ShlokaList /> : <PujaGrid onOpen={(slug) => { setScratch("mg.puja", slug); setState("puja"); }} />}
    </>
  );
}

function PujaGrid({ onOpen }: { onOpen: (slug: string) => void }) {
  const s = useMock();
  const [cat, setCat] = useState<PujaCategory | "all">("all");
  const list = PUJAS.filter((p) => cat === "all" || p.category === cat);
  return (
    <>
      <div className="mg-filter" role="group" aria-label="Category">
        <button type="button" className={cat === "all" ? "is-on" : ""} aria-pressed={cat === "all"} onClick={() => setCat("all")}><Icon name="layers" size={20} />All</button>
        {PUJA_CATEGORIES.map((c) => (
          <button key={c.id} type="button" className={cat === c.id ? "is-on" : ""} aria-pressed={cat === c.id} onClick={() => setCat(c.id)}>
            <CategoryArt category={c.id} size={28} />{c.name.en}
          </button>
        ))}
      </div>
      <ul className="mg-pujagrid">
        {list.map((p) => {
          const a = pujaApproval(s.scratch, p.slug);
          return (
            <li key={p.slug}>
              <button type="button" className="mg-pujacard" onClick={() => onOpen(p.slug)}>
                <ArtDisc size={76}><PujaArt slug={p.slug} size={64} /></ArtDisc>
                <span className="mg-pujacard__name">{p.name.en}</span>
                <span className="mg-pujacard__hi" lang="hi">{p.name.hi}</span>
                <span className="mg-pujacard__meta">{formatRupees(p.priceMin)} – {formatRupees(p.priceMax)}</span>
                <span className="mg-pujacard__meta"><Icon name="book" size={18} />{p.shlokaOptions.length === 1 ? "1 shloka" : `Any 1 of ${p.shlokaOptions.length} shlokas`}</span>
                <StatusBadge label={a.label} tone={a.tone} />
              </button>
            </li>
          );
        })}
      </ul>
    </>
  );
}

function ShlokaList() {
  const s = useMock();
  return (
    <ul className="mg-list">
      {SHLOKA_ROWS.map((r) => {
        const sh = SHLOKAS[r.slug];
        const now = shlokaNow(s.scratch, r.slug);
        const st = SHLOKA_STATUS[now.status];
        const mode = MODES.find((m) => m.id === r.mode)!;
        return (
          <li key={r.slug}>
            <button type="button" className="mg-row" onClick={() => { setScratch("mg.shloka", r.slug); go("shloka", "text"); }}>
              <span className="k-iconcircle"><Icon name="book" /></span>
              <span className="mg-row__main">
                <strong>{sh.short}</strong>
                <span lang="hi" className="mg-row__hi">{sh.hi}</span>
              </span>
              <span className="mg-row__facts">
                <span className="mg-fact" title="Version"><Icon name="layers" size={18} />v{now.version}</span>
                <span className="mg-fact" title="Scoring mode"><Icon name={mode.icon} size={18} />{mode.label}</span>
                <span className="mg-fact" title="Pass mark"><Icon name="sliders" size={18} />Mark {r.passMark}</span>
                <span className="mg-fact" title="Pujas using it"><Icon name="lotus" size={18} />{r.pujas === 1 ? "1 puja" : `${r.pujas} pujas`}</span>
                <StatusBadge label={st.label} tone={st.tone} icon={st.icon} />
              </span>
              <Icon name="chevron" size={22} className="mg-row__go" />
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ------------------------------ Puja editor ------------------------------ */

function PujaEditor({ slug, onBack }: { slug: string; onBack: () => void }) {
  const p = pujaBySlug(slug) ?? PUJAS[1];
  const [names, setNames] = useState({ en: p.name.en, hi: p.name.hi, ml: p.name.ml });
  const [cat, setCat] = useState<PujaCategory>(p.category);
  const [min, setMin] = useState(String(p.priceMin));
  const [max, setMax] = useState(String(p.priceMax));
  const [shl, setShl] = useState<string[]>(p.shlokaOptions);
  const [toast, setToast] = useState<string | null>(null);
  const s = useMock();
  const me = SIGNED_IN[s.role].name;
  const approval = pujaApproval(s.scratch, p.slug);
  const saved = approval.label === "With the expert";
  const save = () => {
    setScratch(`mg.pujaSent.${p.slug}`, { by: me, t: stamp() } satisfies SentFact);
    setScratch(`mg.decided.x-puja-${p.slug}`, undefined);
    setToast("Saved. The expert will check it.");
  };
  const others = LANGUAGES.filter((l) => !["en", "hi", "ml"].includes(l.code));
  const priceError = Number(min) > Number(max) ? "The lowest price is above the highest." : undefined;
  return (
    <>
      <PageHead title={names.en || "New puja"} back={{ label: "Pujas", onClick: onBack }}
        actions={<Button variant="primary" icon={saved ? "check" : "star"} label={saved ? "Sent to the expert" : "Save and send to expert"} labels={["Save and send to expert", "Sent to the expert"]}
          disabled={saved} onClick={save} />} />
      <div className="mg-edit">
        <section className="oc-card mg-edit__hero">
          <ArtDisc size={120}><PujaArt slug={p.slug} size={104} /></ArtDisc>
          <div className="mg-edit__heroText">
            <strong>{names.en}</strong>
            <span lang="hi">{names.hi}</span>
            <StatusBadge label={approval.label} tone={approval.tone} />
          </div>
        </section>

        <section className="oc-card">
          <h2 className="mg-h2"><Icon name="globe" size={22} />Names</h2>
          <div className="mg-fields">
            <Input label="English" value={names.en} onChange={(e) => setNames({ ...names, en: e.target.value })} />
            <Input label="हिन्दी (Hindi)" lang="hi" value={names.hi} onChange={(e) => setNames({ ...names, hi: e.target.value })} />
            <Input label="മലയാളം (Malayalam)" lang="ml" value={names.ml} onChange={(e) => setNames({ ...names, ml: e.target.value })} />
          </div>
          <div className="mg-langs">
            {others.map((l) => <span key={l.code} className="mg-langchip" lang={l.code}>{l.name}</span>)}
            <StatusBadge label="AI draft" tone="waiting" icon="edit" />
          </div>
        </section>

        <section className="oc-card">
          <h2 className="mg-h2"><Icon name="layers" size={22} />Category</h2>
          <div className="mg-cats" role="radiogroup" aria-label="Category">
            {PUJA_CATEGORIES.map((c) => (
              <button key={c.id} type="button" role="radio" aria-checked={cat === c.id} className={cat === c.id ? "is-on" : ""} onClick={() => setCat(c.id)}>
                <CategoryArt category={c.id} size={48} />
                <span>{c.name.en}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="oc-card">
          <h2 className="mg-h2"><Icon name="rupee" size={22} />Suggested price</h2>
          <div className="mg-price">
            <Input label="From" prefix="₹" inputMode="numeric" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} />
            <span className="mg-price__dash" aria-hidden="true">–</span>
            <Input label="To" prefix="₹" inputMode="numeric" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} error={priceError} />
          </div>
        </section>

        <section className="oc-card">
          <h2 className="mg-h2"><Icon name="book" size={22} />Shlokas: the pandit recites any one</h2>
          <ul className="mg-shl">
            {shl.map((x) => (
              <li key={x}>
                <span className="k-iconcircle"><Icon name="book" /></span>
                <span className="mg-row__main"><strong>{SHLOKAS[x]?.short}</strong><span lang="hi" className="mg-row__hi">{SHLOKAS[x]?.hi}</span></span>
                <IconButton icon="close" label={`Remove ${SHLOKAS[x]?.short}`} onClick={() => setShl(shl.filter((y) => y !== x))} disabled={shl.length === 1} />
              </li>
            ))}
          </ul>
          <Button variant="small" icon="plus" label="Add a shloka" onClick={() => { const n = Object.keys(SHLOKAS).find((k) => !shl.includes(k)); if (n) setShl([...shl, n]); }} />
        </section>
      </div>
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}

/* ------------------------------ Shloka page ------------------------------ */

const SHLOKA_TABS: { id: string; label: string; icon: IconName }[] = [
  { id: "text", label: "Text", icon: "book" },
  { id: "variants", label: "Readings", icon: "layers" },
  { id: "reference", label: "Reference", icon: "mic" },
  { id: "gate", label: "Publish gate", icon: "shield" },
  { id: "pass-mark", label: "Pass mark", icon: "sliders" },
  { id: "history", label: "History", icon: "clock" },
];

/** The newest version's word on the Text tab. */
const VERSION_WORD: Record<ShlokaNow["status"], string> = { live: "Approved", expert: "With the expert", draft: "Draft", gate: "Stopped at the gate", back: "Sent back" };

export function Shloka({ state, setState }: ScreenProps) {
  const s = useMock();
  const chosen = (s.scratch["mg.shloka"] as string) ?? DEFAULT_SHLOKA;
  // the "gate-failed" state (mock bar) shows a shloka the gate stopped
  const slug = SHLOKAS[chosen] ? (state === "gate-failed" && shlokaNow(s.scratch, chosen).status !== "gate" ? GATE_SHLOKA : chosen) : DEFAULT_SHLOKA;
  const sh = SHLOKAS[slug];
  const now = shlokaNow(s.scratch, slug);
  const row = now.row;
  const mode = MODES.find((m) => m.id === row.mode)!;
  const gateValue = now.status === "gate" ? "Not passed" : now.status === "draft" || now.status === "back" ? `v${now.liveVersion} passed` : "Passed";
  const facts: { id: string; icon: IconName; label: string; value: string; good?: boolean }[] = [
    { id: "text", icon: "layers", label: "Version", value: `v${now.version}` },
    { id: "gate", icon: "shield", label: "Gate", value: gateValue, good: now.status !== "gate" },
    { id: "pass-mark", icon: mode.icon, label: "Mode", value: mode.label },
    { id: "pass-mark", icon: "sliders", label: "Pass mark", value: String(row.passMark) },
  ];
  const st = SHLOKA_STATUS[now.status];
  const tab = state === "gate-failed" ? "gate" : state;
  return (
    <>
      <PageHead title={sh.short} back={{ label: "Pujas and shlokas", onClick: () => go("catalogue", "shlokas") }}
        actions={<StatusBadge label={st.label} tone={st.tone} icon={st.icon} />} />
      <p className="mg-devname" lang="hi">{sh.hi}</p>
      <div className="mg-facts">
        {facts.map((f, i) => (
          <button key={i} type="button" className={`mg-factile${f.good ? " is-good" : ""}`} onClick={() => setState(f.id)}>
            <span className="k-iconcircle"><Icon name={f.icon} /></span>
            <span className="mg-factile__label">{f.label}</span>
            <strong>{f.value}</strong>
          </button>
        ))}
      </div>
      <div className="mg-tabs">
        <Tabs label="Shloka" tabs={SHLOKA_TABS.map((x) => ({ id: x.id, label: x.label }))} value={tab} onChange={setState} />
      </div>
      {tab === "text" && <TextTab key={slug} now={now} onReference={() => setState("reference")} />}
      {tab === "variants" && <ReadingsTab key={slug} slug={slug} />}
      {tab === "reference" && <ReferenceTab key={slug} now={now} />}
      {tab === "gate" && <GateTab now={now} onReference={() => setState("reference")} />}
      {tab === "pass-mark" && <PassMarkTab key={slug} initialMode={row.mode} initialMark={row.passMark} />}
      {tab === "history" && <section className="oc-card"><HistoryList items={shlokaHistory(s.scratch, slug)} /></section>}
    </>
  );
}

function TextTab({ now, onReference }: { now: ShlokaNow; onReference: () => void }) {
  const s = useMock();
  const me = SIGNED_IN[s.role].name;
  const row = now.row;
  const [v, setV] = useState(now.version);
  const [editing, setEditing] = useState(false);
  // this shloka's own versions, newest first
  const versions = Array.from({ length: now.version }, (_, k) => now.version - k).map((n) => {
    const newest = n === now.version;
    const word = newest ? VERSION_WORD[now.status] : n === now.liveVersion ? "Approved" : "Replaced";
    const when = newest && row.draftOn ? row.draftOn : newest ? row.approvedOn : n === 1 ? "2 Nov 2026, 18:45" : row.approvedOn;
    return { n, word, when: fmtDay(parseWhen(when)) + " 2026", locked: word === "Approved" || word === "Replaced" };
  });
  const ver = versions.find((x) => x.n === v) ?? versions[0];
  const newest = ver.n === now.version;
  const canSend = newest && (now.status === "draft" || now.status === "back");
  const send = () => {
    setScratch(`mg.sent.${row.slug}`, { by: me, t: stamp() } satisfies SentFact);
    if (now.status === "back") { setScratch(`mg.decided.${now.itemId}`, undefined); setScratch(`mg.note.${now.itemId}`, undefined); }
  };
  return (
    <div className="mg-split">
      <ul className="mg-versions" aria-label="Versions">
        {versions.map((x) => (
          <li key={x.n}>
            <button type="button" className={x.n === ver.n ? "is-on" : ""} aria-pressed={x.n === ver.n} onClick={() => setV(x.n)}>
              <span className="mg-versions__n">v{x.n}</span>
              <span className="mg-versions__text">
                <strong>{x.word}</strong>
                <small>{x.when}</small>
              </span>
              <Icon name={x.locked ? "lock" : "edit"} size={20} />
            </button>
          </li>
        ))}
      </ul>
      <section className="oc-card mg-textcard">
        <div className={editing ? "mg-editing" : undefined}><TextStandIn slug={row.slug} large locked={ver.locked} caption={`Version ${ver.n}`} /></div>
        {ver.locked ? (
          <Note icon="lock">{ver.word === "Replaced" ? `Replaced by version ${now.liveVersion}. Kept for the record.`
            : now.verdict === "approved" && newest ? "Approved by the expert and locked. Make a new version to change the text."
              : "Approved versions are read-only. Make a new version to change the text."}</Note>
        ) : now.status === "expert" ? (
          <Note icon="star">{now.sent ? `Sent to the expert ${fmtWhen(now.sent.t).toLowerCase()}. It waits in his queue.` : "With the expert. It waits in his queue."}</Note>
        ) : now.status === "gate" ? (
          <>
            <Note icon="alert">{now.askedRec ? "A new recording is asked for. The gate runs again on it." : gateLine(now)}</Note>
            {!now.askedRec && <div className="mg-actions"><Button variant="primary" label="Open Reference" iconEnd="forward" onClick={onReference} /></div>}
          </>
        ) : editing ? (
          <div className="mg-actions">
            <Button variant="primary" icon="check" label="Save the draft" onClick={() => setEditing(false)} />
            <Button variant="link" label="Cancel" onClick={() => setEditing(false)} />
            <span className="oc-muted">Tap a line to change its words.</span>
          </div>
        ) : canSend ? (
          <>
            {now.status === "back" && <Note icon="back">{now.note ? `The expert's note: ${now.note}` : "The expert sent it back."}</Note>}
            <div className="mg-actions">
              <Button variant="primary" icon="star" label={now.status === "back" ? "Send again" : "Send to the expert"} onClick={send} />
              <Button variant="secondary" icon="edit" label="Edit text" onClick={() => setEditing(true)} />
              {row.draftNote && <span className="oc-muted">{row.draftNote}</span>}
            </div>
          </>
        ) : null}
      </section>
    </div>
  );
}

function ReadingsTab({ slug }: { slug: string }) {
  const s = useMock();
  const me = SIGNED_IN[s.role].name;
  const added = addedReadings(s.scratch, slug);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("Marathi pronunciation");
  const [region, setRegion] = useState("Maharashtra, Goa");
  const [err, setErr] = useState("");
  const status = (r: Reading) => {
    const v = s.scratch[`mg.decided.x-reading-${r.id}`] as string | undefined;
    return v === "approved" ? "approved" : v === "sent-back" ? "sent-back" : r.status;
  };
  const send = () => {
    if (!name.trim() || !region.trim()) { setErr("Give the reading a name and a region."); return; }
    const all = addedReadings(s.scratch);
    const r: Reading = { id: `${slug}:n${all.length + 1}`, slug, name: name.trim(), region: region.trim(), status: "expert", lines: [90, 76, 86, 62], author: me, t: stamp() };
    setScratch("mg.readings", [...all, r]);
    setAdding(false); setErr("");
  };
  const all = [...baseReadings(slug), ...added].map((r) => ({ ...r, st: status(r) }));
  return (
    <>
      <ul className="mg-readings">
        {all.map((r) => {
          // a reading waits for the expert's own recording, then for the gate on it
          const rec = s.scratch[`mg.rec.x-reading-${r.id}`] === "done";
          const label = r.st === "approved" ? "Approved · gate passed" : r.st === "sent-back" ? "Sent back" : rec ? "Gate passed · expert to approve" : "Waiting for the expert's recording";
          return (
            <li key={r.id} className="oc-card">
              <div className="mg-readings__top">
                <span className="k-iconcircle"><Icon name="wave" /></span>
                <span className="mg-row__main"><strong>{r.name}</strong><span className="oc-muted">{r.region}</span></span>
                <StatusBadge label={label} tone={r.st === "approved" ? "good" : r.st === "sent-back" ? "attention" : "waiting"} icon={r.st === "approved" ? "check" : r.st === "sent-back" ? "back" : rec ? "shield" : "mic"} />
              </div>
              <div className="mg-text__lines is-small" aria-hidden="true">
                {r.lines.map((w, i) => <span key={i} className="mg-text__line"><i style={{ width: `${w}%` }} /></span>)}
              </div>
            </li>
          );
        })}
      </ul>
      {adding ? (
        <section className="oc-card mg-addreading" aria-label="Add a reading">
          <h2 className="mg-h2"><Icon name="wave" size={22} />New reading of {shortName(slug)}</h2>
          <label className="oc-field">Name
            <input className="oc-input" value={name} onChange={(e) => setName(e.target.value)} />
          </label>
          <label className="oc-field">Where it is heard
            <input className="oc-input" value={region} onChange={(e) => setRegion(e.target.value)} />
          </label>
          <div className="mg-text__lines is-small" aria-label="Its text">
            {[90, 76, 86, 62].map((w, i) => <span key={i} className="mg-text__line"><i style={{ width: `${w}%` }} /></span>)}
          </div>
          <p className="oc-muted"><Icon name="mic" size={18} /> The expert records it first; it goes live only if the gate passes on his recording.</p>
          {err && <p className="oc-error" role="alert">{err}</p>}
          <div className="mg-actions">
            <Button variant="primary" icon="star" label="Send to the expert" onClick={send} />
            <Button variant="link" label="Cancel" onClick={() => { setAdding(false); setErr(""); }} />
          </div>
        </section>
      ) : (
        <div className="mg-actions">
          <Button variant="primary" icon="plus" label="Add a reading" onClick={() => setAdding(true)} />
          <span className="oc-muted">{added.some((r) => status(r) === "expert") ? "Sent readings wait in the expert's queue." : "The score uses the closest reading."}</span>
        </div>
      )}
    </>
  );
}

function ReferenceTab({ now }: { now: ShlokaNow }) {
  const s = useMock();
  const row = now.row;
  const stopped = now.status === "gate";
  const asked = now.askedRec;
  const forVersion = stopped || now.status === "expert" ? now.version : now.liveVersion;
  const on = stopped || now.status === "expert" ? row.draftOn : now.verdict === "approved" ? undefined : row.approvedOn;
  const line = `Expert · ${on ? fmtDay(parseWhen(on)) + " 2026" : "today"} · for version ${forVersion}${stopped ? ` · scored ${row.gate.reference}` : ""}`;
  return (
    <section className="oc-card mg-ref">
      <div className="mg-ref__who">
        <Avatar name={EXPERT_NAME} size={56} />
        <span className="mg-row__main"><strong>{EXPERT_NAME}</strong><span className="oc-muted">{line}</span></span>
      </div>
      <Player seconds={40 + (row.slug.length % 20)} big label="Play reference" />
      {stopped && !asked && <Note icon="alert">{gateLine(now)}</Note>}
      <div className="mg-actions">
        <Button variant={stopped && !asked ? "primary" : "small"} icon={asked ? "check" : "mic"} label={asked ? "New recording asked for" : "Ask for a new recording"}
          disabled={asked} onClick={() => setScratch(`mg.askrec.${row.slug}`, { by: SIGNED_IN[s.role].name, t: stamp() } satisfies SentFact)} />
      </div>
    </section>
  );
}

function GateTab({ now, onReference }: { now: ShlokaNow; onReference: () => void }) {
  const row = now.row;
  const failed = now.status === "gate";
  const top = Math.max(...row.gate.controls.map((c) => c.score));
  const checked = failed || now.status === "expert" || now.status === "live" ? now.version : now.liveVersion;
  const banner = failed
    ? now.askedRec
      ? { title: "New recording asked for", line: `The gate runs again on the expert's new recording of version ${now.version}.` }
      : { title: `Gate stopped version ${now.version}`, line: gateLine(now) }
    : now.status === "live" ? { title: "Both checks passed", line: `Version ${now.version} is live.` }
      : now.status === "expert" ? { title: "Both checks passed", line: `Version ${now.version} goes live once the expert approves it.` }
        : now.status === "back" ? { title: `Version ${now.liveVersion} passed both checks`, line: `The expert sent version ${now.version} back. It is checked again once he records it.` }
          : { title: `Version ${now.liveVersion} passed both checks`, line: `Version ${now.version} is checked once the expert records it.` };
  return (
    <>
      <div className="mg-gate">
        <section className="oc-card mg-gatecard">
          <Gauge value={row.gate.reference} pass={!failed} mark={90} />
          <div>
            <strong className="mg-gatecard__title">Expert's recording, v{checked}</strong>
            <p className={`mg-gatecard__rule${failed ? " is-failed" : ""}`}><Icon name={failed ? "alert" : "check"} size={18} />Needs 90 or more</p>
          </div>
        </section>
        <section className="oc-card mg-gatecard">
          <Gauge value={top} pass mark={40} />
          <div>
            <strong className="mg-gatecard__title">Other shlokas</strong>
            <p className="mg-gatecard__rule"><Icon name="check" size={18} />Each under 40</p>
          </div>
          <ul className="mg-controls">
            {row.gate.controls.map((c) => (
              <li key={c.slug}><span>{shortName(c.slug)}</span><i><b style={{ width: `${c.score}%` }} /></i><strong>{c.score}</strong></li>
            ))}
          </ul>
        </section>
      </div>
      <div className={`k-banner mg-gatebanner${failed ? " is-failed" : ""}`}>
        <span className="mg-gatebanner__icon"><Icon name={failed ? "alert" : "shield"} size={28} /></span>
        <div className="k-grow"><strong className="k-banner__title">{banner.title}</strong><p className="k-banner__muted">{banner.line}</p></div>
        {failed && !now.askedRec && <Button variant="primary" label="Open Reference" iconEnd="forward" onClick={onReference} />}
      </div>
    </>
  );
}

/** One shloka's history, newest first by its real time. */
function shlokaHistory(sc: Scratch, slug: string) {
  const now = shlokaNow(sc, slug);
  const row = now.row;
  const items: { t: number; who: string; what: string; badge?: string; tone?: "good" | "waiting" | "neutral" | "attention"; note?: string }[] = [];
  const v1 = parseWhen("2 Nov 2026, 18:45");
  items.push({ t: v1 - 25 * 60_000, who: EXPERT_NAME, what: "Recorded the reference for version 1", badge: "Recording", tone: "neutral" });
  items.push({ t: v1, who: EXPERT_NAME, what: "Approved version 1", badge: "Approved", tone: "good" });
  if (row.version === 2 && row.status === "live") {
    items.push({ t: parseWhen("12 Nov 2026, 10:00"), who: "Kavita Rao", what: "Made version 2", badge: "Version", tone: "neutral" });
    items.push({ t: parseWhen(row.approvedOn), who: EXPERT_NAME, what: "Approved version 2", badge: "Approved", tone: "good" });
  }
  if (row.draftOn) {
    const t = parseWhen(row.draftOn);
    items.push({ t, who: row.draftBy ?? "Kavita Rao", what: `Made version 2${row.draftNote ? ` (${row.draftNote.toLowerCase()})` : ""}`, badge: "Version", tone: "neutral" });
    if (row.status === "expert" || row.status === "gate") items.push({ t: t + 30 * 60_000, who: row.draftBy ?? "Kavita Rao", what: "Sent version 2 to the expert", badge: "Sent", tone: "waiting" });
    if (row.status === "gate") items.push({ t: t + 26 * 3600_000, who: "Publish gate", what: `Stopped version 2: the expert's recording scored ${row.gate.reference} (needs 90)`, badge: "Gate", tone: "attention" });
  }
  if (slug === "mahamrityunjaya") items.push({ t: parseWhen("20 Nov 2026, 11:02"), who: "Nisha Verma", what: "Pass mark 80 → 82", badge: "Pass mark", tone: "waiting", note: "Reason: calibration review." });
  if (now.sent) items.push({ t: now.sent.t, who: now.sent.by, what: `Sent version ${now.version} to the expert`, badge: "Sent", tone: "waiting" });
  const asked = sc[`mg.askrec.${slug}`] as SentFact | undefined;
  if (asked) items.push({ t: asked.t, who: asked.by, what: "Asked the expert for a new recording", badge: "Recording", tone: "waiting" });
  const decided = sc[`mg.decidedAt.${now.itemId}`] as SentFact | undefined;
  if (decided && now.verdict) items.push({ t: decided.t, who: decided.by, what: now.verdict === "approved" ? `Approved version ${now.version}` : `Sent version ${now.version} back`, badge: now.verdict === "approved" ? "Approved" : "Sent back", tone: now.verdict === "approved" ? "good" : "attention", note: now.note || undefined });
  for (const r of addedReadings(sc, slug)) {
    items.push({ t: r.t ?? 0, who: r.author ?? "Kavita Rao", what: `Added a reading: ${r.name}`, badge: "Reading", tone: "waiting" });
    const d = sc[`mg.decidedAt.x-reading-${r.id}`] as SentFact | undefined;
    const verdict = sc[`mg.decided.x-reading-${r.id}`] as string | undefined;
    if (d && verdict) items.push({ t: d.t, who: d.by, what: `${verdict === "approved" ? "Approved" : "Sent back"} the reading: ${r.name}`, badge: verdict === "approved" ? "Approved" : "Sent back", tone: verdict === "approved" ? "good" : "attention" });
  }
  return items.sort((a, b) => b.t - a.t).map((x) => ({ ...x, when: fmtWhen(x.t) }));
}

function PassMarkTab({ initialMode, initialMark }: { initialMode: Mode; initialMark: number }) {
  const s = useMock();
  const isSuper = s.role === "super";
  const [mark, setMark] = useState(initialMark);
  const [mode, setMode] = useState<Mode>(initialMode);
  const [reason, setReason] = useState("");
  const [saved, setSaved] = useState(false);
  const [err, setErr] = useState("");
  const changed = mark !== initialMark || mode !== initialMode;
  const save = () => {
    if (!reason.trim()) { setErr("Write a short reason. It goes in the audit log."); return; }
    setErr(""); setSaved(true);
  };
  return (
    <>
      <div className={`mg-super${isSuper ? "" : " is-locked"}`}>
        <Icon name="lock" size={20} />
        <span>{isSuper ? "Super admin only. Every change is recorded." : "Only a super admin can change these."}</span>
      </div>
      <div className="mg-pm">
        <section className="oc-card mg-pm__mark">
          <h2 className="mg-h2"><Icon name="sliders" size={22} />Pass mark</h2>
          <div className="mg-stepper">
            <IconButton icon="minus" variant="outline" label="Lower the pass mark" disabled={!isSuper || mark <= 60} onClick={() => { setMark(mark - 1); setSaved(false); }} />
            <Gauge value={mark} pass={false} size={132} />
            <IconButton icon="plus" variant="outline" label="Raise the pass mark" disabled={!isSuper || mark >= 95} onClick={() => { setMark(mark + 1); setSaved(false); }} />
          </div>
          <p className="oc-muted mg-center">80 is the calibrated point.</p>
        </section>
        <section className="oc-card mg-pm__mode">
          <h2 className="mg-h2"><Icon name="scale" size={22} />Scoring mode</h2>
          <Segmented label="Scoring mode" value={mode} disabled={!isSuper} onChange={(m) => { setMode(m); setSaved(false); }}
            options={MODES.map((m) => ({ ...m, off: m.id === "auto", badge: m.id === "auto" ? <span className="mg-seg__need"><i><b style={{ width: "32%" }} /></i>64 of 200 labelled</span> : undefined }))} />
        </section>
      </div>
      {isSuper && (
        <section className="oc-card mg-pm__save">
          <label className="oc-field">Reason
            <input className="oc-input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Why this change?" />
          </label>
          {err && <p className="oc-error" role="alert">{err}</p>}
          <Button variant="primary" icon={saved ? "check" : undefined} label={saved ? "Saved" : "Save change"} labels={["Save change", "Saved"]} disabled={!changed && !saved} onClick={save} />
        </section>
      )}
    </>
  );
}
