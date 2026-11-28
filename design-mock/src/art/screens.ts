// The art package's screen list (wired into PANDIT_SCREENS in src/pandit/main.tsx).
import type { ScreenDef } from "../mock/registry";
import { ArtGallery } from "./Gallery";

export const screens: ScreenDef[] = [
  { id: "art", pkg: "art", name: "Pictures (every drawing)", states: ["cream", "maroon"], layout: "bare", component: ArtGallery },
];
