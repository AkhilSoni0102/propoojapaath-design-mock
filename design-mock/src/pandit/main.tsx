// Pandit site entry (foundation). Assembles the registry from the builder packages.
import "../kit";
import { createRoot } from "react-dom/client";
import { initStore } from "../mock/store";
import { initRouter } from "../mock/router";
import { installHook } from "../mock/hook";
import { checkRegistry, type ScreenDef } from "../mock/registry";
import { PanditShell } from "./Shell";
import { KitScreen, KIT_STATES } from "./kit/KitScreen";
import { screens as start } from "./start";
import { screens as about } from "./about";
import { screens as offer } from "./offer";
import { screens as verify } from "./verify";
import { screens as app } from "./app";
import { screens as art } from "../art/screens";

const kit: ScreenDef[] = [
  { id: "kit", pkg: "kit", name: "Kit (every component)", states: KIT_STATES, layout: "bare", component: KitScreen,
    statePlatforms: {
      // the phone's own prompts and sheets exist only in the apps; the website uses the browser's
      "system-dialog": ["android", "ios"], "system-notify": ["android", "ios"], "system-mic": ["android", "ios"],
      "system-share": ["android", "ios"], "system-sms": ["android"], "system-quicktype": ["ios"],
    } },
];

export const PANDIT_SCREENS: ScreenDef[] = [...start, ...about, ...offer, ...verify, ...app, ...kit, ...art];

const problems = checkRegistry(PANDIT_SCREENS);
if (problems.length) console.warn("screen registry:\n" + problems.join("\n"));

initStore("pandit", { scenario: "new" });
initRouter(PANDIT_SCREENS, "reveal");
installHook();
createRoot(document.getElementById("root")!).render(<PanditShell />);
