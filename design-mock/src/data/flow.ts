// The guided sign-up as data: one resumable chain, the same step screens reopen from Profile later.
// Order follows docs/phase-1-plan.md "Screens". Sign-in, code and consent come before step 1
// and are not counted. `screen` is the route id; `pkg` is the builder package that owns it.
export type Stage = "profile" | "identity" | "recitation" | "review";
export type Pkg = "start" | "about" | "offer" | "verify" | "app" | "kit";

export interface FlowStep {
  id: string;
  screen: string;
  stage: Stage;
  title: { en: string; hi: string; ml: string };
  pkg: Pkg;
  optional?: boolean;
  /** About how long the step takes, shown on the Home next-step card. */
  minutes: number;
  /** The section tile on the Profile tab that reopens this step. */
  section: string;
}

const f = (id: string, screen: string, stage: Stage, pkg: Pkg, minutes: number, section: string,
  en: string, hi: string, ml: string, optional = false): FlowStep =>
  ({ id, screen, stage, pkg, minutes, section, title: { en, hi, ml }, optional });

export const SIGNUP_FLOW: FlowStep[] = [
  f("name-photo", "name-photo", "profile", "about", 2, "about", "Your name and photo", "आपका नाम और फ़ोटो", "പേരും ഫോട്ടോയും"),
  f("experience", "experience", "profile", "about", 1, "about", "Experience and languages", "अनुभव और भाषाएँ", "അനുഭവവും ഭാഷകളും"),
  f("tradition", "tradition", "profile", "about", 2, "tradition", "Your tradition", "आपकी परंपरा", "നിങ്ങളുടെ പാരമ്പര്യം"),
  f("education", "education", "profile", "about", 2, "education", "Education", "शिक्षा", "വിദ്യാഭ്യാസം"),
  f("intro", "intro", "profile", "about", 3, "intro", "A few words about you", "अपने बारे में कुछ शब्द", "നിങ്ങളെക്കുറിച്ച് അൽപം"),
  f("choose-pujas", "choose-pujas", "profile", "offer", 2, "pujas", "Pujas you perform", "आप कौन सी पूजाएँ करते हैं", "നിങ്ങൾ ചെയ്യുന്ന പൂജകൾ"),
  f("puja-details", "puja-details", "profile", "offer", 3, "pujas", "Price and time for each puja", "हर पूजा की दक्षिणा और समय", "ഓരോ പൂജയുടെയും ദക്ഷിണയും സമയവും"),
  f("service-areas", "service-areas", "profile", "offer", 2, "areas", "Where you travel", "आप कहाँ तक जाते हैं", "എവിടെ വരെ പോകും"),
  f("weekly", "weekly", "profile", "offer", 1, "times", "When you are usually free", "आप आम तौर पर कब उपलब्ध हैं", "സാധാരണ എപ്പോഴാണ് സൗകര്യം"),
  f("days-off", "days-off", "profile", "offer", 1, "times", "Days off and leave", "छुट्टी के दिन", "അവധി ദിവസങ്ങൾ"),
  f("festivals", "festivals", "profile", "offer", 1, "times", "Festival days", "त्योहार के दिन", "ഉത്സവ ദിവസങ്ങൾ"),
  f("identity", "identity", "identity", "verify", 3, "identity", "Prove who you are", "अपनी पहचान दें", "നിങ്ങളുടെ തിരിച്ചറിയൽ"),
  f("home-address", "home-address", "identity", "offer", 1, "address", "Your home address (private)", "आपका घर का पता (निजी)", "വീട്ടുവിലാസം (സ്വകാര്യം)"),
  f("payout", "payout", "identity", "offer", 2, "payout", "Bank or UPI (optional)", "बैंक या UPI (वैकल्पिक)", "ബാങ്ക് അല്ലെങ്കിൽ UPI (ഐച്ഛികം)", true),
  f("device-check", "device-check", "recitation", "verify", 1, "recitation", "Check microphone and camera", "माइक और कैमरा जाँचें", "മൈക്കും ക്യാമറയും പരിശോധിക്കൂ"),
  f("recite", "recite", "recitation", "verify", 2, "recitation", "Recite one shloka", "एक श्लोक सुनाएँ", "ഒരു ശ്ലോകം ചൊല്ലൂ"),
  f("profile-preview", "profile-preview", "review", "verify", 1, "preview", "See your profile", "अपनी प्रोफ़ाइल देखें", "പ്രൊഫൈൽ കാണൂ"),
  f("submit", "submit", "review", "verify", 1, "submit", "Send for review", "जाँच के लिए भेजें", "പരിശോധനയ്ക്ക് അയയ്ക്കൂ"),
];

export const STAGES: { id: Stage; icon: string; name: { en: string; hi: string; ml: string } }[] = [
  { id: "profile", icon: "user", name: { en: "Profile", hi: "प्रोफ़ाइल", ml: "പ്രൊഫൈൽ" } },
  { id: "identity", icon: "shield", name: { en: "Identity", hi: "पहचान", ml: "രേഖ" } },
  { id: "recitation", icon: "mic", name: { en: "Recitation", hi: "पाठ", ml: "പാരായണം" } },
  { id: "review", icon: "eye", name: { en: "Review", hi: "जाँच", ml: "പരിശോധന" } },
];

/** Profile-tab sections (tiles). Each reopens the first flow step that names it. */
export const SECTIONS: { id: string; icon: string; name: { en: string; hi: string; ml: string } }[] = [
  { id: "about", icon: "user", name: { en: "About you", hi: "आपके बारे में", ml: "നിങ്ങളെക്കുറിച്ച്" } },
  { id: "tradition", icon: "flame", name: { en: "Tradition", hi: "परंपरा", ml: "പാരമ്പര്യം" } },
  { id: "education", icon: "book", name: { en: "Education", hi: "शिक्षा", ml: "വിദ്യാഭ്യാസം" } },
  { id: "intro", icon: "chat", name: { en: "Introduction", hi: "परिचय", ml: "പരിചയം" } },
  { id: "pujas", icon: "lotus", name: { en: "Pujas", hi: "पूजाएँ", ml: "പൂജകൾ" } },
  { id: "areas", icon: "pin", name: { en: "Areas", hi: "क्षेत्र", ml: "പ്രദേശങ്ങൾ" } },
  { id: "times", icon: "calendar", name: { en: "Free time", hi: "समय", ml: "സമയം" } },
  { id: "identity", icon: "shield", name: { en: "Identity", hi: "पहचान", ml: "തിരിച്ചറിയൽ" } },
  { id: "address", icon: "home", name: { en: "Home address", hi: "घर का पता", ml: "വീട്ടുവിലാസം" } },
  { id: "payout", icon: "rupee", name: { en: "Bank or UPI", hi: "बैंक या UPI", ml: "ബാങ്ക് / UPI" } },
];

export const stepIndex = (id: string) => SIGNUP_FLOW.findIndex((s) => s.id === id);
export const flowStep = (id: string) => SIGNUP_FLOW.find((s) => s.id === id || s.screen === id);
