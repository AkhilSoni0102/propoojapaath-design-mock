import type { ScreenDef } from "../../mock/registry";
import * as S from "./screens";

// States added by the work builder: pandit "reject", listening "audit", identity-checks "documents",
// change-requests "payout".
export const screens: ScreenDef[] = [
  { id: "signin", pkg: "work", name: "Sign-in", states: ["password", "code", "error"], layout: "gate", phoneOk: true, component: S.SignIn },
  { id: "no-access", pkg: "work", name: "No access", states: ["default"], layout: "gate", phoneOk: true, component: S.NoAccess },
  { id: "dashboard", pkg: "work", name: "Dashboard", states: ["default"], layout: "console", nav: "dashboard", phoneOk: true, component: S.Dashboard },
  { id: "pandits", pkg: "work", name: "Pandits", states: ["default", "filtered", "empty", "needs-review"], layout: "console", nav: "pandits", component: S.Pandits },
  { id: "pandit", pkg: "work", name: "Pandit page", states: ["overview", "identity", "pujas", "recitations", "areas", "history", "ask-changes", "reject", "decided", "helped-by-me"], layout: "console", nav: "pandits", component: S.Pandit },
  { id: "listening", pkg: "work", name: "Listening queue", states: ["default", "labelled", "audit", "empty"], layout: "console", nav: "listening", phoneOk: true, component: S.Listening },
  { id: "identity-checks", pkg: "work", name: "Identity checks", states: ["default", "documents", "empty"], layout: "console", nav: "identity-checks", phoneOk: true, component: S.IdentityChecks },
  { id: "change-requests", pkg: "work", name: "Change requests", states: ["default", "payout", "empty"], layout: "console", nav: "change-requests", phoneOk: true, component: S.ChangeRequests },
  { id: "helping", pkg: "work", name: "Helping a pandit", states: ["list", "waiting", "helping", "locked-step"], layout: "console", nav: "helping", component: S.Helping },
  { id: "suspend", pkg: "work", name: "Suspend and reinstate", states: ["suspend", "reinstate"], layout: "console", nav: "pandits", component: S.Suspend },
];
