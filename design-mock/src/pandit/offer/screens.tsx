// Offer package (builder: offer). Sign-up steps 6-11, 13 and 14, all inside the StepShell.
// Every screen: a picture or icon first, a title of a few words, at most one short line, one obvious next step.
import type { ReactNode } from "react";
import type { ScreenProps } from "../../mock/registry";
import {
  StepShell, StepFooter, Button, Tile, Chips, Switch, Rows, Row, Notice, Empty, Input, Icon, IconButton,
  MapStandIn, StatusBadge, Card, useMotionTimer,
} from "../../kit";
import { PujaArt, PayArt, CategoryArt } from "../../art";
import { useT, pick, type Local } from "../../i18n";
import { useMock, setState as setMock } from "../../mock/store";
import { PUJAS, PUJA_CATEGORIES, pujaBySlug, type Puja } from "../../data/pujas";
import { FESTIVALS } from "../../data/festivals";
import { flowStep } from "../../data/flow";
import { stepNumber, TOTAL_STEPS, nextAfter, backFrom } from "../shared/flow";
import {
  useScreenPreset, scrollTop, HomeLockArt, AreaArt, FestivalArt, Label, PriceScale, Stepper, OnMark, WeekGrid,
  MonthCalendar, AnswerPair, shortDate, type Week, type Leave,
} from "./parts";
import "./offer.css";

const SAMPLE_PUJAS = ["satyanarayan-katha", "griha-pravesh", "ganesh-puja", "rudrabhishek"];
const titleOf = (screen: string) => pick(flowStep(screen)?.title);


// =============================================================================================
// 6. Choose pujas
export function ChoosePujas({ state, setState: setScreenState }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const [v, setV] = useScreenPreset(state, (st) => ({
    chosen: st === "some" ? SAMPLE_PUJAS : [] as string[], query: "", listening: false, error: false,
  }), setScreenState);

  const finishListening = () => { if (v.listening) setV((x) => ({ ...x, listening: false, query: t("offer.voiceSample") })); };
  useMotionTimer(finishListening, 1400, [v.listening], finishListening);

  const q = v.query.trim().toLowerCase();
  const match = (p: Puja) => !q || [p.name.en, p.name.hi, p.name.ml, p.slug].some((n) => n.toLowerCase().includes(q));
  const groups = PUJA_CATEGORIES.map((c) => ({ c, list: PUJAS.filter((p) => p.category === c.id && match(p)) })).filter((g) => g.list.length);

  const toggle = (slug: string) => setV((x) => ({ ...x, error: false, chosen: x.chosen.includes(slug) ? x.chosen.filter((y) => y !== slug) : [...x.chosen, slug] }));
  const save = () => {
    if (!v.chosen.length) { setV((x) => ({ ...x, error: true })); return; }
    const states = { ...s.pujaStates };
    for (const slug of v.chosen) states[slug] ??= "locked";
    setMock({ chosenPujas: [...v.chosen], pujaStates: states });
    nextAfter("choose-pujas");
  };
  const n = v.chosen.length;

  return (
    <StepShell sticky wide step={stepNumber("choose-pujas")} total={TOTAL_STEPS} title={titleOf("choose-pujas")}
        onBack={() => backFrom("choose-pujas")}
        footer={
          <>
            <p className={`offer-count${n ? " is-on" : ""}`} aria-live="polite">
              <span className="offer-count__pill"><Icon name="lotus" size={20} />{n ? t("offer.chosen", { n }) : t("offer.noneChosen")}</span>
            </p>
            <StepFooter onNext={save} error={v.error ? t("offer.chooseOne") : undefined} />
          </>
        }>
        <div className="offer-search">
          <span className="offer-search__icon" aria-hidden="true"><Icon name="search" size={22} /></span>
          <input className="offer-search__input" type="search" value={v.listening ? "" : v.query} placeholder={v.listening ? t("offer.listening") : t("offer.search")}
            aria-label={t("offer.search")} onChange={(e) => setV((x) => ({ ...x, query: e.target.value }))} />
          {v.query && !v.listening && <IconButton icon="close" label={t("offer.clear")} onClick={() => setV((x) => ({ ...x, query: "" }))} />}
          <button type="button" className={`offer-mic${v.listening ? " is-on" : ""}`} aria-pressed={v.listening} aria-label={t("offer.voice")}
            onClick={() => setV((x) => ({ ...x, listening: !x.listening }))}>
            <Icon name="mic" size={24} />
          </button>
        </div>

        {groups.length === 0 && (
          <Empty art={<PujaArt slug="none" size={96} />} title={t("offer.noMatch")}
            action={<Button variant="secondary" label={t("offer.showAll")} onClick={() => setV((x) => ({ ...x, query: "" }))} />} />
        )}

        {groups.map(({ c, list }) => {
          const inGroup = list.filter((p) => v.chosen.includes(p.slug)).length;
          return (
            <section key={c.id} className="offer-group" aria-labelledby={`offer-cat-${c.id}`}>
              <h2 className="offer-group__head" id={`offer-cat-${c.id}`}>
                <CategoryArt category={c.id} size={48} />
                <span>{pick(c.name)}</span>
                {inGroup > 0 && <span className="offer-group__count"><Icon name="check" size={16} />{inGroup}</span>}
              </h2>
              <div className="k-tiles offer-tiles">
                {list.map((p) => (
                  <Tile key={p.slug} art={<PujaArt slug={p.slug} size={76} />} label={pick(p.name)}
                    selected={v.chosen.includes(p.slug)} onClick={() => toggle(p.slug)} />
                ))}
              </div>
            </section>
          );
        })}
      </StepShell>
  );
}

