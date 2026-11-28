// Portal side list (foundation): four groups, an icon on every item, a gold count on every queue
// (only queues: pages where work waits for the signed-in person).
// Each role sees only what the capability matrix allows (src/data/staff.ts). Counts are sample data.
import type { IconName } from "../kit";
import { can, type Capability, type RoleId } from "../data/staff";

export interface NavItem { id: string; screen: string; state?: string; label: string; icon: IconName; caps: Capability[]; count?: number }
export interface NavGroup { id: string; label: string; items: NavItem[] }

export const NAV: NavGroup[] = [
  { id: "work", label: "Work", items: [
    { id: "dashboard", screen: "dashboard", label: "Dashboard", icon: "chart", caps: ["pandits"] },
    { id: "pandits", screen: "pandits", label: "Pandits", icon: "users", caps: ["pandits"] },
    // the main application queue (the Pandits list filtered to applications waiting for a decision)
    { id: "applications", screen: "pandits", state: "needs-review", label: "Applications", icon: "eye", caps: ["review"], count: 5 },
    { id: "listening", screen: "listening", label: "Listening", icon: "wave", caps: ["recitations"], count: 7 },
    { id: "identity-checks", screen: "identity-checks", label: "Identity checks", icon: "idcard", caps: ["identity_review"], count: 3 },
    { id: "change-requests", screen: "change-requests", label: "Change requests", icon: "edit", caps: ["review"], count: 2 },
    { id: "helping", screen: "helping", label: "Helping pandits", icon: "headset", caps: ["assist"], count: 1 },
  ] },
  { id: "content", label: "Content", items: [
    { id: "catalogue", screen: "catalogue", label: "Pujas and shlokas", icon: "book", caps: ["catalogue"] },
    { id: "expert", screen: "expert", label: "Expert approvals", icon: "star", caps: ["expert"], count: 4 },
    { id: "festivals", screen: "festivals", label: "Festivals", icon: "calendar", caps: ["catalogue"] },
    { id: "translations", screen: "translations", label: "Translations", icon: "globe", caps: ["content_ops"], count: 5 },
    { id: "media", screen: "media", label: "Videos, voice, alerts", icon: "video", caps: ["content_ops"] },
  ] },
  { id: "insights", label: "Insights", items: [
    { id: "analytics", screen: "analytics", label: "Analytics", icon: "chart", caps: ["analytics", "analytics_own", "analytics_content"] },
  ] },
  { id: "settings", label: "Settings", items: [
    { id: "staff", screen: "staff", label: "Staff and roles", icon: "users", caps: ["staff"] },
    { id: "audit", screen: "audit", label: "Audit log", icon: "list", caps: ["audit"] },
    // no count: deletions run by themselves, so nothing waits for anyone here
    { id: "deletions", screen: "deletions", label: "Deletion requests", icon: "trash", caps: ["deletions"] },
  ] },
];

export const navItem = (id: string) => NAV.flatMap((g) => g.items).find((i) => i.id === id);
export const allowed = (role: RoleId, item: NavItem) => item.caps.some((c) => can(role, c));
export const navFor = (role: RoleId): NavGroup[] => NAV.map((g) => ({ ...g, items: g.items.filter((i) => allowed(role, i)) }));
/** Where a role lands after signing in. */
export const homeFor = (role: RoleId) => navFor(role).flatMap((g) => g.items)[0]?.screen ?? "no-access";
