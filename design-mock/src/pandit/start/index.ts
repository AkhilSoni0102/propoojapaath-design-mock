import "./strings";
import type { ScreenDef } from "../../mock/registry";
import * as S from "./screens";

export const screens: ScreenDef[] = [
  { id: "reveal", pkg: "start", name: "Opening reveal", states: ["playing", "final"], layout: "bare", component: S.Reveal },
  { id: "language", pkg: "start", name: "Language list", states: ["default", "chosen"], layout: "bare", component: S.Language },
  { id: "welcome", pkg: "start", name: "Welcome (three slides)", states: ["slide-1", "slide-2", "slide-3"], layout: "bare", component: S.Welcome },
  { id: "sign-in", pkg: "start", name: "Sign in (mobile)", states: ["empty", "filled", "error", "sending"], layout: "bare", component: S.SignIn },
  // P-20: the code arrives differently per platform; the boxes, the resend ring and Change number do not.
  { id: "code", pkg: "start", name: "Code entry", states: ["empty", "sms-consent", "quicktype", "filled", "error", "wait"], layout: "bare", component: S.Code,
    statePlatforms: { "sms-consent": ["android"], quicktype: ["ios"] } },
  // P-19: iOS also offers Sign in with Apple (optional, like Google); never on the website or Android.
  { id: "google-link", pkg: "start", name: "Link Google (optional)", states: ["default", "linked", "linked-apple"], layout: "bare", component: S.GoogleLink,
    statePlatforms: { "linked-apple": ["ios"] } },
  { id: "consent", pkg: "start", name: "Consent", states: ["default", "agreed"], layout: "bare", component: S.Consent },
];
