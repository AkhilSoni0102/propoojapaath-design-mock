import "./strings";
import type { ScreenDef } from "../../mock/registry";
import * as S from "./screens";

export const screens: ScreenDef[] = [
  { id: "choose-pujas", pkg: "offer", name: "6 Choose pujas", states: ["none", "some"], layout: "step", component: S.ChoosePujas },
  { id: "puja-details", pkg: "offer", name: "7 Details per puja", states: ["first", "same-as-previous", "outlier-price"], layout: "step", component: S.PujaDetails },
  { id: "service-areas", pkg: "offer", name: "8 Service areas", states: ["list", "empty", "map", "fix"], layout: "step", component: S.ServiceAreas },
  { id: "weekly", pkg: "offer", name: "9 Weekly availability", states: ["default", "changed"], layout: "step", component: S.Weekly },
  { id: "days-off", pkg: "offer", name: "10 Days off and leave", states: ["default", "leave-added"], layout: "step", component: S.DaysOff },
  { id: "festivals", pkg: "offer", name: "11 Festival days", states: ["default", "answered"], layout: "step", component: S.Festivals },
  { id: "home-address", pkg: "offer", name: "13 Home address", states: ["prefilled", "edit"], layout: "step", component: S.HomeAddress },
  { id: "payout", pkg: "offer", name: "14 Bank or UPI", states: ["choose", "bank", "upi", "saved"], layout: "step", component: S.Payout },
];
