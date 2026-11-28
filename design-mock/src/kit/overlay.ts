// Where sheets, toasts and the system stand-ins are drawn (P-06).
//
// .k-app (and the portal's .oc) are size containers, and a container is the containing block for
// position: fixed. A sheet drawn inside one therefore lands at the bottom of a long page instead of
// the bottom of the screen. So they portal out:
//  - website: into one .k-overlay layer at the end of <body> (fixed to the window);
//  - android / ios: into the device frame's .pf-overlay (fixed to the device's screen).
// Both layers are also named "app" containers, so @container app rules still apply inside them.
import { useSyncExternalStore } from "react";
import { usePlatform } from "../mock/store";

let frameLayer: HTMLElement | null = null;
const listeners = new Set<() => void>();
const subscribe = (fn: () => void) => { listeners.add(fn); return () => { listeners.delete(fn); }; };

/** The device frame hands its overlay element in (ref callback) and out (null). */
export function setFrameOverlay(el: HTMLElement | null) {
  if (el === frameLayer) return;
  frameLayer = el;
  for (const l of [...listeners]) l();
}

let bodyLayer: HTMLElement | null = null;
function bodyOverlay(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  if (!bodyLayer || !bodyLayer.isConnected) {
    bodyLayer = document.createElement("div");
    bodyLayer.className = "k-overlay";
    document.body.appendChild(bodyLayer);
  }
  return bodyLayer;
}

/** The element to createPortal into, or null for one render while the device frame mounts. */
export function useOverlayRoot(): HTMLElement | null {
  const { platform } = usePlatform();
  const frame = useSyncExternalStore(subscribe, () => frameLayer);
  return platform === "website" ? bodyOverlay() : frame;
}
