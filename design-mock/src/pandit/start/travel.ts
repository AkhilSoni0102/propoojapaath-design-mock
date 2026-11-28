// The one logo that travels (decisions: "the one logo that travels into the top bar"), ported from
// the mock's .po__fly. When the reveal ends, a still copy of the open lotus is lifted out of the
// page, the next screen is shown, and the copy flies to that screen's logo slot ([data-logo-slot],
// or the top bar logo on Home) and shrinks into it. The real logo there stays hidden until the
// copy lands, so there is only ever one logo on screen.
// Reduced motion or settle(): no copy, no timer, the next screen just shows.
// Plain DOM on purpose: the copy must outlive the reveal screen, which React unmounts.
import { getState } from "../../mock/store";

const SLOTS = "[data-logo-slot], .k-top__logo";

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
  copy.style.setProperty("--lr-size", `${from.width}px`);
  ghost.append(copy);
  ghost.style.left = `${from.left}px`;
  ghost.style.top = `${from.top}px`;
  ghost.style.width = `${from.width}px`;
  ghost.style.height = `${from.height}px`;
  document.body.append(ghost);
  // the next screen's words wait until the logo has landed, so the flight never crosses them
  document.documentElement.classList.add("start-landing");

  navigate();

  let ended = false;
  let target: Element | undefined;
  const end = () => {
    if (ended) return;
    ended = true;
    target?.classList.remove("start-awaiting");
    document.documentElement.classList.remove("start-landing");
    ghost.remove();
  };

  // Two frames: React has painted the next screen, so its slot can be measured.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    target = Array.from(document.querySelectorAll(SLOTS)).find((el) => el.getBoundingClientRect().width > 0);
    if (!target) {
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
    window.setTimeout(end, 1400); // safety: never leave the copy behind
  }));
}
