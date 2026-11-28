import "./strings";
import type { ScreenDef } from "../../mock/registry";
import * as S from "./screens";

// Identity gained states for the whole path (reported to the integrator): the DigiLocker hand-off
// stand-in and its result, the back of the ID card, and the calm "could not verify" outcome.
export const screens: ScreenDef[] = [
  { id: "identity", pkg: "verify", name: "12 Identity", states: ["choose", "digilocker", "digilocker-handoff", "digilocker-done", "selfie", "id-photo", "id-back", "being-checked", "verified", "not-verified"], layout: "step", component: S.Identity },
  // device check (P-22): the apps' own permission prompts first; the website's blocked help for Chrome and for
  // iPhone Safari, and a computer without a camera
  { id: "device-check", pkg: "verify", name: "15 Mic and camera check", states: ["default", "system-ask", "mic-ok", "camera-ok", "blocked", "blocked-safari", "no-camera"], layout: "step", component: S.DeviceCheck,
    statePlatforms: { "system-ask": ["android", "ios"], "blocked-safari": ["website"], "no-camera": ["website"] } },
  // recitation (P-23): "interrupted" = system Back or Home during the countdown or the recording (no try used)
  { id: "recite", pkg: "verify", name: "16 Recitation", states: ["ready", "countdown", "recording", "interrupted", "review", "sending", "verified", "checking", "not-passed", "tries-used"], layout: "step", component: S.Recite },
  { id: "profile-preview", pkg: "verify", name: "17 Profile preview", states: ["default"], layout: "step", component: S.ProfilePreview },
  // submit (P-21): the apps' system notification prompt; the website's SMS line for iPhone Safari (no web push there)
  { id: "submit", pkg: "verify", name: "18 Submit", states: ["default", "notify-ask", "notify-system", "sms", "submitted"], layout: "step", component: S.Submit,
    statePlatforms: { "notify-system": ["android", "ios"], sms: ["website"] } },
];
