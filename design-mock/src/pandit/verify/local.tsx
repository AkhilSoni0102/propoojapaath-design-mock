// Small local pieces the kit does not have yet (listed under needs_from_kit for the integrator):
// liveness prompt pictures, a bell picture, the ID-card guide, a gold tick seal, a timer that runs
// only when asked, and a check for the phone's own reduced-motion setting.
import { useEffect, useRef, type ReactNode } from "react";
import { Icon } from "../../kit";
import { useReducedMotion } from "../../mock/store";

/** setTimeout that runs only while `on` is true, and never under reduced motion or after settle(). */
export function useStepTimer(on: boolean, fn: () => void, ms: number, deps: unknown[]) {
  const reduced = useReducedMotion();
  const cb = useRef(fn);
  cb.current = fn;
  useEffect(() => {
    if (!on || reduced) return;
    const id = window.setTimeout(() => cb.current(), ms);
    return () => window.clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on, reduced, ms, ...deps]);
}

/** Hook: true when no step timer will run (the phone asks for reduced motion, or settle() was called),
 *  so the manual paths ("Start now", step-by-step prompts, Continue) must take over. Call it at the top
 *  of a component like any hook. */
export function prefersReducedMotion(): boolean {
  return useReducedMotion();
}

function Frame({ size = 72, children }: { size?: number; children: ReactNode }) {
  return (
    <svg className="art" width={size} height={size} viewBox="0 0 96 96" aria-hidden="true" focusable="false">
      <circle className="art-bg" cx="48" cy="48" r="48" />
      {children}
    </svg>
  );
}

export type Liveness = "look" | "blink" | "turn";

/** Liveness prompts as two-tone pictures: a face looking straight, eyes closed, head turned. */
export function LivenessArt({ kind, size = 72 }: { kind: Liveness; size?: number }) {
  const face = kind === "turn"
    ? <path className="art-m" d="M36 30c6-8 22-9 30 1 6 8 6 22 0 32-6 9-18 12-27 6-9-7-12-26-3-39Z" />
    : <ellipse className="art-m" cx="48" cy="48" rx="20" ry="25" />;
  const eyes = kind === "blink"
    ? <><rect className="art-gl" x="36" y="45" width="9" height="3" rx="1.5" /><rect className="art-gl" x="51" y="45" width="9" height="3" rx="1.5" /></>
    : kind === "turn"
      ? <><circle className="art-gl" cx="52" cy="46" r="3.4" /><circle className="art-gl" cx="63" cy="46" r="3" /></>
      : <><circle className="art-gl" cx="40" cy="46" r="3.4" /><circle className="art-gl" cx="56" cy="46" r="3.4" /></>;
  const tilak = kind === "turn" ? <rect className="art-g" x="55" y="30" width="4" height="9" rx="2" /> : <rect className="art-g" x="46" y="29" width="4" height="9" rx="2" />;
  const cue = kind === "turn"
    ? <path className="art-g" d="M12 52c2-12 8-20 16-24l-1 6 7-2-6-6 1 4c-10 4-17 13-19 22Z" />
    : kind === "blink"
      ? <><rect className="art-g" x="16" y="44" width="10" height="3" rx="1.5" /><rect className="art-g" x="70" y="44" width="10" height="3" rx="1.5" /></>
      : <><path className="art-g" d="M14 26v-8h8v3h-5v5Z" /><path className="art-g" d="M82 26v-8h-8v3h5v5Z" /><path className="art-g" d="M14 70v8h8v-3h-5v-5Z" /><path className="art-g" d="M82 70v8h-8v-3h5v-5Z" /></>;
  return <Frame size={size}>{cue}{face}{eyes}{tilak}</Frame>;
}

/** A temple bell in the two-tone picture style (the notification question). */
export function BellArt({ size = 96 }: { size?: number }) {
  return (
    <Frame size={size}>
      <rect className="art-m" x="45" y="14" width="6" height="10" rx="3" />
      <path className="art-g" d="M48 22c-12 0-18 9-18 22v12l-6 8h48l-6-8V44c0-13-6-22-18-22Z" />
      <rect className="art-gl" x="24" y="62" width="48" height="5" rx="2.5" />
      <circle className="art-m" cx="48" cy="74" r="6" />
      <path className="art-gl" d="M40 34c2-4 5-6 8-6v5c-2 0-4 1-5 3Z" />
    </Frame>
  );
}

/** The dashed card outline drawn over the camera stand-in for the ID photo, with a faint card. */
export function CardGuide({ side }: { side: "front" | "back" }) {
  return (
    <span className={`verify-cardguide is-${side}`} aria-hidden="true">
      <span className="verify-cardguide__card">
        {side === "front" ? <><i className="is-photo" /><i className="is-line" /><i className="is-line is-short" /></> : <><i className="is-wide" /><i className="is-wide is-short" /></>}
      </span>
    </span>
  );
}

/** A round gold seal with a tick (verified moments). */
export function TickSeal({ size = 72 }: { size?: number }) {
  return (
    <span className="verify-seal" style={{ width: size, height: size }} aria-hidden="true">
      <Icon name="check" size={Math.round(size * 0.5)} />
    </span>
  );
}
