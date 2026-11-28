// About package (builder: about). Sign-up steps 1-5 in the kit's StepShell: name and photo;
// experience and spoken languages; tradition (dharma above sampradaya, then shakha, gotra, guru);
// education with an optional certificate photo; a short intro typed or dictated, with an optional
// 30-second video. One small group per screen, pictures before words, one gold button.
import { useEffect, useRef, useState } from "react";
import type { ScreenProps } from "../../mock/registry";
import {
  Button, CameraFrame, Icon, IconButton, Input, Notice, RecChip, Sheet, StepShell, TextArea,
} from "../../kit";
import { DocArt } from "../../art";
import { useT, pick } from "../../i18n";
import { getState, setScratch, useMock, usePlatform } from "../../mock/store";
import { flowStep } from "../../data/flow";
import { RAMESH } from "../../data/pandits";
import { stepNumber, TOTAL_STEPS, nextAfter, backFrom } from "../shared/flow";
import {
  YEARS, SPOKEN, COMMON_SPOKEN, DHARMAS, SAMPRADAYAS, SHAKHAS, COMMON_SHAKHAS, GOTRAS, COMMON_GOTRAS,
  GURUS, COMMON_GURUS, EDUCATION, type DharmaId,
} from "./data";
import { useSave, SaveFooter, Q, PickTile, PickerRow, PickerSheet, valueLabel, optionPic } from "./parts";
import { AboutPic, SamplePortrait, Paper } from "./pictures";
import "./about.css";

// ---------------------------------------------------------------- shared

/**
 * The screen's values. A named state (the mock bar, the hook) loads that state's sample values.
 * The default state shows what the pandit saved before (kept in the store's scratch), or the
 * filled sample when he is already past this step (opened again from Profile), or empty.
 */
// A model handed across a state change that only closes a sheet (tradition: picker -> fix), so what the
// pandit picked in the sheet stays on screen.
let carried: { id: string; m: unknown } | null = null;

function useModel<M>(id: string, state: string, states: string[], doneState: string, preset: (s: string) => M) {
  const init = (): M => {
    if (carried && carried.id === id) { const c = carried.m as M; carried = null; return c; }
    if (state !== states[0]) return preset(state);
    const s = getState();
    const saved = s.scratch[`about.${id}`] as M | undefined;
    if (saved) return saved;
    return s.flowIndex >= stepNumber(id) ? preset(doneState) : preset(states[0]);
  };
  const [m, setM] = useState<M>(init);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { setM(init()); }, [state]);
  return [m, setM] as const;
}

function useStep(id: string) {
  return {
    step: stepNumber(id),
    title: pick(flowStep(id)?.title),
    back: () => backFrom(id),
  };
}

const plainName = () => pick(RAMESH.name).replace(/^Pt\.\s*|^पं\.\s*/, "");

// ---------------------------------------------------------------- 1. name and photo

type NameM = { photo: boolean; name: string; d: string; mo: string; y: string; gender: string; errors: boolean };
const NAME_STATES = ["empty", "filled", "error", "saved"];

