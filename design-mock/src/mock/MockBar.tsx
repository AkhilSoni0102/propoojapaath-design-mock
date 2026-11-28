// The mock bar: a neutral strip at the very top of each site, in the page flow (it scrolls away and
// never covers the product). It is NOT product UI. It jumps to any screen and state, switches
// language (English, Hindi, Malayalam), theme, the platform and device (pandit: website, Android, iOS),
// the Home scenario (pandit) or the role (portal). The screen and state lists show only what exists on
// the current platform.
//
// Its height is published on :root as --mb-h (0px when hidden or not mounted), so the app's device column
// (.pf in src/mock/frame.css) fills only the window BELOW the bar: at scroll 0 the column ends at the window's
// bottom edge, where the system keys, gesture handle and home indicator are fixed. --mb-vis is the part of the
// bar still on screen (it scrolls away with the page); the frame's fixed overlay layer starts under it.
//
// Short screens: the app layouts adapt to a short phone with "fit tiers" (data-fit on :root, read by CSS as
// :root[data-fit~="h700"] and so on) instead of @media (max-height), because a media query reads the whole
// window while the phone's screen in the apps is only the part BELOW the bar. On the website (no device
// frame) the tiers read the whole window, exactly as the media queries did.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useMock, setState, setScenario } from "./store";
import { platformScreens, go, setScreenState, currentState, setPlatform } from "./router";
import { statesOn } from "./registry";
import { PLATFORMS, PLATFORM_LABEL, DEVICES } from "./devices";
import { SCENARIOS, type ScenarioId } from "../data/scenarios";
import { ROLES, type RoleId } from "../data/staff";
import { MOCK_LANGS } from "../data/languages";
import "./mockbar.css";

/** Heights (px) at or under which a short-screen tier applies: h800, h720, h700, h680, h620. */
const FIT_TIERS = [800, 720, 700, 680, 620];
function publishFit(barH: number) {
  const root = document.documentElement;
  const app = root.hasAttribute("data-platform");
  const h = window.innerHeight - (app ? barH : 0);
  const v = FIT_TIERS.filter((t) => h <= t + 0.5).map((t) => `h${t}`).join(" ");
  if (root.getAttribute("data-fit") !== v) root.setAttribute("data-fit", v);
}

const PKG_NAMES: Record<string, string> = {
  kit: "Kit", start: "Start", about: "About you", offer: "What you offer", verify: "Verify", app: "App",
  work: "Work", manage: "Manage",
};