// =============================================================================================
// 7. Details per puja: one short screen per puja
interface Det { price: string; hours: string; video: boolean; outstation: boolean; team: number }
const HOURS = [{ value: "60", label: "1" }, { value: "90", label: "1½" }, { value: "120", label: "2" }, { value: "180", label: "3" }, { value: "240", label: "4+" }];
const suggested = (p: Puja) => Math.max(p.priceMin, Math.min(p.priceMax, Math.round((p.priceMin + p.priceMax) / 2 / 1000) * 1000 + 100));
const nearestHours = (min: number) => HOURS.reduce((a, b) => (Math.abs(Number(b.value) - min) < Math.abs(Number(a.value) - min) ? b : a)).value;
const defaults = (p: Puja): Det => ({ price: String(suggested(p)), hours: nearestHours(p.durationMin), video: false, outstation: false, team: 1 });
const FILLED: Det = { price: "3100", hours: "120", video: true, outstation: false, team: 2 };

export function PujaDetails({ state, setState: setScreenState }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const list = (s.chosenPujas.length ? s.chosenPujas : SAMPLE_PUJAS).filter((x) => pujaBySlug(x));
  const [v, setV] = useScreenPreset(state, (st) => {
    if (st === "same-as-previous") return { index: 1, copied: true, dets: { [list[0]]: FILLED, [list[1]]: { ...FILLED, price: defaults(pujaBySlug(list[1]) as Puja).price } } as Record<string, Det> };
    if (st === "outlier-price") return { index: 0, copied: false, dets: { [list[0]]: { ...defaults(pujaBySlug(list[0]) as Puja), price: "21000" } } as Record<string, Det> };
    return { index: 0, copied: false, dets: {} as Record<string, Det> };
  }, setScreenState);

  const i = Math.min(v.index, list.length - 1);
  const slug = list[i];
  const puja = pujaBySlug(slug) as Puja;
  const det = v.dets[slug] ?? defaults(puja);
  const prevSlug = i > 0 ? list[i - 1] : null;
  const update = (patch: Partial<Det>) => setV((x) => ({ ...x, copied: false, dets: { ...x.dets, [slug]: { ...det, ...patch } } }));
  const copy = () => {
    if (!prevSlug) return;
    // copies the time, the switches and the team; never the dakshina (each puja keeps its own
    // price inside its own suggested range, so one tap cannot underprice a bigger puja)
    const prev = v.dets[prevSlug] ?? defaults(pujaBySlug(prevSlug) as Puja);
    setV((x) => ({ ...x, copied: true, dets: { ...x.dets, [slug]: { ...prev, price: det.price } } }));
  };
  const goTo = (n: number) => { setV((x) => ({ ...x, index: n, copied: false })); scrollTop(); };
  const isLast = i >= list.length - 1;

  const price = Number(det.price.replace(/\D/g, "")) || 0;
  const high = price > puja.priceMax * 2;
  const low = price > 0 && price < puja.priceMin / 2;
  const teamWords = (n: number) => (n === 1 ? t("offer.teamMe") : t("offer.teamN", { n }));

  return (
    <StepShell sticky step={stepNumber("puja-details")} total={TOTAL_STEPS} title={pick(puja.name)}
      section={t("offer.pujaOf", { i: i + 1, n: list.length })}
      art={<span className="offer-pujaart" key={slug}><PujaArt slug={slug} size={96} /></span>}
      onBack={() => (i > 0 ? goTo(i - 1) : backFrom("puja-details"))}
      footer={<StepFooter onNext={() => (isLast ? nextAfter("puja-details") : goTo(i + 1))} nextLabel={isLast ? undefined : t("offer.nextPuja")} />}>
      {list.length > 1 && (
        <ol className="offer-strip" aria-label={t("offer.pujaOf", { i: i + 1, n: list.length })}>
          {list.map((x, k) => (
            <li key={x}>
              <button type="button" className={`offer-strip__btn${k === i ? " is-now" : ""}${k < i ? " is-done" : ""}`}
                aria-current={k === i ? "step" : undefined} aria-label={t("offer.goPuja", { name: pick(pujaBySlug(x)?.name) })} onClick={() => goTo(k)}>
                <PujaArt slug={x} size={40} />
                {k < i && <span className="offer-strip__tick" aria-hidden="true"><Icon name="check" size={14} /></span>}
              </button>
            </li>
          ))}
        </ol>
      )}

      {prevSlug && (
        <Button variant="wide" className={`offer-same${v.copied ? " is-pressed" : ""}`} art={<PujaArt slug={prevSlug} size={40} />}
          label={v.copied ? t("offer.copied") : t("offer.same")} labels={[t("offer.same"), t("offer.copied")]}
          iconEnd={v.copied ? "check" : "layers"} aria-pressed={v.copied} onClick={copy} />
      )}

      <div className="offer-block">
        <Label icon="gift" id="offer-price-l">{t("offer.dakshina")}</Label>
        <div className="offer-price">
          <span className="offer-price__sign" aria-hidden="true">₹</span>
          <input className="k-input offer-price__input" inputMode="numeric" aria-labelledby="offer-price-l"
            value={price ? price.toLocaleString("en-IN") : ""} onChange={(e) => update({ price: e.target.value.replace(/\D/g, "").slice(0, 7) })} />
        </div>
        <PriceScale price={price} min={puja.priceMin} max={puja.priceMax}
          note={high || low ? <Notice tone="waiting" icon="info"><span className="offer-flag">{high ? t("offer.high") : t("offer.low")}</span></Notice> : undefined} />
      </div>

      <div className="offer-block">
        <Label icon="clock">{t("offer.hours")}</Label>
        <Chips label={t("offer.hours")} columns={5} value={[det.hours]} onChange={(x) => update({ hours: x[0] })} options={HOURS} />
      </div>

      <Rows>
        <Row icon="video" title={t("offer.video")} titleId="offer-video" end={<Switch checked={det.video} labelledBy="offer-video" onChange={(x) => update({ video: x })} />} />
        <Row icon="map" title={t("offer.outstation")} titleId="offer-out" end={<Switch checked={det.outstation} labelledBy="offer-out" onChange={(x) => update({ outstation: x })} />} />
        <Row icon="users" title={t("offer.team")} note={teamWords(det.team)} end={<Stepper value={det.team} onChange={(x) => update({ team: x })} format={teamWords} />} />
      </Rows>
    </StepShell>
  );
}

