import "./strings";
import type { ScreenDef } from "../../mock/registry";
import * as S from "./screens";

// States added by the about builder (beyond the foundation's list): name-photo saved;
// experience error, saved; tradition picker, error, saved; education chosen, camera, error, saved;
// intro video-added, error, saved.
export const screens: ScreenDef[] = [
  { id: "name-photo", pkg: "about", name: "1 Name and photo", states: ["empty", "filled", "error", "saved"], layout: "step", component: S.NamePhoto },
  { id: "experience", pkg: "about", name: "2 Experience and languages", states: ["empty", "chosen", "error", "saved"], layout: "step", component: S.Experience },
  { id: "tradition", pkg: "about", name: "3 Tradition", states: ["empty", "chosen", "fix", "picker", "error", "saved"], layout: "step", component: S.Tradition },
  { id: "education", pkg: "about", name: "4 Education", states: ["empty", "chosen", "camera", "certificate", "error", "saved"], layout: "step", component: S.Education },
  { id: "intro", pkg: "about", name: "5 A few words about you", states: ["empty", "typed", "dictating", "video", "video-added", "error", "saved"], layout: "step", component: S.Intro },
];
