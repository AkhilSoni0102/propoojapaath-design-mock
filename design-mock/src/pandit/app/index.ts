import "./strings";
import type { ScreenDef } from "../../mock/registry";
import * as S from "./screens";
import { setScenario, setState, scenarioPatch } from "../../mock/store";
import type { ScenarioId } from "../../data/scenarios";

// Home's states are the scenarios: switching the state also switches the scenario (see the shell).
// Added by the app builder: "after-recitation" = the verified scenario right after Lakshmi Puja passed
// (its ring lights, the next-step card moves on to the next puja).
export const HOME_STATES = ["new", "part-way", "ready-to-submit", "under-review", "changes-requested", "rejected", "suspended", "verified", "after-recitation"];

function homeState(s: string) {
  if (s === "after-recitation") {
    const p = scenarioPatch("verified");
    setState({ ...p, pujaStates: { ...p.pujaStates, "lakshmi-puja": "verified" }, unread: (p.unread ?? 0) + 1 });
    return;
  }
  setScenario(s as ScenarioId);
}

export const screens: ScreenDef[] = [
  { id: "home", pkg: "app", name: "Home", states: HOME_STATES, layout: "tab", tab: "home", component: S.Home, onState: homeState },
  { id: "my-pujas", pkg: "app", name: "My pujas", states: ["default"], layout: "tab", tab: "pujas", component: S.MyPujas },
  { id: "availability", pkg: "app", name: "Availability", states: ["default", "paused", "saved"], layout: "tab", tab: "availability", component: S.Availability },
  { id: "profile", pkg: "app", name: "Profile", states: ["default", "verified"], layout: "tab", tab: "profile", component: S.Profile },
  { id: "public-preview", pkg: "app", name: "How families see you", states: ["default", "share-sheet", "shared"], layout: "inner", tab: "profile", titleKey: "app.title.preview", component: S.PublicPreview, statePlatforms: { "share-sheet": ["android", "ios"] } },
  { id: "refer", pkg: "app", name: "Refer a pandit", states: ["default", "share-sheet", "shared"], layout: "inner", tab: "profile", titleKey: "app.title.refer", hasTitle: true, component: S.Refer, statePlatforms: { "share-sheet": ["android", "ios"] } },
  { id: "updates", pkg: "app", name: "Updates", states: ["default", "empty"], layout: "inner", tab: "home", titleKey: "kit.updates", component: S.Updates },
  { id: "help", pkg: "app", name: "Help", states: ["default"], layout: "inner", tab: "profile", titleKey: "app.title.help", hasTitle: true, component: S.Help },
  { id: "account", pkg: "app", name: "My account", states: ["default", "paused", "notify-blocked", "notify-sms", "delete-ask", "delete-requested"], layout: "inner", tab: "profile", titleKey: "kit.myAccount", component: S.Account, statePlatforms: { "notify-sms": ["website"] } },
  { id: "assisted", pkg: "app", name: "Allow a helper", states: ["ask", "allowed", "ended"], layout: "bare", component: S.Assisted },
  { id: "update-app", pkg: "app", name: "System: please update", states: ["default"], layout: "bare", component: S.UpdateApp, platforms: ["android", "ios"] },
  { id: "offline", pkg: "app", name: "System: offline", states: ["default"], layout: "bare", component: S.Offline },
  { id: "open-browser", pkg: "app", name: "System: open in Chrome or Safari", states: ["default", "iphone"], layout: "bare", component: S.OpenBrowser, platforms: ["website"] },
];