export function MockBar({ site }: { site: "pandit" | "admin" }) {
  const s = useMock();
  const [more, setMore] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  // Publish the bar's height (ResizeObserver: wrapping, "More" open or closed, fonts) and its visible part.
  useLayoutEffect(() => {
    const root = document.documentElement.style;
    const el = ref.current;
    if (!s.bar || !el) {
      root.setProperty("--mb-h", "0px"); root.setProperty("--mb-vis", "0px");
      const fit = () => publishFit(0);
      fit();
      window.addEventListener("resize", fit);
      return () => window.removeEventListener("resize", fit);
    }
    let h = -1, v = -1;
    const put = () => {
      const r = el.getBoundingClientRect();
      const nh = r.height, nv = Math.max(0, Math.min(nh, r.bottom));
      if (nh !== h) { h = nh; root.setProperty("--mb-h", `${nh}px`); }
      if (nv !== v) { v = nv; root.setProperty("--mb-vis", `${nv}px`); }
      publishFit(nh);
    };
    put();
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(put) : null;
    ro?.observe(el);
    window.addEventListener("scroll", put, { passive: true });
    window.addEventListener("resize", put);
    return () => {
      ro?.disconnect();
      window.removeEventListener("scroll", put);
      window.removeEventListener("resize", put);
      root.setProperty("--mb-h", "0px"); root.setProperty("--mb-vis", "0px");
    };
  }, [s.bar, s.platform, s.device]);
  // "More" never survives a hide (Hide button, M key, the hook): the bar comes back on one row
  useEffect(() => { if (!s.bar) setMore(false); }, [s.bar]);
  // Hidden: nothing is drawn over the product. The bar comes back with a triple tap on an empty
  // part of the page (not on a button, link, field or tile) or with the M key.
  useEffect(() => {
    if (s.bar) return;
    const interactive = "button, a, input, select, textarea, label, [role=button], [role=tab], [role=checkbox], [role=radio], [role=switch], [tabindex]";
    const onClick = (e: MouseEvent) => {
      if (e.detail !== 3) return;
      const t = e.target as Element | null;
      if (t && t.closest && t.closest(interactive)) return;
      // a triple click also selects what is under it (the welcome lotus, a line of text): clear that
      try { window.getSelection()?.removeAllRanges(); } catch { /* nothing selected */ }
      setState({ bar: true });
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "m" && e.key !== "M") return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const t = e.target as Element | null;
      if (t && t.closest && t.closest("input, textarea, select, [contenteditable]")) return;
      setState({ bar: true });
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => { document.removeEventListener("click", onClick); document.removeEventListener("keydown", onKey); };
  }, [s.bar]);
  if (!s.bar) return null;
  const screens = platformScreens(s.platform);
  const pkgs = Array.from(new Set(screens.map((x) => x.pkg)));
  const cur = screens.find((x) => x.id === s.screen);
  const st = currentState();
  const states = cur ? statesOn(cur, s.platform) : [];
  return (
    <div ref={ref} className={`mb${more ? " is-more" : ""}`} role="region" aria-label="Mock controls">
      <span className="mb__tag" aria-hidden="true">Mock</span>
      <label className="mb__field mb__field--screen">
        <select aria-label="Screen" title={cur?.name} value={s.screen} onChange={(e) => go(e.target.value)}>
          {pkgs.map((p) => (
            <optgroup key={p} label={PKG_NAMES[p] ?? p}>
              {screens.filter((x) => x.pkg === p).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </optgroup>
          ))}
        </select>
      </label>
      <button type="button" className="mb__btn mb__more" aria-expanded={more} onClick={() => setMore(!more)}>{more ? "Less" : "More"}</button>
      <div className="mb__rest">
        {cur && states.length > 1 && (
          <label className="mb__field">
            <span className="mb__label">State</span>
            <select value={st} onChange={(e) => setScreenState(e.target.value)}>
              {states.map((x) => <option key={x} value={x}>{x}</option>)}
            </select>
          </label>
        )}
        {site === "pandit" ? (
          <label className="mb__field">
            <span className="mb__label">Scenario</span>
            <select value={s.scenario} onChange={(e) => (s.screen === "home" ? setScreenState(e.target.value) : setScenario(e.target.value as ScenarioId))}>
              {SCENARIOS.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
        ) : (
          <label className="mb__field">
            <span className="mb__label">Role</span>
            <select value={s.role} onChange={(e) => setState({ role: e.target.value as RoleId })}>
              {ROLES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </label>
        )}
        {site === "pandit" && (
          <span className="mb__group" role="group" aria-label="Language">
            {MOCK_LANGS.map((l) => (
              <button key={l.code} type="button" className="mb__seg" data-lang={l.code} lang={l.code} aria-pressed={s.lang === l.code} title={l.label} onClick={() => setState({ lang: l.code })}>{l.short}</button>
            ))}
          </span>
        )}
        <span className="mb__group" role="group" aria-label="Theme">
          {(["auto", "light", "dark"] as const).map((m) => (
            <button key={m} type="button" className="mb__seg" aria-pressed={s.theme === m} onClick={() => setState({ theme: m })}>{m === "auto" ? "Auto" : m === "light" ? "Light" : "Dark"}</button>
          ))}
        </span>
        {site === "pandit" && (
          <span className="mb__group" role="group" aria-label="Platform">
            {PLATFORMS.map((p) => (
              <button key={p} type="button" className="mb__seg" data-platform={p} aria-pressed={s.platform === p} onClick={() => setPlatform(p)}>{PLATFORM_LABEL[p]}</button>
            ))}
          </span>
        )}
        {site === "pandit" && s.platform !== "website" && (
          <label className="mb__field">
            <span className="mb__label">Device</span>
            <select value={s.device} onChange={(e) => setPlatform(s.platform, e.target.value)}>
              {DEVICES[s.platform].map((d) => <option key={d.id} value={d.id}>{d.label}</option>)}
            </select>
          </label>
        )}
        <button type="button" className="mb__btn" title="Triple-tap an empty part of the page, or press M, to bring the bar back" onClick={() => { setMore(false); setState({ bar: false }); }}>Hide (triple-tap to show)</button>
      </div>
    </div>
  );
}