export function NamePhoto({ state }: ScreenProps) {
  const t = useT();
  useMock();
  const { step, title, back } = useStep("name-photo");
  const [m, setM] = useModel<NameM>("name-photo", state, NAME_STATES, "filled", (s) =>
    s === "filled" || s === "saved"
      ? { photo: true, name: plainName(), d: "05", mo: "11", y: "1978", gender: "man", errors: false }
      : { photo: false, name: "", d: "", mo: "", y: "", gender: "", errors: s === "error" });
  const [sheet, setSheet] = useState(false);
  const { platform } = usePlatform();
  const save = useSave(state === "saved" ? "saved" : "idle", () => { setScratch("about.name-photo", { ...m, errors: false }); nextAfter("name-photo"); });
  const set = (p: Partial<NameM>) => { save.touch(); setM((x) => ({ ...x, ...p })); };

  const nameErr = m.errors && !m.name.trim();
  const dobErr = m.errors && !(m.d && m.mo && m.y.length === 4);
  const onSave = () => { if (!m.name.trim() || !(m.d && m.mo && m.y.length === 4)) { set({ errors: true }); return; } save.save(); };
  const digits = (v: string, n: number) => v.replace(/\D/g, "").slice(0, n);

  return (
    <StepShell sticky step={step} total={TOTAL_STEPS} title={title} onBack={back}
      footer={<SaveFooter phase={save.phase} onSave={onSave} error={nameErr || dobErr ? t("about.fixMarked") : undefined} />}>
      <div className="about-cols is-photo">
      <div className="about-col">
      <button type="button" className={`about-photo${m.photo ? " is-set" : ""}`} onClick={() => setSheet(true)}>
        <span className="about-photo__circle">
          <span className="about-photo__img">{m.photo ? <SamplePortrait /> : <Icon name="user" size={64} />}</span>
          <span className="about-photo__badge" aria-hidden="true"><Icon name="camera" size={22} /></span>
        </span>
        <span className="about-photo__label">{m.photo ? t("about.photo.change") : t("about.photo.add")}</span>
      </button>
      </div>
      <div className="about-col">

      <Input label={t("about.name.label")} icon="user" value={m.name} placeholder={t("about.name.ph")} autoComplete="name"
        error={nameErr ? t("about.name.err") : undefined} onChange={(e) => set({ name: e.target.value })} />

      <fieldset className={`about-dob${dobErr ? " has-error" : ""}`}>
        <legend className="k-field__label">{t("about.dob.label")}</legend>
        <div className="about-dob__row">
          <span className="k-iconcircle" aria-hidden="true"><Icon name="calendar" size={22} /></span>
          <input className="k-input" inputMode="numeric" aria-label={t("about.dob.day")} placeholder={t("about.dob.day")} value={m.d} aria-invalid={dobErr && !m.d ? true : undefined} onChange={(e) => set({ d: digits(e.target.value, 2) })} />
          <input className="k-input" inputMode="numeric" aria-label={t("about.dob.month")} placeholder={t("about.dob.month")} value={m.mo} aria-invalid={dobErr && !m.mo ? true : undefined} onChange={(e) => set({ mo: digits(e.target.value, 2) })} />
          <input className="k-input is-year" inputMode="numeric" aria-label={t("about.dob.year")} placeholder={t("about.dob.year")} value={m.y} aria-invalid={dobErr && m.y.length !== 4 ? true : undefined} onChange={(e) => set({ y: digits(e.target.value, 4) })} />
        </div>
        {dobErr && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{t("about.dob.err")}</p>}
      </fieldset>

      <div className="about-group" role="radiogroup" aria-labelledby="about-gender">
        <p className="k-field__label" id="about-gender">{t("about.gender.label")}</p>
        <div className="about-tiles is-three">
          {(["man", "woman", "other"] as const).map((g) => (
            <PickTile key={g} pic={<AboutPic kind={g} size={52} />} label={t(`about.gender.${g}`)} on={m.gender === g} onClick={() => set({ gender: g })} />
          ))}
        </div>
      </div>
      </div>
      </div>

      <Sheet open={sheet} onClose={() => setSheet(false)} title={t("about.photo.sheet")}>
        {/* the apps open the phone's camera or its gallery (Photos on iPhone); the website opens the
            browser's own file picker, which on a phone also offers the camera */}
        {platform === "website" ? (
          <div className="about-tiles is-one">
            <PickTile pic={<span className="k-iconcircle k-iconcircle--lg"><Icon name="upload" size={30} /></span>} label={t("about.photo.file")} on={false}
              onClick={() => { set({ photo: true }); setSheet(false); }} />
          </div>
        ) : (
          <div className="about-tiles is-two">
            <PickTile pic={<span className="k-iconcircle k-iconcircle--lg"><Icon name="camera" size={30} /></span>} label={t("about.photo.take")} on={false}
              onClick={() => { set({ photo: true }); setSheet(false); }} />
            <PickTile pic={<span className="k-iconcircle k-iconcircle--lg"><Icon name="upload" size={30} /></span>} label={t(platform === "ios" ? "about.photo.photos" : "about.photo.gallery")} on={false}
              onClick={() => { set({ photo: true }); setSheet(false); }} />
          </div>
        )}
        {m.photo && (
          <div className="about-sheet__foot">
            <Button variant="link" label={t("about.remove")} icon="trash" onClick={() => { set({ photo: false }); setSheet(false); }} />
          </div>
        )}
      </Sheet>
    </StepShell>
  );
}

