// The mock-only toast ("Not on this platform", "App closed (system back)"). It is mock chrome, not
// product UI: drawn in the neutral mock colours by <MockToast> (src/mock/system.tsx). It goes away
// after a few seconds, on the next screen change, or on a tap; with reduced motion or after settle()
// it holds no timer and stays until then.
import { useSyncExternalStore } from "react";

let message: string | null = null;
let seq = 0;
const listeners = new Set<() => void>();
const emit = () => { for (const l of [...listeners]) l(); };

export function showMockToast(text: string) { message = text; seq++; emit(); }
export function clearMockToast() { if (message !== null) { message = null; emit(); } }
export const getMockToast = () => message;
export const mockToastSeq = () => seq;
export function useMockToast(): { message: string | null; seq: number } {
  const m = useSyncExternalStore((fn) => { listeners.add(fn); return () => { listeners.delete(fn); }; }, () => message);
  return { message: m, seq };
}