// =============================================================================================
// 8. Service areas
interface Area { place: Local; pin: string; km: number; flag?: boolean }
const A = (en: string, hi: string, pin: string, km: number, flag = false): Area => ({ place: { en, hi }, pin, km, flag });
const AREAS: Area[] = [A("Lanka, Varanasi", "लंका, वाराणसी", "221005", 10), A("Godowlia, Varanasi", "गोदौलिया, वाराणसी", "221001", 5), A("Ramnagar", "रामनगर", "221008", 15)];
const FIX_AREAS: Area[] = [AREAS[0], AREAS[1], A("Connaught Place, Delhi", "कनॉट प्लेस, दिल्ली", "110001", 50, true)];
const NEW_AREA: Area = A("", "", "", 10);
const SAMPLE_NEW: Area = A("Sarnath, Varanasi", "सारनाथ, वाराणसी", "221007", 10);
const MAX_AREAS = 5;

export function ServiceAreas({ state, setState: setScreenState }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const [v, setV, goState] = useScreenPreset(state, (st) => ({
    areas: st === "empty" ? [] : st === "fix" ? FIX_AREAS : AREAS,
    edit: 0,
    draft: st === "map" ? { ...AREAS[0] } : null as Area | null,
  }), setScreenState);
  const title = titleOf("service-areas");
  const step = stepNumber("service-areas");
  const back = () => backFrom("service-areas");
  const label = (a: Area) => pick(a.place) + (a.pin && !pick(a.place).includes(a.pin) ? ` ${a.pin}` : "");

  const open = (idx: number) => {
    setV((x) => ({ ...x, edit: idx, draft: idx < x.areas.length ? { ...x.areas[idx] } : { ...NEW_AREA } }));
    goState("map");
    scrollTop();
  };

  if (state === "map") {
    const draft = v.draft ?? (v.areas[v.edit] ? { ...v.areas[v.edit] } : { ...NEW_AREA });
    const existing = v.edit < v.areas.length;
    const setDraft = (p: Partial<Area>) => setV((x) => ({ ...x, draft: { ...draft, ...p } }));
    const done = () => {
      const a = pick(draft.place).trim() ? { ...draft, flag: false } : { ...SAMPLE_NEW, km: draft.km };
      setV((x) => ({ ...x, draft: null, areas: existing ? x.areas.map((y, k) => (k === x.edit ? a : y)) : [...x.areas, a] }));
      goState("list");
    };
    const remove = () => {
      const next = v.areas.filter((_, k) => k !== v.edit);
      setV((x) => ({ ...x, draft: null, areas: next }));
      goState(next.length ? "list" : "empty");
    };
    return (
      <StepShell sticky step={step} total={TOTAL_STEPS} title={title} section={t("offer.areaOf", { i: v.edit + 1 })}
        onBack={() => { setV((x) => ({ ...x, draft: null })); goState(v.areas.length ? "list" : "empty"); }}
        footer={
          <div className="k-actions offer-mapfoot">
            {existing && <Button variant="link" icon="trash" label={t("offer.remove")} onClick={remove} />}
            <Button variant="primary" icon="check" label={t("offer.done")} onClick={done} />
          </div>
        }>
        <Input label={t("offer.place")} icon="pin" placeholder={t("offer.placeHint")} value={label(draft)}
          onChange={(e) => setDraft({ place: { en: e.target.value, hi: e.target.value, [s.lang]: e.target.value }, pin: "" })} />
        <MapStandIn radiusKm={draft.km} onChange={(km) => setDraft({ km })} />
      </StepShell>
    );
  }

  if (!v.areas.length) {
    return (
      <StepShell sticky step={step} total={TOTAL_STEPS} title={title} onBack={back}>
        <Empty art={<AreaArt size={140} />} title={t("offer.noAreas")}
          action={<Button variant="primary" icon="plus" label={t("offer.addFirst")} onClick={() => open(0)} />} />
      </StepShell>
    );
  }

  const flagged = v.areas.some((a) => a.flag);
  return (
    <StepShell sticky step={step} total={TOTAL_STEPS} title={title} onBack={back}
      art={flagged ? undefined : <AreaArt size={88} />}
      footer={<StepFooter onNext={() => nextAfter("service-areas")} />}>
      {flagged && <Notice tone="attention" icon="flag" title={t("offer.teamAsked")}>{t("offer.fixAreas")}</Notice>}
      <div className="k-rows">
        {v.areas.map((a, k) => (
          <button key={k} type="button" className={`k-row offer-arearow${a.flag ? " is-flag" : ""}`} onClick={() => open(k)}
            aria-label={t("offer.areaAria", { place: pick(a.place), km: a.km }) + (a.flag ? `: ${t("offer.check")}` : "")}>
            <span className="k-iconcircle"><Icon name="pin" size={22} /></span>
            <span className="k-row__text">
              <strong>{pick(a.place)}</strong>
              {a.flag ? <small className="offer-arearow__flag"><Icon name="flag" size={16} />{t("offer.check")}</small> : <small>{a.pin}</small>}
            </span>
            <span className="offer-km">{t("kit.km", { n: a.km })}</span>
            <span className="k-row__chev" aria-hidden="true"><Icon name="chevron" size={20} /></span>
          </button>
        ))}
      </div>
      <div className="offer-addrow">
        {v.areas.length < MAX_AREAS
          ? <Button variant="secondary" icon="plus" label={t("offer.addArea")} onClick={() => open(v.areas.length)} />
          : <p className="k-muted">{t("offer.areasMax")}</p>}
        <span className="offer-pins" role="img" aria-label={t("offer.areasCount", { n: v.areas.length })}>
          {Array.from({ length: MAX_AREAS }, (_, k) => <i key={k} className={k < v.areas.length ? "is-on" : ""}><Icon name="pin" size={20} /></i>)}
        </span>
      </div>
    </StepShell>
  );
}