// ---------------------------------------------------------------- 2. experience and languages

type ExpM = { years: string; langs: string[]; more: boolean; errors: boolean };
const EXP_STATES = ["empty", "chosen", "error", "saved"];

export function Experience({ state }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const { step, title, back } = useStep("experience");
  const ui = SPOKEN.some((l) => l.code === s.lang) ? s.lang : "hi";
  const [m, setM] = useModel<ExpM>("experience", state, EXP_STATES, "chosen", (st) =>
    st === "chosen" || st === "saved" ? { years: "11-20", langs: ["hi", "sa", "en"], more: false, errors: false }
      : st === "error" ? { years: "", langs: [], more: false, errors: true }
        : { years: "", langs: [ui], more: false, errors: false });
  const save = useSave(state === "saved" ? "saved" : "idle", () => { setScratch("about.experience", { ...m, errors: false, more: false }); nextAfter("experience"); });
  // an untouched empty step follows the app's language: the spoken languages start with it chosen
  useEffect(() => {
    setM((x) => (!x.years && !x.errors && x.langs.length === 1 && x.langs[0] !== ui && !getState().scratch["about.experience"] ? { ...x, langs: [ui] } : x));
  }, [ui]); // eslint-disable-line react-hooks/exhaustive-deps
  const set = (p: Partial<ExpM>) => { save.touch(); setM((x) => ({ ...x, ...p })); };

  const yearsErr = m.errors && !m.years;
  const langsErr = m.errors && m.langs.length === 0;
  const onSave = () => { if (!m.years || !m.langs.length) { set({ errors: true }); return; } save.save(); };

  const common = Array.from(new Set([ui, ...COMMON_SPOKEN])).slice(0, 5);
  const shown = m.more ? SPOKEN : SPOKEN.filter((l) => common.includes(l.code) || m.langs.includes(l.code));
  const toggle = (code: string) => set({ langs: m.langs.includes(code) ? m.langs.filter((c) => c !== code) : [...m.langs, code] });

  return (
    <StepShell sticky step={step} total={TOTAL_STEPS} title={title} onBack={back}
      footer={<SaveFooter phase={save.phase} onSave={onSave} error={yearsErr || langsErr ? t("about.fixMarked") : undefined} />}>
      <div className="about-group">
        <Q icon="diya" label={t("about.years.label")} id="about-years" attention={yearsErr} />
        <div className="about-years" role="radiogroup" aria-labelledby="about-years">
          {YEARS.map((y) => {
            const on = m.years === y.id;
            return (
              <button key={y.id} type="button" role="radio" aria-checked={on} className={`about-year${on ? " is-on" : ""}`} onClick={() => set({ years: y.id })}>
                {on && <span className="about-tile__tick" aria-hidden="true"><Icon name="check" size={16} /></span>}
                <b>{y.n}</b>
                <span>{t("about.years.unit")}</span>
              </button>
            );
          })}
        </div>
        {yearsErr && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{t("about.years.err")}</p>}
      </div>

      <div className="about-group">
        <Q icon="chat" label={t("about.langs.label")} id="about-langs" attention={langsErr} />
        <div className="about-tiles is-langs" role="group" aria-labelledby="about-langs">
          {shown.map((l) => {
            const gloss = pick(l.name);
            return (
              <PickTile key={l.code} role="checkbox" label={l.own} lang={l.code} sub={gloss !== l.own ? gloss : undefined}
                on={m.langs.includes(l.code)} onClick={() => toggle(l.code)} />
            );
          })}
          <button type="button" className="about-tile is-more" aria-expanded={m.more} onClick={() => setM((x) => ({ ...x, more: !x.more }))}>
            <span className="about-tile__pic"><Icon name={m.more ? "minus" : "plus"} size={24} /></span>
            <span className="about-tile__label">{m.more ? t("about.langs.fewer") : t("about.langs.more")}</span>
          </button>
        </div>
        {langsErr && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{t("about.langs.err")}</p>}
      </div>
    </StepShell>
  );
}

