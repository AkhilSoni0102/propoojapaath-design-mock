// Analytics: drawn charts on sample numbers. Funnel by sign-up step, status counts, reviewer
// turnaround, pass and review rates per shloka and language, a coverage map stand-in.
import { useState } from "react";
import type { ScreenProps } from "../../mock/registry";
import { useMock } from "../../mock/store";
import { PageHead, Tabs, Icon, Bars, StatTiles } from "../../kit";
import { SIGNUP_FLOW } from "../../data/flow";
import { SHLOKAS } from "../../data/shlokas";
import { LANGUAGES } from "../../data/languages";
import { APPLICATION, IDENTITY, STANDING } from "../../data/status";
import { FUNNEL, STATUS_COUNTS, TURNAROUND, REVIEWERS, PASS_SHLOKAS, passRates, STATES, TOP_PLACES, FEEDBACK, REVIEWED } from "./data";
import { ChartCard, SampleTag } from "./parts";
import "./manage.css";

const TABS = [
  { id: "funnel", label: "Sign-up" },
  { id: "status", label: "Status" },
  { id: "turnaround", label: "Review time" },
  { id: "pass-rates", label: "Pass rates" },
  { id: "coverage", label: "Coverage" },
];

export function Analytics({ state, setState }: ScreenProps) {
  const s = useMock();
  // Each role sees only what it may: the reviewer his own numbers, content only content numbers.
  if (s.role === "reviewer") return <><PageHead title="Your numbers" note="Your own work only" actions={<SampleTag />} /><OwnStats /></>;
  if (s.role === "content") return <><PageHead title="Content numbers" note="Wording, translations and shlokas" actions={<SampleTag />} /><ContentStats /></>;
  return (
    <>
      <PageHead title="Analytics" actions={<SampleTag />} />
      <Tabs label="Dashboards" tabs={TABS} value={state} onChange={setState} />
      {state === "funnel" && <Funnel />}
      {state === "status" && <Status />}
      {state === "turnaround" && <Turnaround />}
      {state === "pass-rates" && <PassRates />}
      {state === "coverage" && <Coverage />}
    </>
  );
}

/** The reviewer's own counts (capability analytics_own): his decisions, his time per queue, agreement. */
function OwnStats() {
  return (
    <>
      <div className="mg-tiles"><StatTiles tiles={[
        { label: "Decisions this week", value: 38, icon: "check", note: "Monday to today" },
        { label: "Median time per case", value: "6 min", icon: "clock", note: "All queues" },
        { label: "Agreed with a second listener", value: "91%", icon: "users", note: "22 double-heard recordings" },
      ]} /></div>
      <div className="mg-charts">
        <ChartCard icon="list" title="Your decisions by queue">
          <Bars rows={[
            { label: "Listening", value: 21, tone: "good" },
            { label: "Identity checks", value: 9, tone: "good" },
            { label: "Change requests", value: 5, tone: "good" },
            { label: "Applications", value: 3, tone: "good" },
          ]} />
        </ChartCard>
        <ChartCard icon="clock" title="Your median minutes per case">
          <Bars unit=" min" rows={[
            { label: "Listening", value: 4, tone: "waiting" },
            { label: "Identity checks", value: 6, tone: "waiting" },
            { label: "Change requests", value: 3, tone: "waiting" },
            { label: "Applications", value: 11, tone: "waiting" },
          ]} />
        </ChartCard>
      </div>
    </>
  );
}

