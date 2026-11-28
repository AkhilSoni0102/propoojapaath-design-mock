// Portal entry (foundation). English only (decisions); light by default, dark follows the computer.
import "../kit";
import { createRoot } from "react-dom/client";
import { initStore } from "../mock/store";
import { initRouter } from "../mock/router";
import { installHook } from "../mock/hook";
import { checkRegistry, type ScreenDef } from "../mock/registry";
import { AdminShell } from "./Shell";
import { screens as work } from "./work";
import { screens as manage } from "./manage";

export const ADMIN_SCREENS: ScreenDef[] = [...work, ...manage];

const problems = checkRegistry(ADMIN_SCREENS);
if (problems.length) console.warn("screen registry:\n" + problems.join("\n"));

initStore("admin", { role: "super", scenario: "under-review" });
initRouter(ADMIN_SCREENS, "signin");
installHook();
createRoot(document.getElementById("root")!).render(<AdminShell />);