// =============================================================================================
// 9. Weekly availability
const weekOf = (fn: (d: number, s: number) => boolean): Week => Array.from({ length: 7 }, (_, d) => [0, 1, 2].map((s) => fn(d, s)));
const WEEK_DEFAULT = weekOf((_, s) => s !== 1);
const WEEK_CHANGED = weekOf((d, s) => (s === 1 ? d === 1 || d === 3 : !(d === 6 && s === 2)));

export function Weekly({ state, setState: setScreenState }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const [week, setWeek] = useScreenPreset(state, (st) => (st === "changed" ? WEEK_CHANGED : WEEK_DEFAULT), setScreenState);
  return (
    <StepShell sticky step={stepNumber("weekly")} total={TOTAL_STEPS} title={titleOf("weekly")} intro={t("offer.weekly.intro")}
      onBack={() => backFrom("weekly")} footer={<StepFooter onNext={() => nextAfter("weekly")} />}>
      <WeekGrid week={week} onChange={setWeek} lang={s.lang} />
      <p className="offer-weekkey" aria-hidden="true">
        <span><OnMark on />{t("offer.free")}</span>
        <span><OnMark on={false} />{t("offer.notFree")}</span>
      </p>
    </StepShell>
  );
}

// =============================================================================================
// 10. Days off and leave
const OFFS = ["2026-12-06", "2026-12-25"];
const LEAVE: Leave = { from: "2026-12-14", to: "2026-12-19" };