/** Content numbers only (capability analytics_content): wording reports, translation coverage, pass rate per shloka. */
function ContentStats() {
  const langs = LANGUAGES.filter((l) => l.code !== "en");
  const reviewed = langs.map((l) => ({ label: l.english, value: REVIEWED[l.code] ?? 0, tone: ((REVIEWED[l.code] ?? 0) >= 80 ? "good" : "waiting") as "good" | "waiting" }));
  const avg = Math.round(reviewed.reduce((a, r) => a + r.value, 0) / Math.max(1, reviewed.length));
  const byLang = new Map<string, number>();
  FEEDBACK.forEach((f) => byLang.set(f.lang, (byLang.get(f.lang) ?? 0) + 1));
  const rates = PASS_SHLOKAS.map((slug) => ({ label: SHLOKAS[slug]?.short ?? slug, value: passRates(slug, "all")[0], tone: "good" as const }));
  const low = rates.reduce((a, b) => (b.value < a.value ? b : a), rates[0]);
  return (
    <>
      <div className="mg-tiles"><StatTiles tiles={[
        { label: "Wrong wording reported", value: FEEDBACK.length, icon: "chat", note: "This week" },
        { label: "Translations reviewed", value: `${avg}%`, icon: "globe", note: "Average of 11 languages" },
        { label: "Lowest pass rate", value: `${low.value}%`, icon: "book", note: low.label },
      ]} /></div>
      <div className="mg-charts">
        <ChartCard icon="chat" title="Wrong wording reported, by language">
          <Bars rows={Array.from(byLang, ([label, value]) => ({ label, value, tone: "waiting" as const }))} />
        </ChartCard>
        <ChartCard icon="globe" title="Strings reviewed by a person">
          <Bars unit="%" max={100} rows={reviewed} />
        </ChartCard>
        <ChartCard icon="book" title="Passed at once, per shloka">
          <Bars unit="%" max={100} rows={rates} />
        </ChartCard>
      </div>
    </>
  );
}

function Funnel() {
  const drops = FUNNEL.map((n, i) => (i ? FUNNEL[i - 1] - n : 0));
  const worst = drops.indexOf(Math.max(...drops));
  const max = FUNNEL[0];
  return (
    <>
      <div className="mg-tiles"><StatTiles tiles={[
        { label: "Started", value: FUNNEL[0].toLocaleString("en-IN"), icon: "users", note: "Last 30 days" },
        { label: "Reached the last step", value: FUNNEL[FUNNEL.length - 1], icon: "check", note: `${Math.round((100 * FUNNEL[FUNNEL.length - 1]) / FUNNEL[0])}%` },
        { label: "Biggest drop", value: `Step ${worst + 1}`, icon: "alert", note: `${SIGNUP_FLOW[worst]?.title.en ?? ""} (${drops[worst]} left)` },
      ]} /></div>
      <ChartCard icon="chart" title="People at each step">
        <ol className="mg-funnel">
          {FUNNEL.map((n, i) => (
            <li key={i} className={i === worst ? "is-worst" : ""}>
              <span className="mg-funnel__n">{i + 1}</span>
              <span className="mg-funnel__label">{SIGNUP_FLOW[i]?.title.en ?? `Step ${i + 1}`}</span>
              <span className="mg-funnel__bar"><b style={{ width: `${(100 * n) / max}%` }} /></span>
              <strong>{n}</strong>
            </li>
          ))}
        </ol>
      </ChartCard>
    </>
  );
}

function Status() {
  const rows = <T extends string>(list: { id: string; n: number }[], labels: Record<T, { en: string; tone: "neutral" | "waiting" | "good" | "attention" }>) =>
    list.map((x) => ({ label: labels[x.id as T].en, value: x.n, tone: labels[x.id as T].tone }));
  return (
    <div className="mg-charts">
      <ChartCard icon="doc" title="Application"><Bars rows={rows(STATUS_COUNTS.application, APPLICATION)} /></ChartCard>
      <ChartCard icon="idcard" title="Identity"><Bars rows={rows(STATUS_COUNTS.identity, IDENTITY)} /></ChartCard>
      <ChartCard icon="user" title="Standing"><Bars rows={rows(STATUS_COUNTS.standing, STANDING)} /></ChartCard>
    </div>
  );
}

