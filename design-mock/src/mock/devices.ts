// The three platforms the pandit side ships on (Phase 1): the website, the Android app and the iOS
// app. The admin portal is a website only. This file is plain data, shared by the store, the device
// frame, the mock bar, the test hook and (by copy) the screenshot tool.
//
// The look never changes per platform. A platform only decides: which screens and states exist,
// the safe areas (status bar, notch, navigation bar, home indicator), the neutral system stand-ins
// (src/mock/system.tsx) and a few words. See SCREENS.md, "Platforms".

export type Platform = "website" | "android" | "ios";

export interface DeviceDef {
  id: string;
  /** Mock bar label. */
  label: string;
  /** The device's own screen size (screenshot default; the frame's column width). */
  width: number;
  height: number;
  /** Mirrors tokens.css (:root[data-platform][data-device]): the source of truth is the CSS. */
  safeTop: number;
  safeBottom: number;
}

export const PLATFORMS: Platform[] = ["website", "android", "ios"];
export const PLATFORM_LABEL: Record<Platform, string> = { website: "Website", android: "Android", ios: "iOS" };

export const DEVICES: Record<Exclude<Platform, "website">, DeviceDef[]> = {
  android: [
    { id: "buttons", label: "3-button", width: 360, height: 780, safeTop: 24, safeBottom: 48 },
    { id: "gesture", label: "Gesture", width: 412, height: 915, safeTop: 24, safeBottom: 24 },
  ],
  ios: [
    { id: "notch", label: "iPhone (notch)", width: 390, height: 844, safeTop: 47, safeBottom: 34 },
    { id: "se", label: "iPhone SE", width: 375, height: 667, safeTop: 20, safeBottom: 0 },
    { id: "island", label: "iPhone (Dynamic Island)", width: 430, height: 932, safeTop: 59, safeBottom: 34 },
  ],
};

/** The first device of each app platform is its default. The website has no device (""). */
export const defaultDevice = (p: Platform): string => (p === "website" ? "" : DEVICES[p][0].id);

export function deviceDef(p: Platform, device: string): DeviceDef | undefined {
  return p === "website" ? undefined : DEVICES[p].find((d) => d.id === device);
}

export const isPlatform = (v: unknown): v is Platform => v === "website" || v === "android" || v === "ios";

/** Validates a platform / device pair; returns the device to use (the default when none is given). */
export function checkPlatform(p: unknown, device?: unknown): { platform: Platform; device: string } {
  if (!isPlatform(p)) throw new Error(`platform must be website, android or ios (got "${String(p)}")`);
  if (p === "website") {
    if (device) throw new Error(`the website has no device (got "${String(device)}")`);
    return { platform: p, device: "" };
  }
  const d = device ? String(device) : defaultDevice(p);
  if (!deviceDef(p, d)) throw new Error(`${p} device must be ${DEVICES[p].map((x) => x.id).join(", ")} (got "${d}")`);
  return { platform: p, device: d };
}