export function DaysOff({ state, setState: setScreenState }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const [v, setV, goState] = useScreenPreset(state, (st) => ({
    year: 2026, month: 11, offs: OFFS, leaves: st === "leave-added" ? [LEAVE] : [] as Leave[],
    picking: null as null | "first" | "last", pending: null as string | null,
  }), setScreenState);

  const onDay = (d: string) => {
    if (v.picking === "first") { setV((x) => ({ ...x, picking: "last", pending: d })); return; }
    if (v.picking === "last" && v.pending) {
      const from = d < v.pending ? d : v.pending;
      const to = d < v.pending ? v.pending : d;
      setV((x) => ({ ...x, picking: null, pending: null, leaves: [...x.leaves, { from, to }], offs: x.offs.filter((o) => o < from || o > to) }));
      goState("leave-added");
      return;
    }
    if (v.leaves.some((l) => d >= l.from && d <= l.to)) return;
    setV((x) => ({ ...x, offs: x.offs.includes(d) ? x.offs.filter((o) => o !== d) : [...x.offs, d] }));
  };
  const onMonth = (delta: number) => setV((x) => {
    const m = x.year * 12 + x.month + delta;
    return { ...x, year: Math.floor(m / 12), month: m % 12 };
  });

  return (
    <StepShell sticky step={stepNumber("days-off")} total={TOTAL_STEPS} title={titleOf("days-off")} intro={t("offer.daysOff.intro")}
      onBack={() => backFrom("days-off")} footer={<StepFooter onNext={() => nextAfter("days-off")} />}>
      <MonthCalendar year={v.year} month={v.month} offs={v.offs} leaves={v.leaves} pending={v.pending} onDay={onDay} onMonth={onMonth} lang={s.lang} />
      {v.picking ? (
        <div className="offer-picking" role="status">
          <span className="k-iconcircle"><Icon name="calendar" size={22} /></span>
          <strong>{v.picking === "first" ? t("offer.pickFirst") : t("offer.pickLast")}</strong>
          <Button variant="link" label={t("offer.cancel")} onClick={() => setV((x) => ({ ...x, picking: null, pending: null }))} />
        </div>
      ) : (
        <>
          {v.leaves.length > 0 && (
            <Rows>
              {v.leaves.map((l, k) => (
                <Row key={k} icon="calendar" title={`${shortDate(l.from, s.lang)} – ${shortDate(l.to, s.lang)}`} note={t("offer.leave")}
                  end={<IconButton icon="trash" label={t("offer.removeLeave")} onClick={() => {
                    const next = v.leaves.filter((_, j) => j !== k);
                    setV((x) => ({ ...x, leaves: next }));
                    if (!next.length) goState("default");
                  }} />} />
              ))}
            </Rows>
          )}
          <Button variant="secondary" icon="plus" label={t("offer.addLeave")} className="offer-addleave" onClick={() => setV((x) => ({ ...x, picking: "first" }))} />
        </>
      )}
    </StepShell>
  );
}

