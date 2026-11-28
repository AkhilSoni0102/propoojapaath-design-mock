// Festivals (dates per year and region), translations (strings beside English, overrides, the
// "wrong wording?" inbox) and media (how-to videos, voice clips, alert templates with SMS DLT state).
import { useState } from "react";
import type { ScreenProps } from "../../mock/registry";
import { PageHead, Tabs, Button, Icon, IconButton, Input, StatusBadge, Note, Toast, EmptyState } from "../../kit";
import { PujaArt } from "../../art";
import { FESTIVALS } from "../../data/festivals";
import { LANGUAGES } from "../../data/languages";
import { SIGNUP_FLOW } from "../../data/flow";
import { allKeys, tl, hasOwn } from "../../i18n";
import { FESTIVAL_ICON, FESTIVAL_PUJAS, REGIONS, TRADITIONS, DIWALI_DATES, FEEDBACK, REVIEWED, VIDEOS, VOICE_MISSING, ALERTS, DLT, dltState, type DltState } from "./data";
import { ArtDisc } from "./parts";
import "./manage.css";

/* ------------------------------ Festivals ------------------------------ */

export function Festivals({ state, setState }: ScreenProps) {
  const [year, setYear] = useState("2027");
  const [region, setRegion] = useState("All");
  if (state === "edit") return <FestivalEditor onBack={() => setState("default")} />;
  const list = FESTIVALS.filter((f) => region === "All" || f.regions.includes(region) || f.regions === "All India");
  const months = Array.from(new Set(list.map((f) => f.date.slice(0, 7))));
  return (
    <>
      <PageHead title="Festivals" actions={<Button variant="primary" icon="plus" label="Add a festival" onClick={() => setState("edit")} />} />
      <div className="mg-toolbar">
        <Tabs label="Year" tabs={[{ id: "2027", label: "2027" }, { id: "2028", label: "2028" }]} value={year} onChange={setYear} />
        <div className="mg-filter" role="group" aria-label="Region">
          {["All", "North", "South", "East", "West"].map((r) => (
            <button key={r} type="button" className={region === r ? "is-on" : ""} aria-pressed={region === r} onClick={() => setRegion(r)}><Icon name="map" size={20} />{r}</button>
          ))}
        </div>
      </div>
      {year === "2028" ? (
        <EmptyState icon="calendar" title="2028 dates not added yet" action={<Button variant="primary" icon="layers" label="Start from the 2027 list" onClick={() => setYear("2027")} />} />
      ) : (
        <div className="mg-months">
          {months.map((m) => (
            <section key={m}>
              <h2 className="mg-month">{new Date(m + "-01T00:00:00").toLocaleDateString("en-IN", { month: "long", year: "numeric" })}</h2>
              <ul className="mg-list">
                {list.filter((f) => f.date.startsWith(m)).map((f) => (
                  <li key={f.id}>
                    <button type="button" className="mg-row" onClick={() => setState("edit")}>
                      <span className="mg-date"><strong>{Number(f.date.slice(8))}</strong><small>{f.dateLabel.en.split(" ")[1]}</small></span>
                      <span className="k-iconcircle"><Icon name={FESTIVAL_ICON[f.icon] ?? "diya"} /></span>
                      <span className="mg-row__main"><strong>{f.name.en}</strong><span lang="hi" className="mg-row__hi">{f.name.hi}</span></span>
                      <span className="mg-row__facts">
                        <span className="mg-fact"><Icon name="map" size={18} />{f.regions}</span>
                        {FESTIVAL_PUJAS[f.id] ? <span className="mg-fact"><Icon name="lotus" size={18} />{FESTIVAL_PUJAS[f.id]}</span> : null}
                      </span>
                      <Icon name="chevron" size={22} className="mg-row__go" />
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

function FestivalEditor({ onBack }: { onBack: () => void }) {
  const f = FESTIVALS.find((x) => x.id === "diwali")!;
  const [regions, setRegions] = useState<string[]>(["All India"]);
  const [trads, setTrads] = useState<string[]>(["Sanatan", "Vaishnava", "Shakta"]);
  const [saved, setSaved] = useState(false);
  const toggle = (list: string[], v: string, set: (x: string[]) => void) => { set(list.includes(v) ? list.filter((x) => x !== v) : [...list, v]); setSaved(false); };
  return (
    <>
      <PageHead title={f.name.en} back={{ label: "Festivals", onClick: onBack }}
        actions={<Button variant="primary" icon={saved ? "check" : undefined} label={saved ? "Saved" : "Save"} labels={["Save", "Saved"]} onClick={() => setSaved(true)} />} />
      <div className="mg-edit">
        <section className="oc-card">
          <h2 className="mg-h2"><Icon name="globe" size={22} />Names</h2>
          <div className="mg-fields">
            <Input label="English" defaultValue={f.name.en} onChange={() => setSaved(false)} />
            <Input label="हिन्दी (Hindi)" lang="hi" defaultValue={f.name.hi} onChange={() => setSaved(false)} />
            <Input label="മലയാളം (Malayalam)" lang="ml" defaultValue={f.name.ml} onChange={() => setSaved(false)} />
          </div>
        </section>
        <section className="oc-card">
          <h2 className="mg-h2"><Icon name="calendar" size={22} />Dates</h2>
          <ul className="mg-dates">
            {DIWALI_DATES.map((d, i) => (
              <li key={i}>
                <span className="mg-year">{d.year}</span>
                <span className="mg-dates__region"><Icon name="map" size={18} />{d.region}</span>
                <strong>{d.date}</strong>
                <IconButton icon="edit" label={`Change ${d.year} ${d.region}`} onClick={() => setSaved(false)} />
              </li>
            ))}
          </ul>
          <Button variant="small" icon="plus" label="Add a date" onClick={() => setSaved(false)} />
        </section>
        <section className="oc-card">
          <h2 className="mg-h2"><Icon name="map" size={22} />Regions</h2>
          <div className="mg-filter" role="group" aria-label="Regions">
            {REGIONS.map((r) => <button key={r} type="button" className={regions.includes(r) ? "is-on" : ""} aria-pressed={regions.includes(r)} onClick={() => toggle(regions, r, setRegions)}>{regions.includes(r) && <Icon name="check" size={18} />}{r}</button>)}
          </div>
          <h2 className="mg-h2 mg-h2--gap"><Icon name="flame" size={22} />Traditions</h2>
          <div className="mg-filter" role="group" aria-label="Traditions">
            {TRADITIONS.map((r) => <button key={r} type="button" className={trads.includes(r) ? "is-on" : ""} aria-pressed={trads.includes(r)} onClick={() => toggle(trads, r, setTrads)}>{trads.includes(r) && <Icon name="check" size={18} />}{r}</button>)}
          </div>
        </section>
        <section className="oc-card">
          <h2 className="mg-h2"><Icon name="lotus" size={22} />Pujas on this day</h2>
          <div className="mg-pujarow">
            {["lakshmi-puja", "ganesh-puja"].map((p) => <ArtDisc key={p} size={64}><PujaArt slug={p} size={54} /></ArtDisc>)}
          </div>
        </section>
      </div>
    </>
  );
}

/* ------------------------------ Translations ------------------------------ */

/** Languages whose app wording is written so far; the others show "Not written yet". */
const WRITTEN_LANGS = ["hi", "ml"];

export function Translations({ state, setState }: ScreenProps) {
  const [open, setOpen] = useState(FEEDBACK.map((f) => f.id));
  const tabs = [{ id: "strings", label: "All wording" }, { id: "feedback", label: "Wrong wording?", count: open.length }];
  return (
    <>
      <PageHead title="Translations" />
      <Tabs label="Translations" tabs={tabs} value={state} onChange={setState} />
      {state === "feedback" ? <FeedbackInbox open={open} setOpen={setOpen} /> : <StringsTable />}
    </>
  );
}

function StringsTable() {
  const [lang, setLang] = useState("hi");
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [over, setOver] = useState<Record<string, string>>({ "hi::kit.next": "आगे बढ़ें" });
  const keys = allKeys().filter((k) => k.pkg === "kit" && !k.key.includes("{")).map((k) => k.key)
    .filter((k) => !/Aria|stepCount/.test(k))
    .filter((k) => !q || tl("en", k).toLowerCase().includes(q.toLowerCase())).slice(0, 12);
  const written = WRITTEN_LANGS.includes(lang);
  return (
    <>
      <Note icon="sunrise">Changes go live at once. No app update needed.</Note>
      <div className="mg-langpick" role="radiogroup" aria-label="Language">
        {LANGUAGES.filter((l) => l.code !== "en").map((l) => (
          <button key={l.code} type="button" role="radio" aria-checked={lang === l.code} className={lang === l.code ? "is-on" : ""} onClick={() => { setLang(l.code); setEditing(null); }}>
            <span lang={l.code} className="mg-langpick__name">{l.name}</span>
            <span className="mg-langpick__bar" aria-label={`${REVIEWED[l.code]}% checked by a person`}><i style={{ width: `${REVIEWED[l.code]}%` }} /></span>
            <small>{REVIEWED[l.code]}%</small>
          </button>
        ))}
      </div>
      <div className="mg-search">
        <Input label="Find wording" icon="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Type English words" />
      </div>
      {(

        <ul className="mg-strings">
          {keys.map((k) => {
            const id = `${lang}::${k}`;
            const value = over[id] ?? (written ? tl(lang, k) : "");
            const status = over[id] ? { label: "Changed here", tone: "waiting" as const, icon: "edit" as const } : !written ? { label: "Not written yet", tone: "neutral" as const, icon: "minus" as const } : hasOwn(k, lang) ? { label: "Checked", tone: "good" as const, icon: "check" as const } : { label: "AI draft", tone: "neutral" as const, icon: "info" as const };
            return (
              <li key={k} className="mg-string">
                <span className="mg-string__en">{tl("en", k)}</span>
                {editing === id ? (
                  <span className="mg-string__edit">
                    <input className="oc-input" lang={lang} value={draft} onChange={(e) => setDraft(e.target.value)} aria-label={`New wording for ${tl("en", k)}`} autoFocus />
                    <Button variant="primary" label="Save" onClick={() => { setOver({ ...over, [id]: draft }); setEditing(null); }} />
                  </span>
                ) : (
                  <span className="mg-string__tr" lang={lang}>{value || <span className="oc-muted" lang="en">Shown in English for now</span>}</span>
                )}
                <StatusBadge label={status.label} tone={status.tone} icon={status.icon} />
                {editing !== id && <IconButton icon="edit" label={`Change the wording for ${tl("en", k)}`} onClick={() => { setEditing(id); setDraft(value); }} />}
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}

function FeedbackInbox({ open, setOpen }: { open: string[]; setOpen: (x: string[]) => void }) {
  const [toast, setToast] = useState<string | null>(null);
  const items = FEEDBACK.filter((f) => open.includes(f.id));
  const close = (id: string, msg: string) => { setOpen(open.filter((x) => x !== id)); setToast(msg); };
  return (
    <>
      {!items.length ? <EmptyState icon="inbox" title="No wording to check" /> : (
        <ul className="mg-feedback">
          {items.map((f) => (
            <li key={f.id} className="oc-card">
              <div className="mg-feedback__head">
                <span className="k-iconcircle"><Icon name={f.icon} /></span>
                <strong>{f.screen}</strong>
                <span className="mg-langchip" lang={f.code}>{LANGUAGES.find((l) => l.code === f.code)?.name}</span>
                <span className="k-grow" />
                <span className="oc-muted">{f.from} · {f.when}</span>
              </div>
              <div className="mg-compare">
                <div className="mg-compare__now"><small>Now</small><span lang={f.code}>{f.now}</span></div>
                <Icon name="forward" size={24} className="mg-compare__arrow" />
                <div className="mg-compare__better"><small>Suggested</small><span lang={f.code}>{f.better}</span></div>
              </div>
              <div className="mg-actions">
                <Button variant="primary" icon="check" label="Use the suggestion" onClick={() => close(f.id, "Changed. Live now.")} />
                <Button variant="small" label="Keep as it is" onClick={() => close(f.id, "Kept as it is.")} />
              </div>
            </li>
          ))}
        </ul>
      )}
      <Toast message={toast} onDone={() => setToast(null)} />
    </>
  );
}

/* ------------------------------ Media ------------------------------ */

export function Media({ state, setState }: ScreenProps) {
  const tabs = [{ id: "videos", label: "How-to videos" }, { id: "voice", label: "Voice clips" }, { id: "alerts", label: "Alerts" }];
  const action = state === "videos" ? <Button variant="primary" icon="plus" label="Add a video" />
    : state === "voice" ? <Button variant="primary" icon="speaker" label="Make the missing clips" />
    : <Button variant="primary" icon="upload" label="Send texts for DLT" />;
  return (
    <>
      <PageHead title="Videos, voice, alerts" actions={action} />
      <Tabs label="Media" tabs={tabs} value={state} onChange={setState} />
      {state === "videos" && <Videos />}
      {state === "voice" && <Voice />}
      {state === "alerts" && <Alerts />}
    </>
  );
}

function Videos() {
  return (
    <ul className="mg-videos">
      {VIDEOS.map((v) => (
        <li key={v.id} className="oc-card mg-video">
          <div className="mg-video__thumb" aria-hidden="true">
            <span className="mg-video__icon"><Icon name={v.icon} size={34} /></span>
            <span className="mg-video__play"><Icon name="play" size={26} /></span>
            <span className="mg-video__len">{v.min}</span>
          </div>
          <strong>{v.title}</strong>
          <span className="mg-fact"><Icon name="browser" size={18} />{v.screen}</span>
          <span className="mg-dots" aria-label={`${v.langs} of 12 languages`}>
            {LANGUAGES.map((l, i) => <i key={l.code} className={i < v.langs ? "is-on" : ""} />)}
            <small>{v.langs} / 12</small>
          </span>
        </li>
      ))}
    </ul>
  );
}

const ALL_CODES = LANGUAGES.map((l) => l.code);

function Voice() {
  const steps = SIGNUP_FLOW.filter((s) => VOICE_MISSING[s.id] !== undefined);
  return (
    <div className="oc-tablewrap" role="region" aria-label="Voice clips per step and language" tabIndex={0}>
      <table className="oc-table mg-matrix">
        <thead>
          <tr><th>Step</th>{ALL_CODES.map((c) => <th key={c} className="mg-matrix__c">{c.toUpperCase()}</th>)}</tr>
        </thead>
        <tbody>
          {steps.map((s) => (
            <tr key={s.id}>
              <td><span className="mg-matrix__name"><Icon name="speaker" size={18} />{s.title.en}</span></td>
              {ALL_CODES.map((c) => {
                const missing = VOICE_MISSING[s.id].includes(c);
                return <td key={c} className="mg-matrix__c">{missing ? <span className="mg-tick is-no" role="img" aria-label="Missing" /> : <span className="mg-tick" role="img" aria-label="Ready"><Icon name="check" size={18} /></span>}</td>;
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const DLT_ICON_CLASS: Record<DltState, string> = { registered: "is-good", submitted: "is-wait", draft: "is-draft", later: "is-later" };

function Alerts() {
  return (
    <>
      <div className="mg-legend" aria-label="SMS registration">
        {(Object.keys(DLT) as DltState[]).map((k) => (
          <span key={k} className="mg-legend__item"><span className={`mg-dlt ${DLT_ICON_CLASS[k]}`}><Icon name={DLT[k].icon} size={16} /></span>{DLT[k].label}</span>
        ))}
      </div>
      <div className="oc-tablewrap" role="region" aria-label="Alert templates" tabIndex={0}>
        <table className="oc-table mg-matrix">
          <thead>
            <tr><th>Alert</th><th>Sent by</th>{ALL_CODES.map((c) => <th key={c} className="mg-matrix__c">{c.toUpperCase()}</th>)}</tr>
          </thead>
          <tbody>
            {ALERTS.map((a, i) => (
              <tr key={a.id}>
                <td><span className="mg-matrix__name"><span className="k-iconcircle"><Icon name={a.icon} size={20} /></span><span><strong>{a.name}</strong><small className="mg-matrix__id">{a.id}</small></span></span></td>
                <td><span className="mg-channels"><Icon name="bell" size={18} /><Icon name="chat" size={18} />{a.email && <Icon name="mail" size={18} />}</span></td>
                {ALL_CODES.map((c) => {
                  const st = dltState(i, c);
                  return <td key={c} className="mg-matrix__c"><span className={`mg-dlt ${DLT_ICON_CLASS[st]}`} role="img" aria-label={`${c}: ${DLT[st].label}`}><Icon name={DLT[st].icon} size={16} /></span></td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