// ---------------------------------------------------------------- 3. tradition

type Sheetname = "" | "shakha" | "gotra" | "guru";
type TradM = { dharma: DharmaId | ""; samp: string; shakha: string; gotra: string; guru: string; errors: boolean };
const TRAD_STATES = ["empty", "chosen", "fix", "picker", "error", "saved"];

export function Tradition({ state, setState: setScreen }: ScreenProps) {
  const t = useT();
  useMock();
  const { step, title, back } = useStep("tradition");
  const full: TradM = { dharma: "sanatan", samp: "smarta", shakha: "madhyandina", gotra: "bharadwaj", guru: "ssvv", errors: false };
  const [m, setM] = useModel<TradM>("tradition", state, TRAD_STATES, "chosen", (st) =>
    st === "chosen" || st === "saved" ? full
      : st === "fix" || st === "picker" ? { ...full, gotra: "" }
        // most pandits are Sanatan: it starts chosen, so the sampradaya pictures show straight away
        : { dharma: st === "error" ? "" : "sanatan", samp: "", shakha: "", gotra: "", guru: "", errors: st === "error" });
  const [sheet, setSheet] = useState<Sheetname>(state === "picker" ? "gotra" : "");
  useEffect(() => { setSheet(state === "picker" ? "gotra" : ""); }, [state]);
  const save = useSave(state === "saved" ? "saved" : "idle", () => { setScratch("about.tradition", { ...m, errors: false }); nextAfter("tradition"); });
  // the latest model, also when a pick and the sheet's close land in the same tick
  const latest = useRef(m);
  latest.current = m;
  const set = (p: Partial<TradM>) => { save.touch(); latest.current = { ...latest.current, ...p }; setM((x) => ({ ...x, ...p })); };

  const fix = state === "fix" || state === "picker";
  const dharmaErr = m.errors && !m.dharma;
  const sampErr = m.errors && !!m.dharma && !m.samp;
  const onSave = () => { if (!m.dharma || !m.samp) { set({ errors: true }); return; } save.save(); };
  const samps = m.dharma ? SAMPRADAYAS[m.dharma] : [];

  return (
    <StepShell sticky step={step} total={TOTAL_STEPS} title={title} onBack={back} wide
      footer={<SaveFooter phase={save.phase} onSave={onSave} error={dharmaErr || sampErr ? t("about.fixMarked") : undefined} />}>
      {fix && (
        <Notice title={t("about.fix.title")} tone="attention" icon="chat">
          <p>{t("about.fix.note")}</p>
          {!m.gotra && <Button variant="small" className="about-fixbtn" icon="plus" label={t("about.fix.cta")} onClick={() => setSheet("gotra")} />}
        </Notice>
      )}

      <div className="about-cols">
      <div className="about-col">
      <div className="about-group">
        <Q icon="flame" label={t("about.dharma.label")} id="about-dharma" attention={dharmaErr} />
        <div className="about-tiles is-four is-trad" role="radiogroup" aria-labelledby="about-dharma">
          {DHARMAS.map((d) => (
            <PickTile key={d.id} pic={<AboutPic kind={d.id} size={52} />} label={pick(d.name)} on={m.dharma === d.id}
              onClick={() => set(m.dharma === d.id ? {} : { dharma: d.id, samp: "" })} />
          ))}
        </div>
        {dharmaErr && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{t("about.dharma.err")}</p>}
      </div>

      {m.dharma && (
        <div className="about-group">
          <Q icon="lotus" label={t("about.samp.label")} id="about-samp" attention={sampErr} />
          <div className={`about-tiles is-trad ${samps.length === 4 ? "is-samp" : "is-three"}`} role="radiogroup" aria-labelledby="about-samp">
            {samps.map((x) => (
              <PickTile key={x.id} pic={<AboutPic kind={x.pic} size={48} />} label={pick(x.name)} on={m.samp === x.id} onClick={() => set({ samp: x.id })} />
            ))}
            <PickTile pic={<span className="about-unsure__pic"><Icon name="help" size={30} /></span>} label={t("about.notSure")} on={m.samp === "unsure"} onClick={() => set({ samp: "unsure" })} />
          </div>
          {sampErr && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{t("about.samp.err")}</p>}
        </div>
      )}

      </div>
      <div className="about-col">
      {m.dharma && (
        <div className="about-group">
          <Q icon="users" label={t("about.lineage")} />
          <div className="about-prows">
            <PickerRow icon="book" label={t("about.shakha.label")} value={valueLabel(m.shakha, SHAKHAS, t)} onClick={() => setSheet("shakha")} />
            <PickerRow icon="flame" label={t("about.gotra.label")} value={valueLabel(m.gotra, GOTRAS, t)} onClick={() => setSheet("gotra")}
              attention={fix && !m.gotra} badge={fix && !m.gotra ? t("about.fix.badge") : undefined} />
            <PickerRow icon="star" label={t("about.guru.label")} value={valueLabel(m.guru, GURUS, t)} onClick={() => setSheet("guru")} />
          </div>
        </div>
      )}
      </div>
      </div>

      <PickerSheet open={sheet === "shakha"} title={t("about.shakha.label")} list={SHAKHAS} common={COMMON_SHAKHAS} value={m.shakha}
        onPick={(v) => set({ shakha: v })} onClose={() => setSheet("")} />
      <PickerSheet open={sheet === "gotra"} title={t("about.gotra.label")} list={GOTRAS} common={COMMON_GOTRAS} value={m.gotra} allowAdd
        onPick={(v) => set({ gotra: v })}
        // the "picker" state is the fix state with the Gotra sheet open: closing it (system Back included)
        // returns to "fix", keeping what was picked
        onClose={() => { setSheet(""); if (state === "picker") { carried = { id: "tradition", m: latest.current }; setScreen("fix"); } }} />
      <PickerSheet open={sheet === "guru"} title={t("about.guru.label")} list={GURUS} common={COMMON_GURUS} value={m.guru} allowAdd
        onPick={(v) => set({ guru: v })} onClose={() => setSheet("")} />
    </StepShell>
  );
}

