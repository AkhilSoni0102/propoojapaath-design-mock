import type { ScreenDef } from "../../mock/registry";
import * as S from "./screens";

export const screens: ScreenDef[] = [
  { id: "catalogue", pkg: "manage", name: "Pujas and shlokas", states: ["pujas", "shlokas", "puja"], layout: "console", nav: "catalogue", component: S.Catalogue },
  { id: "shloka", pkg: "manage", name: "Shloka", states: ["text", "variants", "reference", "gate", "gate-failed", "pass-mark", "history"], layout: "console", nav: "catalogue", component: S.Shloka },
  // The Expert's only page; it works on a phone too (experts may not sit at a computer).
  { id: "expert", pkg: "manage", name: "Expert approvals", states: ["default", "sent-back", "empty"], layout: "console", nav: "expert", phoneOk: true, component: S.Expert },
  { id: "festivals", pkg: "manage", name: "Festivals", states: ["default", "edit"], layout: "console", nav: "festivals", component: S.Festivals },
  { id: "translations", pkg: "manage", name: "Translations", states: ["strings", "feedback"], layout: "console", nav: "translations", component: S.Translations },
  { id: "media", pkg: "manage", name: "Videos, voice, alerts", states: ["videos", "voice", "alerts"], layout: "console", nav: "media", component: S.Media },
  { id: "staff", pkg: "manage", name: "Staff and roles", states: ["list", "invite"], layout: "console", nav: "staff", component: S.Staff },
  { id: "audit", pkg: "manage", name: "Audit log", states: ["default"], layout: "console", nav: "audit", component: S.Audit },
  { id: "deletions", pkg: "manage", name: "Deletion requests", states: ["default"], layout: "console", nav: "deletions", component: S.Deletions },
  { id: "analytics", pkg: "manage", name: "Analytics", states: ["funnel", "status", "turnaround", "pass-rates", "coverage"], layout: "console", nav: "analytics", component: S.Analytics },
];
