// Portal roles and sample staff. Permission matrix: docs/phase-1-plan.md "Admin portal";
// side-list groups: docs/design-decisions.md (Work, Content, Insights, Settings).
export type RoleId = "super" | "reviewer" | "support" | "content" | "analyst" | "expert";

export const ROLES: { id: RoleId; name: string; note: string }[] = [
  { id: "super", name: "Super admin", note: "Everything, including pass marks, staff and the audit log" },
  { id: "reviewer", name: "Reviewer", note: "Reviews pandits, identity and recitations; suspends" },
  { id: "support", name: "Support staff", note: "Finds pandits and helps them sign up" },
  { id: "content", name: "Content manager", note: "Pujas, shlokas, festivals, translations, videos" },
  { id: "analyst", name: "Analyst", note: "Dashboards only" },
  { id: "expert", name: "Expert", note: "Approves puja and shloka texts only" },
];

export interface Staff {
  id: string;
  name: string;
  initial: string;
  email: string;
  roles: RoleId[];
  lastSeen: string;
  twoFactor: boolean;
  status: "active" | "invited" | "disabled";
}

export const STAFF: Staff[] = [
  { id: "s-1", name: "Nisha Verma", initial: "N", email: "nisha@propoojapaath.example", roles: ["super"], lastSeen: "Today 09:12", twoFactor: true, status: "active" },
  { id: "s-2", name: "Arjun Mehta", initial: "A", email: "arjun@propoojapaath.example", roles: ["reviewer"], lastSeen: "Today 10:40", twoFactor: true, status: "active" },
  { id: "s-3", name: "Meera Iyer", initial: "M", email: "meera@propoojapaath.example", roles: ["support"], lastSeen: "Today 11:05", twoFactor: true, status: "active" },
  { id: "s-4", name: "Kavita Rao", initial: "K", email: "kavita@propoojapaath.example", roles: ["content"], lastSeen: "Yesterday", twoFactor: true, status: "active" },
  { id: "s-5", name: "Sanjay Gupta", initial: "S", email: "sanjay@propoojapaath.example", roles: ["analyst"], lastSeen: "22 Nov", twoFactor: true, status: "active" },
  { id: "s-6", name: "Acharya Vishwanath Dixit", initial: "V", email: "vishwanath@propoojapaath.example", roles: ["expert"], lastSeen: "21 Nov", twoFactor: true, status: "active" },
  { id: "s-7", name: "Pooja Nair", initial: "P", email: "pooja@propoojapaath.example", roles: ["reviewer", "support"], lastSeen: "-", twoFactor: false, status: "invited" },
];

/** The signed-in person for each role in the mock. */
export const SIGNED_IN: Record<RoleId, Staff> = {
  super: STAFF[0], reviewer: STAFF[1], support: STAFF[2], content: STAFF[3], analyst: STAFF[4], expert: STAFF[5],
};

export type Capability =
  | "pandits" | "identity_full" | "identity_masked" | "payout" | "review" | "identity_review" | "recitations"
  | "suspend" | "assist" | "catalogue" | "content_ops" | "pass_mark" | "staff" | "audit" | "deletions"
  | "analytics" | "analytics_own" | "analytics_content" | "expert";

// The super admin does NOT approve texts: the client's experts do (decisions; the staff page's own table says so).
export const CAN: Record<RoleId, Capability[]> = {
  super: ["pandits", "identity_full", "payout", "review", "identity_review", "recitations", "suspend", "assist", "catalogue", "content_ops", "pass_mark", "staff", "audit", "deletions", "analytics"],
  reviewer: ["pandits", "identity_full", "review", "identity_review", "recitations", "suspend", "analytics_own"],
  support: ["pandits", "identity_masked", "assist"],
  content: ["catalogue", "content_ops", "analytics_content"],
  analyst: ["analytics"],
  expert: ["expert"],
};
export const can = (role: RoleId, c: Capability) => CAN[role].includes(c);
