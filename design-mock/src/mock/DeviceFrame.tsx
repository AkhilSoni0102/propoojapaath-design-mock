// The device frame (P-04): mock chrome only, never product UI. It wraps the pandit .k-app when the
// platform is android or ios and draws what the phone draws around an edge-to-edge app:
//  - the status bar (time, signal, wifi, battery) in a zero-height sticky strip, var(--safe-top) tall;
//  - the notch (iPhone) or the Dynamic Island;
//  - the Android navigation bar (3 buttons with a live Back, or the gesture handle) or the iPhone
//    home indicator, fixed to the bottom of the device's screen;
//  - the .pf-overlay layer that sheets, toasts and the system stand-ins portal into (kit/overlay.ts).
// Every glyph is var(--ink) over a transparent bar, so the screen's own --bg (or --open-bg) runs
// behind it and it follows the theme. The website renders no frame at all: the browser is the frame.
import { useEffect, useState, type ReactNode } from "react";
import { usePlatform } from "./store";
import { deviceDef, type Platform } from "./devices";
import { systemBack, systemHome } from "./back";
import { setFrameOverlay } from "../kit/overlay";
import { MockToast } from "./system";
import "./frame.css";

/** True when the window is wider than the device: draw the column with a bezel outline on a neutral backdrop. */
function useBezel(width: number): boolean {
  const q = `(min-width: ${width + 1}px)`;
  const [on, setOn] = useState(() => typeof window !== "undefined" && !!window.matchMedia && window.matchMedia(q).matches);
  useEffect(() => {
    if (!window.matchMedia) return;
    const m = window.matchMedia(q);
    const f = () => setOn(m.matches);
    f();
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, [q]);
  return on;
}

export function DeviceFrame({ children }: { children: ReactNode }) {
  const { platform, device } = usePlatform();
  const def = deviceDef(platform, device);
  const bezel = useBezel(def?.width ?? 100000);
  // Escape is system Back in the apps (Android's Back key; on iOS it stands in for the edge swipe).
  useEffect(() => {
    if (platform === "website") return;
    const k = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      e.preventDefault();
      systemBack();
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  }, [platform]);
  if (platform === "website" || !def) return <>{children}<MockToast /></>;
  return (
    <div className={`pf${bezel ? " is-bezel" : ""}`} data-pf={`${platform}-${device}`}>
      <StatusBar platform={platform} device={device} />
      {children}
      {platform === "android" ? <AndroidNav device={device} /> : device !== "se" ? <span className="pf-home" aria-hidden="true" /> : null}
      <div className="pf-overlay k-overlay" ref={setFrameOverlay} />
      <MockToast />
    </div>
  );
}

// ---------------- status bar ----------------
function StatusBar({ platform, device }: { platform: Exclude<Platform, "website">; device: string }) {
  const ios = platform === "ios";
  return (
    <div className="pf-status" aria-hidden="true">
      <div className={`pf-status__strip pf-status--${platform}-${device}`}>
        {ios && device === "se" ? (
          <>
            <span className="pf-status__side"><Signal /><Wifi /></span>
            <span className="pf-status__time">9:41</span>
            <span className="pf-status__side is-end"><Battery /></span>
          </>
        ) : (
          <>
            <span className="pf-status__time">{ios ? "9:41" : "12:30"}</span>
            {ios && <span className={`pf-cutout is-${device}`} />}
            <span className="pf-status__side is-end"><Signal /><Wifi />{!ios && <span className="pf-status__gap" />}<Battery /></span>
          </>
        )}
      </div>
    </div>
  );
}

const Signal = () => (
  <svg className="pf-glyph" width="18" height="14" viewBox="0 0 18 14" aria-hidden="true">
    <rect x="1" y="9" width="3" height="4" rx="0.8" /><rect x="5.5" y="6.5" width="3" height="6.5" rx="0.8" />
    <rect x="10" y="4" width="3" height="9" rx="0.8" /><rect x="14.5" y="1" width="3" height="12" rx="0.8" />
  </svg>
);
const Wifi = () => (
  <svg className="pf-glyph" width="17" height="13" viewBox="0 0 17 13" aria-hidden="true">
    <path d="M8.5 12.5 6 9.6a3.6 3.6 0 0 1 5 0L8.5 12.5ZM3.6 7.2a6.9 6.9 0 0 1 9.8 0l-1.3 1.4a5 5 0 0 0-7.2 0L3.6 7.2ZM1.2 4.6a10.3 10.3 0 0 1 14.6 0L14.5 6a8.4 8.4 0 0 0-12 0L1.2 4.6Z" />
  </svg>
);
const Battery = () => (
  <svg className="pf-glyph is-battery" width="26" height="13" viewBox="0 0 26 13" aria-hidden="true">
    <rect className="pf-glyph__line" x="0.75" y="0.75" width="21.5" height="11.5" rx="3.2" />
    <rect x="2.6" y="2.6" width="15" height="7.8" rx="1.8" />
    <path d="M23.8 4.3c.8.3 1.4 1.1 1.4 2.2s-.6 1.9-1.4 2.2V4.3Z" />
  </svg>
);

// ---------------- Android navigation bar ----------------
function AndroidNav({ device }: { device: string }) {
  if (device === "gesture") return <div className="pf-nav is-gesture" aria-hidden="true"><span className="pf-nav__handle" /></div>;
  return (
    <nav className="pf-nav is-buttons" aria-label="Android navigation bar (system)">
      <button type="button" className="pf-nav__key" aria-label="System back" title="System back (also: Escape)" onClick={() => systemBack()}>
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path className="pf-glyph__line" d="M15.5 3.5v15L4.5 11z" /></svg>
      </button>
      <button type="button" className="pf-nav__key" aria-label="System home" title="System home" onClick={() => systemHome()}>
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><circle className="pf-glyph__line" cx="11" cy="11" r="8" /></svg>
      </button>
      <span className="pf-nav__key is-still" aria-hidden="true">
        <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><rect className="pf-glyph__line" x="4" y="4" width="14" height="14" rx="2" /></svg>
      </span>
    </nav>
  );
}