function Turnaround() {
  const max = 36;
  const target = 24;
  return (
    <>
      <div className="mg-tiles"><StatTiles tiles={[
        { label: "Median this week", value: `${TURNAROUND[TURNAROUND.length - 1].hours} h`, icon: "clock", note: `Down from ${TURNAROUND[0].hours} h on ${TURNAROUND[0].week}` },
        { label: "Target", value: `${target} h`, icon: "flag", note: "To confirm with the client" },
        { label: "Reviewed this month", value: REVIEWERS.reduce((a, r) => a + r.done, 0), icon: "check", note: "All reviewers" },
      ]} /></div>
      <div className="mg-charts">
        <ChartCard icon="clock" title="Hours to a decision, by week">
          <span className="mg-legend__item mg-targetkey"><i className="mg-targetline" />Target {target} h</span>
          <div className="mg-cols" role="img" aria-label="Median hours per week, falling from 31 to 15 (sample data)">
            <div className="mg-cols__plot">
              <span className="mg-cols__target" style={{ bottom: `${(100 * target) / max}%` }} />
              {TURNAROUND.map((w) => (
                <span key={w.week} className={`mg-cols__bar${w.hours <= target ? " is-good" : ""}`} style={{ height: `${(100 * w.hours) / max}%` }}>
                  <strong>{w.hours}</strong>
                </span>
              ))}
            </div>
            <div className="mg-cols__labels">{TURNAROUND.map((w) => <small key={w.week}>{w.week}</small>)}</div>
          </div>
        </ChartCard>
        <ChartCard icon="users" title="By reviewer">
          <ul className="mg-revs">
            {REVIEWERS.map((r) => (
              <li key={r.name}>
                <span className="mg-row__main"><strong>{r.name}</strong><span className="oc-muted">{r.done} decisions</span></span>
                <span className={`mg-hours${r.hours <= target ? " is-good" : ""}`}><Icon name="clock" size={18} />{r.hours} h</span>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>
    </>
  );
}

function PassRates() {
  const [lang, setLang] = useState("all");
  return (
    <ChartCard icon="wave" title="Recitations per shloka">
      <div className="mg-filter mg-filter--gap" role="group" aria-label="Language">
        <button type="button" className={lang === "all" ? "is-on" : ""} aria-pressed={lang === "all"} onClick={() => setLang("all")}><Icon name="globe" size={20} />All</button>
        {LANGUAGES.map((l) => (
          <button key={l.code} type="button" lang={l.code} className={lang === l.code ? "is-on" : ""} aria-pressed={lang === l.code} onClick={() => setLang(l.code)}>{l.name}</button>
        ))}
      </div>
      <div className="mg-legend">
        <span className="mg-legend__item"><i className="mg-key is-pass" />Passed at once</span>
        <span className="mg-legend__item"><i className="mg-key is-review" />Sent to a listener</span>
        <span className="mg-legend__item"><i className="mg-key is-not" />Not passed</span>
      </div>
      <ul className="mg-stack">
        {PASS_SHLOKAS.map((slug) => {
          const [p, r, n] = passRates(slug, lang);
          return (
            <li key={slug}>
              <span className="mg-stack__label">{SHLOKAS[slug]?.short}</span>
              <span className="mg-stack__bar" role="img" aria-label={`${p}% passed, ${r}% to a listener, ${n}% not passed (sample)`}>
                <b className="is-pass" style={{ width: `${p}%` }}>{p}%</b>
                <b className="is-review" style={{ width: `${r}%` }}>{r >= 12 ? `${r}%` : ""}</b>
                <b className="is-not" style={{ width: `${n}%` }} />
              </span>
            </li>
          );
        })}
      </ul>
    </ChartCard>
  );
}

function Coverage() {
  const max = Math.max(...STATES.map((s) => s.n));
  const level = (n: number) => (n === 0 ? 0 : n < 15 ? 1 : n < 40 ? 2 : n < 80 ? 3 : 4);
  return (
    <div className="mg-charts mg-charts--map">
      <ChartCard icon="map" title="Verified pandits by state">
        <div className="mg-map" role="img" aria-label={`Tile map of India, most pandits in Uttar Pradesh (${max}, sample data)`}>
          {STATES.map((s) => (
            <span key={s.code} className={`mg-map__tile is-l${level(s.n)}`} style={{ gridColumn: s.c + 1, gridRow: s.r + 1 }} title={`${s.name}: ${s.n}`}>
              <b>{s.code}</b><small>{s.n}</small>
            </span>
          ))}
        </div>
        <div className="mg-legend">
          {["None", "1–14", "15–39", "40–79", "80+"].map((l, i) => <span key={l} className="mg-legend__item"><i className={`mg-key mg-map__tile is-l${i}`} />{l}</span>)}
        </div>
      </ChartCard>
      <ChartCard icon="pin" title="Top places">
        <Bars rows={[...TOP_PLACES].sort((a, b) => b.n - a.n).map((p) => ({ label: p.place, value: p.n, tone: "waiting" as const }))} />
      </ChartCard>
    </div>
  );
}