// =============================================================================================
// 11. Festival days
type Answer = "free" | "busy" | "unset";
const ANSWERED: Record<string, Answer> = Object.fromEntries(FESTIVALS.map((f) => [f.id, f.id === "diwali" || f.id === "holi" ? "busy" : "free"]));

export function Festivals({ state, setState: setScreenState }: ScreenProps) {
  const t = useT();
  const [answers, setAnswers, goState] = useScreenPreset(state, (st) => (st === "answered" ? ANSWERED : {} as Record<string, Answer>), setScreenState);
  const n = FESTIVALS.filter((f) => answers[f.id] && answers[f.id] !== "unset").length;
  const set = (id: string, a: Answer) => {
    const next = { ...answers, [id]: a };
    setAnswers(next);
    if (FESTIVALS.every((f) => next[f.id] && next[f.id] !== "unset")) goState("answered");
  };
  const allFree = () => { setAnswers(Object.fromEntries(FESTIVALS.map((f) => [f.id, "free" as Answer]))); goState("answered"); };
  return (
    <StepShell sticky wide step={stepNumber("festivals")} total={TOTAL_STEPS} title={titleOf("festivals")} intro={t("offer.fest.intro")}
        onBack={() => backFrom("festivals")}
        footer={
          <>
            <p className={`offer-count${n ? " is-on" : ""}`} aria-live="polite">
              <span className="offer-count__pill"><Icon name="calendar" size={20} />{t("offer.answered", { n, total: FESTIVALS.length })}</span>
            </p>
            <StepFooter onNext={() => nextAfter("festivals")} />
          </>
        }>
        {n < FESTIVALS.length && (
          <Button variant="secondary" icon="check" label={t("offer.allAvailable")} className="offer-allfree" onClick={allFree} />
        )}
        <div className="offer-fests">
          {FESTIVALS.map((f) => (
            <Card key={f.id} as="article" className={`offer-fest is-${answers[f.id] ?? "unset"}`}>
              <div className="offer-fest__top">
                <FestivalArt icon={f.icon} size={64} />
                <div className="offer-fest__text">
                  <strong>{pick(f.name)}</strong>
                  <small><Icon name="calendar" size={18} />{pick(f.dateLabel)}</small>
                </div>
              </div>
              <AnswerPair value={answers[f.id] ?? "unset"} onChange={(a) => set(f.id, a)} label={pick(f.name)} />
            </Card>
          ))}
        </div>
      </StepShell>
  );
}