// ---------------------------------------------------------------- 4. education

type EduM = { edu: string; where: string; cert: "none" | "camera" | "done"; errors: boolean };
const EDU_STATES = ["empty", "chosen", "camera", "certificate", "error", "saved"];

export function Education({ state }: ScreenProps) {
  const t = useT();
  useMock();
  const { step, title, back } = useStep("education");
  const where = pick({ en: "Sampurnanand Sanskrit Vishwavidyalaya", hi: "सम्पूर्णानन्द संस्कृत विश्वविद्यालय" });
  const [m, setM] = useModel<EduM>("education", state, EDU_STATES, "certificate", (st) =>
    st === "chosen" ? { edu: "acharya", where, cert: "none", errors: false }
      : st === "camera" ? { edu: "acharya", where, cert: "camera", errors: false }
        : st === "certificate" || st === "saved" ? { edu: "acharya", where, cert: "done", errors: false }
          : { edu: "", where: "", cert: "none", errors: st === "error" });
  // the apps take the certificate photo with the phone's camera; the website opens the browser's file picker
  const byFile = usePlatform().platform === "website";
  const save = useSave(state === "saved" ? "saved" : "idle", () => { setScratch("about.education", { ...m, errors: false }); nextAfter("education"); });
  const set = (p: Partial<EduM>) => { save.touch(); setM((x) => ({ ...x, ...p })); };

  const eduErr = m.errors && !m.edu;
  const onSave = () => { if (!m.edu) { set({ errors: true }); return; } save.save(); };

  if (m.cert === "camera") {
    return (
      <StepShell sticky step={step} total={TOTAL_STEPS} title={t("about.cert.add")} onBack={() => set({ cert: "none" })}
        footer={<div className="k-actions">
          <Button variant="secondary" label={t("about.cancel")} onClick={() => set({ cert: "none" })} />
          <Button variant="primary" icon="camera" label={t("about.photo.take")} onClick={() => set({ cert: "done" })} />
        </div>}>
        <CameraFrame dim faceGuide={false} label={t("about.cert.add")}
          overlay={<><span className="about-docguide"><Paper /></span><span className="about-camhint">{t("about.cert.hint")}</span></>} />
      </StepShell>
    );
  }

  return (
    <StepShell sticky step={step} total={TOTAL_STEPS} title={title} onBack={back}
      footer={<SaveFooter phase={save.phase} onSave={onSave} error={eduErr ? t("about.fixMarked") : undefined} />}>
      <div className="about-group">
        <Q icon="book" label={t("about.edu.label")} id="about-edu" attention={eduErr} />
        <div className="about-tiles is-three is-edu" role="radiogroup" aria-labelledby="about-edu">
          {EDUCATION.map((o) => (
            <PickTile key={o.id} pic={o.icon ? <span className="k-iconcircle about-bigicon"><Icon name={o.icon} size={28} /></span> : optionPic(o)}
              label={pick(o.name)} on={m.edu === o.id} onClick={() => set({ edu: o.id })} />
          ))}
        </div>
        {eduErr && <p className="k-field__error" role="alert"><Icon name="info" size={18} />{t("about.edu.err")}</p>}
      </div>

      {m.edu && (
        <Input label={t("about.edu.where")} optional icon="pin" value={m.where} onChange={(e) => set({ where: e.target.value })} />
      )}

      {m.cert === "done" ? (
        <div className="about-added">
          <span className="about-added__thumb"><Paper small /></span>
          <span className="about-added__text"><Icon name="check" size={20} /><strong>{t("about.cert.done")}</strong></span>
          <span className="about-added__acts">
            <Button variant="small" icon={byFile ? "upload" : "camera"} label={byFile ? t("about.chooseAgain") : t("about.retake")}
              onClick={() => set({ cert: byFile ? "done" : "camera" })} />
            <IconButton icon="trash" label={t("about.remove")} variant="outline" onClick={() => set({ cert: "none" })} />
          </span>
        </div>
      ) : (
        <button type="button" className="about-addbtn" onClick={() => set({ cert: byFile ? "done" : "camera" })}>
          <DocArt kind="certificate" size={56} />
          <span className="about-addbtn__text"><strong>{t("about.cert.add")}</strong><small>{t("kit.optional")}</small></span>
          <span className="k-iconcircle"><Icon name={byFile ? "upload" : "camera"} size={22} /></span>
        </button>
      )}
    </StepShell>
  );
}

