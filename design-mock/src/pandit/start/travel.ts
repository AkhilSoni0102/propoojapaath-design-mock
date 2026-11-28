// The one logo that travels (decisions: "the one logo that travels into the top bar"), the same
// approach as the website's travel.ts, done the simple way because the mock is one page. A still
// copy of the leaving screen's logo is lifted out of the page, the next screen is shown, and the
// copy moves (transform only: 0.95 s, var(--ease-travel) = cubic-bezier(0.6, 0, 0.2, 1)) into that
// screen's logo slot ([data-logo-slot], or the small top-bar logo on Home) and shrinks or grows
// into it. The real logo there stays hidden only until the copy lands, so there is only ever one
// logo on screen; the incoming screen fades in by opacity only meanwhile.
// Used by: the reveal (to the language list or Home), the language list (to the welcome rings),
// the last welcome slide (to sign-in) and an accepted code (to Home's top bar).
// Only from a tap on the screen itself: a screen picked in the mock bar just shows (no flight).
// Reduced motion or settle(): no copy, no timer, the next screen just shows.
// Whatever goes wrong, a safety timer removes the copy and shows the logo again.
import { getState } from "../../mock/store";

const SLOTS = "[data-logo-slot], .k-top__logo";
const LOOK_MS = 1000;   // how long to look for the next screen's slot
const SAFETY_MS = 1500; // the flight is 950 ms: the copy never outlives this

function reduced(): boolean {
  if (getState().settled) return true;
  try { return !!window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches; } catch { return false; }
}

export function travelLogo(sourceSelector: string, navigate: () => void): void {
  const src = document.querySelector<HTMLElement>(sourceSelector);
  const from = src?.getBoundingClientRect();
  if (reduced() || !src || !from || from.width === 0) { navigate(); return; }

  const ghost = document.createElement("div");
  ghost.className = "start-fly";
  ghost.setAttribute("aria-hidden", "true");
  const copy = src.cloneNode(true) as HTMLElement;
  copy.removeAttribute("data-logo-slot");
  copy.classList.remove("start-awaiting");
  for (const el of copy.querySelectorAll("[data-logo-slot]")) el.removeAttribute("data-logo-slot");
  copy.style.setProperty("--lr-size", `${from.width}px`);
  ghost.append(copy);
  ghost.style.left = `${from.left}px`;
  ghost.style.top = `${from.top}px`;
  ghost.style.width = `${from.width}px`;
  ghost.style.height = `${from.height}px`;
  document.body.append(ghost);
  const html = document.documentElement;
  // the next screen's words wait until the logo has landed, and the screen fades in by opacity only
  html.classList.add("start-landing");

  navigate();

  let ended = false;
  let target: Element | undefined;
  const end = () => {
    if (ended) return;
    ended = true;
    window.clearTimeout(safety);
    target?.classList.remove("start-awaiting");
    // the screens that faded in rest as they are: taking the class away must not start their usual entry again
    for (const el of document.querySelectorAll<HTMLElement>(".k-enter, .start-enter")) el.style.animation = "none";
    html.classList.remove("start-landing");
    ghost.remove();
  };
  const safety = window.setTimeout(end, SAFETY_MS + LOOK_MS);

  const started = performance.now();
  const look = () => {
    if (ended) return;
    target = Array.from(document.querySelectorAll(SLOTS)).find((el) => !ghost.contains(el) && el.getBoundingClientRect().width > 0);
    if (!target) {
      if (performance.now() - started < LOOK_MS) { requestAnimationFrame(look); return; }
      ghost.classList.add("is-gone");
      window.setTimeout(end, 400);
      return;
    }
    target.classList.add("start-awaiting");
    const to = target.getBoundingClientRect();
    const scale = to.width / from.width;
    const dx = to.left + to.width / 2 - (from.left + from.width / 2);
    const dy = to.top + to.height / 2 - (from.top + from.height / 2);
    if (scale < 0.4) ghost.classList.add("is-small");
    ghost.style.transform = `translate(${dx}px, ${dy}px) scale(${scale})`;
    ghost.addEventListener("transitionend", (e) => { if (e.propertyName === "transform") end(); });
    window.setTimeout(end, SAFETY_MS);
  };
  // two frames: the next screen has been painted, so its slot can be measured
  requestAnimationFrame(() => requestAnimationFrame(look));
}