// =============================================================================================
// 13. Home address (private)
const ADDRESS = {
  house: { en: "B 21/14, Assi Ghat Road", hi: "बी 21/14, अस्सी घाट रोड" } as Local,
  area: { en: "Shivala", hi: "शिवाला" } as Local,
  city: { en: "Varanasi, Uttar Pradesh", hi: "वाराणसी, उत्तर प्रदेश" } as Local,
  pin: "221005",
};

export function HomeAddress({ state, setState: setScreenState }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const [v, setV, goState] = useScreenPreset(state, () => ({ house: "", area: "", pin: ADDRESS.pin, touched: false }), setScreenState);
  const house = v.touched ? v.house : pick(ADDRESS.house);
  const area = v.touched ? v.area : pick(ADDRESS.area);
  const edit = (p: Partial<typeof v>) => setV((x) => ({ ...x, house, area, ...p, touched: true }));
  const pinOk = /^\d{6}$/.test(v.pin);
  return (
    <StepShell sticky step={stepNumber("home-address")} total={TOTAL_STEPS} title={titleOf("home-address")}
      art={<HomeLockArt size={104} />} onBack={() => (state === "edit" ? goState("prefilled") : backFrom("home-address"))}
      footer={<StepFooter onNext={() => nextAfter("home-address")} />}>
      <p className="offer-private"><Icon name="lock" size={22} /><span>{t("offer.private")}</span></p>
      {state === "edit" ? (
        <div className="offer-fields" lang={s.lang}>
          <div className="k-field">
            <Input label={t("offer.pin")} icon="pin" inputMode="numeric" maxLength={6} value={v.pin} onChange={(e) => edit({ pin: e.target.value.replace(/\D/g, "") })} />
            {pinOk && <p className="offer-found"><Icon name="check" size={18} />{t("offer.pinFound")}</p>}
          </div>
          <Input label={t("offer.house")} value={house} onChange={(e) => edit({ house: e.target.value })} />
          <Input label={t("offer.area")} value={area} onChange={(e) => edit({ area: e.target.value })} />
        </div>
      ) : (
        <Card className="offer-address">
          <StatusBadge tone="good" icon="shield" label={t("offer.fromDigilocker")} />
          <address>
            <strong>{house}</strong>
            <span>{area}</span>
            <span>{pick(ADDRESS.city)} {v.pin}</span>
          </address>
          <Button variant="small" icon="edit" label={t("offer.change")} onClick={() => goState("edit")} />
        </Card>
      )}
    </StepShell>
  );
}