// ---------------------------------------------------------------- 5. intro

type IntroM = { text: string; mode: "idle" | "dictating" | "video"; video: boolean; errors: boolean };
const INTRO_STATES = ["empty", "typed", "dictating", "video", "video-added", "error", "saved"];
const MAX = 300;

export function Intro({ state }: ScreenProps) {
  const t = useT();
  useMock();
  const { step, title, back } = useStep("intro");
  const sample = pick(RAMESH.intro);
  const words = sample.split(" ");
  const partial = words.slice(0, Math.ceil(words.length * 0.55)).join(" ");
  const [m, setM] = useModel<IntroM>("intro", state, INTRO_STATES, "video-added", (st) =>
    st === "typed" ? { text: sample, mode: "idle", video: false, errors: false }
      : st === "dictating" ? { text: partial, mode: "dictating", video: false, errors: false }
        : st === "video" ? { text: sample, mode: "video", video: false, errors: false }
          : st === "video-added" || st === "saved" ? { text: sample, mode: "idle", video: true, errors: false }
            : { text: "", mode: "idle", video: false, errors: st === "error" });
  const save = useSave(state === "saved" ? "saved" : "idle", () => { setScratch("about.intro", { ...m, errors: false, mode: "idle" }); nextAfter("intro"); });
  const set = (p: Partial<IntroM>) => { save.touch(); setM((x) => ({ ...x, ...p })); };

  const err = m.errors && m.text.trim().length < 3;
  const onSave = () => { if (m.text.trim().length < 3) { set({ errors: true }); return; } save.save(); };
  const dictating = m.mode === "dictating";
  const mic = () => (dictating ? set({ mode: "idle", text: sample }) : set({ mode: "dictating", text: m.text || partial }));

  if (m.mode === "video") {
    return (
      <StepShell sticky step={step} total={TOTAL_STEPS} title={t("about.video.label")} onBack={() => set({ mode: "idle" })}
        footer={<div className="k-actions">
          <Button variant="secondary" label={t("about.cancel")} onClick={() => set({ mode: "idle" })} />
          <Button variant="primary" icon="stop" label={t("about.video.stop")} onClick={() => set({ mode: "idle", video: true })} />
        </div>}>
        <CameraFrame ring="recording" chip={<RecChip seconds={12} />} label={t("about.video.label")} />
        <div className="about-vbar" role="progressbar" aria-label={t("about.video.label")} aria-valuemin={0} aria-valuemax={30} aria-valuenow={12}>
          <span className="about-vbar__track"><i /></span>
          <span className="about-vbar__time">0:12 / 0:30</span>
        </div>
        <p className="about-vhint"><Icon name="info" size={20} />{t("about.video.hint")}</p>
      </StepShell>
    );
  }

  return (
    <StepShell sticky step={step} total={TOTAL_STEPS} title={title} onBack={back}
      footer={<SaveFooter phase={save.phase} onSave={onSave} error={err ? t("about.fixMarked") : undefined} />}>
      <div className="about-mic">
        <button type="button" className={`about-mic__btn${dictating ? " is-on" : ""}`} aria-pressed={dictating}
          aria-label={dictating ? t("about.intro.stopAria") : t("about.intro.micAria")} onClick={mic}>
          <span className="about-mic__rings" aria-hidden="true"><i /><i /></span>
          <Icon name={dictating ? "stop" : "mic"} size={44} />
        </button>
        <p className="about-mic__label" aria-hidden="true">
          <span className={dictating ? "" : "is-on"}>{t("about.intro.mic")}</span>
          <span className={dictating ? "is-on" : ""}>{t("about.intro.listening")}</span>
        </p>
        {/* the waveform's room is always kept, so nothing below moves when the mic is tapped */}
        <span className={`about-wave${dictating ? " is-on" : ""}`} aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></span>
      </div>

      <p className="k-or">{t("about.intro.or")}</p>

      <div className="about-introbox">
        <TextArea label={t("about.intro.label")} value={m.text} maxLength={MAX} rows={3} placeholder={t("about.intro.ph")}
          className={dictating ? "is-dictating" : ""} error={err ? t("about.intro.err") : undefined}
          onChange={(e) => set({ text: e.target.value, mode: "idle" })} />
        <span className="about-count" aria-hidden="true">{m.text.length} / {MAX}</span>
      </div>

      {m.video ? (
        <div className="about-added">
          <span className="about-added__thumb is-video"><SamplePortrait /><span className="about-added__play"><Icon name="play" size={20} /></span></span>
          <span className="about-added__text"><Icon name="check" size={20} /><strong>{t("about.video.added")}</strong><small>0:28</small></span>
          <span className="about-added__acts">
            <Button variant="small" icon="video" label={t("about.retake")} onClick={() => set({ mode: "video", video: false })} />
            <IconButton icon="trash" label={t("about.remove")} variant="outline" onClick={() => set({ video: false })} />
          </span>
        </div>
      ) : (
        <button type="button" className="about-addbtn" onClick={() => set({ mode: "video" })}>
          <span className="k-iconcircle about-bigicon"><Icon name="video" size={28} /></span>
          <span className="about-addbtn__text"><strong>{t("about.video.label")}</strong><small>{t("kit.optional")}</small></span>
          <span className="k-iconcircle"><Icon name="plus" size={22} /></span>
        </button>
      )}
    </StepShell>
  );
}