// =============================================================================================
// 14. Bank or UPI (optional, never blocks)
type Method = "bank" | "upi";
export function Payout({ state, setState: setScreenState }: ScreenProps) {
  const t = useT();
  const s = useMock();
  const [v, setV, goState] = useScreenPreset(state, (st) => ({
    method: (st === "upi" ? "upi" : st === "choose" ? null : "bank") as Method | null,
    holder: pick({ en: "Ramesh Shastri", hi: "रमेश शास्त्री" }), acc: st === "choose" ? "" : "30215548821", ifsc: "SBIN0001234",
    upi: "ramesh@oksbi", busy: false,
  }), setScreenState);
  const finish = () => { if (v.busy) { setV((x) => ({ ...x, busy: false })); goState("saved"); } };
  useMotionTimer(finish, 900, [v.busy], finish);
  const choose = (m: Method) => { setV((x) => ({ ...x, method: m })); goState(m); };
  const skip = () => nextAfter("payout");
  const save = () => setV((x) => ({ ...x, busy: true }));
  const masked = v.method === "upi" ? `${v.upi.slice(0, 3)}•••${v.upi.slice(v.upi.indexOf("@"))}` : `•••• ${v.acc.slice(-4)}`;

  const tiles = (
    <div className="k-tiles offer-paytiles" role="radiogroup" aria-label={t("offer.payMethod")}>
      <Tile art={<PayArt kind="bank" size={72} />} label={t("offer.payBank")} selected={v.method === "bank"} onClick={() => choose("bank")} />
      <Tile art={<PayArt kind="upi" size={72} />} label={t("offer.payUpi")} selected={v.method === "upi"} onClick={() => choose("upi")} />
    </div>
  );
  const lockLine = <p className="offer-private is-soft"><Icon name="shield" size={22} /><span>{t("offer.last4")}</span></p>;

  let body: ReactNode;
  let footer: ReactNode;
  if (state === "saved") {
    body = (
      <Card tone="good" className="offer-saved">
        <PayArt kind={v.method === "upi" ? "upi" : "bank"} size={64} />
        <div className="offer-saved__text">
          <small>{t("offer.paidTo")}</small>
          <strong>{v.method === "upi" ? t("offer.payUpi") : t("offer.payBank")}</strong>
          <span className="offer-saved__num">{masked}</span>
          <StatusBadge tone="good" icon="check" label={t("kit.saved")} />
        </div>
        <Button variant="small" icon="edit" label={t("offer.change")} onClick={() => goState(v.method ?? "bank")} />
      </Card>
    );
    footer = <StepFooter onNext={skip} nextLabel={t("kit.continue")} />;
  } else if (state === "bank" || state === "upi") {
    body = (
      <>
        {tiles}
        {state === "bank" ? (
          <div className="offer-fields" lang={s.lang}>
            <Input label={t("offer.holder")} icon="user" value={v.holder} onChange={(e) => setV((x) => ({ ...x, holder: e.target.value }))} />
            <Input label={t("offer.accNo")} icon="bank" inputMode="numeric" autoComplete="off" value={v.acc} onChange={(e) => setV((x) => ({ ...x, acc: e.target.value.replace(/\D/g, "").slice(0, 18) }))} />
            <div className="k-field">
              <Input label={t("offer.ifsc")} icon="key" value={v.ifsc} onChange={(e) => setV((x) => ({ ...x, ifsc: e.target.value.toUpperCase().slice(0, 11) }))} />
              {v.ifsc.length === 11 && <p className="offer-found"><Icon name="check" size={18} />{t("offer.ifscFound")}</p>}
            </div>
          </div>
        ) : (
          <div className="k-field">
            <Input label={t("offer.upiId")} icon="phone" autoComplete="off" value={v.upi} onChange={(e) => setV((x) => ({ ...x, upi: e.target.value.trim() }))} />
            {/^[\w.-]+@[\w]+$/.test(v.upi) && <p className="offer-found"><Icon name="check" size={18} />{t("offer.upiFound")}</p>}
          </div>
        )}
        {lockLine}
      </>
    );
    footer = <StepFooter onSkip={skip} onNext={save} busy={v.busy} />;
  } else {
    body = <>{tiles}{lockLine}</>;
    footer = (
      <div className="k-actions">
        <Button variant="secondary" block iconEnd="forward" label={t("kit.skip")} onClick={skip} />
      </div>
    );
  }

  return (
    <StepShell sticky step={stepNumber("payout")} total={TOTAL_STEPS} title={titleOf("payout")} intro={t("offer.pay.intro")}
      onBack={() => (state === "bank" || state === "upi" ? goState("choose") : backFrom("payout"))} footer={footer}>
      {body}
    </StepShell>
  );
}

