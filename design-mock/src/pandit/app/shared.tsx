// Small helpers shared by the app package's screens (local to the package).
import { useState, type ReactNode } from "react";
import { Icon, GlobeButton, GlowLogo, Sheet, LanguageList, type IconName } from "../../kit";
import { PUJAS } from "../../data/pujas";
import { SIGNUP_FLOW, SECTIONS, flowStep } from "../../data/flow";
import { LANGUAGES } from "../../data/languages";
import type { PujaState } from "../../data/status";
import { pick, useT } from "../../i18n";
import { setState, setScratch, useMock, type MockState } from "../../mock/store";
import { stepNumber, currentStep } from "../shared/flow";
import { go } from "../../mock/router";
import { PujaArt, StageArt, DocArt, PayArt, HintArt, CategoryArt, TimeArt } from "../../art";
import { AboutPic } from "../about/pictures";
import { AreaArt, WeekArt, HomeLockArt, FestivalArt } from "../offer/parts";

export const pujaBySlug = (slug: string) => PUJAS.find((p) => p.slug === slug);
export const pujaName = (slug: string) => pick(pujaBySlug(slug)?.name);

/** Ramesh's sample dakshina per puja (inside the catalogue's suggested range). */
const PRICE: Record<string, number> = {
  "satyanarayan-katha": 3100, "griha-pravesh": 11000, "ganesh-puja": 2100, "lakshmi-puja": 3100, "rudrabhishek": 5100,
};
export const priceOf = (slug: string) => PRICE[slug] ?? pujaBySlug(slug)?.priceMin ?? 0;
export const rupees = (n: number) => "₹" + n.toLocaleString("en-IN");

/** The next puja to verify: the first ready one, else the first locked one. */
export function nextPuja(chosen: string[], states: Record<string, PujaState>): string | null {
  return chosen.find((p) => states[p] === "ready") ?? chosen.find((p) => (states[p] ?? "locked") === "locked") ?? null;
}

/** The guided chain has reached the recitation step (or sign-up is behind him): only then may a
 *  puja be recorded from Home or My pujas. */
export function reachedRecite(s: MockState): boolean {
  return s.application !== "draft" || s.flowIndex >= stepNumber("recite") - 1;
}

/** The ring a puja shows to the pandit: only the four decided states. Before the chain reaches the
 *  recitation every puja not verified is locked; while suspended or not approved, pujas not yet
 *  verified are locked; while his profile is being checked the ones not yet recited stay ready. */
export function shownPujaState(s: MockState, slug: string): PujaState {
  const raw = s.pujaStates[slug] ?? "locked";
  if (raw === "verified") return raw;
  if (s.standing === "suspended" || s.application === "rejected" || !reachedRecite(s)) return "locked";
  return raw;
}

/** While signing up before the recitation: Home's next step (the one action both Home and My pujas offer). */
export function draftNext(s: MockState): { screen: string; title: string; isNew: boolean } | null {
  if (s.application !== "draft") return null;
  const step = currentStep(s.flowIndex);
  if (!step) return null;
  return { screen: step.screen, title: pick(DO[step.screen] ?? step.title), isNew: s.flowIndex === 0 };
}

/** The next-step card's title is the action itself (a verb), never a section name. */
export const DO: Record<string, { en: string; hi: string; ml: string }> = {
  "name-photo": { en: "Add your name and photo", hi: "नाम और फ़ोटो जोड़ें", ml: "പേരും ഫോട്ടോയും ചേർക്കൂ" },
  experience: { en: "Add experience and languages", hi: "अनुभव और भाषाएँ जोड़ें", ml: "അനുഭവവും ഭാഷകളും ചേർക്കൂ" },
  tradition: { en: "Choose your tradition", hi: "अपनी परंपरा चुनें", ml: "പാരമ്പര്യം തിരഞ്ഞെടുക്കൂ" },
  education: { en: "Add your education", hi: "अपनी शिक्षा जोड़ें", ml: "വിദ്യാഭ്യാസം ചേർക്കൂ" },
  intro: { en: "Say a few words about you", hi: "अपने बारे में कुछ बोलें", ml: "നിങ്ങളെക്കുറിച്ച് അൽപം പറയൂ" },
  "choose-pujas": { en: "Choose your pujas", hi: "अपनी पूजाएँ चुनें", ml: "പൂജകൾ തിരഞ്ഞെടുക്കൂ" },
  "puja-details": { en: "Set price and time for each puja", hi: "हर पूजा की दक्षिणा और समय लिखें", ml: "ഓരോ പൂജയ്ക്കും ദക്ഷിണയും സമയവും നൽകൂ" },
  "service-areas": { en: "Choose your areas", hi: "अपने क्षेत्र चुनें", ml: "പ്രദേശങ്ങൾ തിരഞ്ഞെടുക്കൂ" },
  weekly: { en: "Mark when you are free", hi: "बताएँ आप कब खाली हैं", ml: "ഒഴിവുള്ള സമയം അടയാളപ്പെടുത്തൂ" },
  "days-off": { en: "Mark your days off", hi: "छुट्टी के दिन चुनें", ml: "അവധി ദിവസങ്ങൾ അടയാളപ്പെടുത്തൂ" },
  festivals: { en: "Choose your festival days", hi: "त्योहार के दिन चुनें", ml: "ഉത്സവ ദിവസങ്ങൾ തിരഞ്ഞെടുക്കൂ" },
  identity: { en: "Prove who you are", hi: "अपनी पहचान दें", ml: "തിരിച്ചറിയൽ നൽകൂ" },
  "home-address": { en: "Add your home address", hi: "अपने घर का पता जोड़ें", ml: "വീട്ടുവിലാസം ചേർക്കൂ" },
  payout: { en: "Add bank or UPI", hi: "बैंक या UPI जोड़ें", ml: "ബാങ്ക് അല്ലെങ്കിൽ UPI ചേർക്കൂ" },
  "device-check": { en: "Check microphone and camera", hi: "माइक और कैमरा जाँचें", ml: "മൈക്കും ക്യാമറയും പരിശോധിക്കൂ" },
};

/** Open the recitation for one puja (the verify package reads scratch.recitePuja). */
export function openRecite(slug: string) {
  setScratch("recitePuja", slug);
  go("recite");
}

/** The Profile section a marked flow step belongs to. */
export function sectionOf(stepOrScreen: string) {
  const step = flowStep(stepOrScreen);
  const id = step?.section ?? stepOrScreen;
  return SECTIONS.find((x) => x.id === id);
}
/** The first flow step that edits a section. */
export const firstStepOf = (section: string) => SIGNUP_FLOW.find((x) => x.section === section);

/** Section ticks from the store's facts. */
export function useSectionStates(allDone = false) {
  const s = useMock();
  const marked = new Set(s.fixSections.map((x) => sectionOf(x)?.id).filter(Boolean) as string[]);
  return SECTIONS.map((sec) => {
    const steps = SIGNUP_FLOW.filter((x) => x.section === sec.id);
    const last = Math.max(...steps.map((x) => SIGNUP_FLOW.indexOf(x)));
    let done = allDone || s.flowIndex > last;
    if (sec.id === "identity") done = allDone || s.identity === "verified" || (s.identity !== "failed" && s.flowIndex > last);
    return { ...sec, label: pick(sec.name), done: done && !marked.has(sec.id), attention: marked.has(sec.id) };
  });
}

/** A gold-ringed picture holder (the mock's soft-gold circle with a glow). */
/** Without `size` the CSS sets the size (the Home card grows it on wide screens). */
export function ArtRing({ children, size, glow = true }: { children: ReactNode; size?: number; glow?: boolean }) {
  return <span className={`app-artring${glow ? " is-glow" : ""}`} style={size ? { width: size, height: size } : undefined}>{children}</span>;
}

/** Top row for bare screens: the glowing logo and name, and the language globe. */
export function BareTop() {
  const t = useT();
  const s = useMock();
  return (
    <header className="app-bare__top">
      <span className="app-bare__brand"><GlowLogo size={34} /><span>{t("kit.brand")}</span></span>
      <GlobeButton value={s.lang} onChange={(c) => setState({ lang: c })} />
    </header>
  );
}

/** A settings row that opens the twelve-language list in a sheet (the whole row is the target). */
export function LanguageRow() {
  const t = useT();
  const s = useMock();
  const [open, setOpen] = useState(false);
  const name = LANGUAGES.find((l) => l.code === s.lang)?.name ?? s.lang;
  return (
    <>
      <button type="button" className="k-row" onClick={() => setOpen(true)}>
        <span className="k-iconcircle"><Icon name="globe" /></span>
        <span className="k-row__text"><strong>{t("kit.language")}</strong><small lang={s.lang}>{name}</small></span>
        <span className="k-row__chev" aria-hidden="true"><Icon name="chevron" size={20} /></span>
      </button>
      <Sheet open={open} onClose={() => setOpen(false)} title={t("kit.chooseLanguage")}>
        <LanguageList value={s.lang} onChange={(c) => { setState({ lang: c }); setOpen(false); }} />
      </Sheet>
    </>
  );
}

/** A row that is a link to another screen (the kit Row, with a fixed chevron). */
export function LinkRow({ icon, title, note, to, onClick }: { icon: IconName; title: string; note?: string; to?: string; onClick?: () => void }) {
  return (
    <button type="button" className="k-row" onClick={onClick ?? (() => to && go(to))}>
      <span className="k-iconcircle"><Icon name={icon} /></span>
      <span className="k-row__text"><strong>{title}</strong>{note && <small>{note}</small>}</span>
      <span className="k-row__chev" aria-hidden="true"><Icon name="chevron" size={20} /></span>
    </button>
  );
}

/**
 * The picture for one sign-up step (Home's next-step card), so a pandit who does not read the title
 * still sees what comes next: the same drawing family as that step's own screen.
 */
export function StepPic({ step, size = 88, puja }: { step: string; size?: number; puja?: string }) {
  switch (step) {
    case "name-photo": return <AboutPic kind="man" size={size} />;
    case "experience": return <CategoryArt category="puja" size={size} />;
    case "tradition": return <AboutPic kind="sanatan" size={size} />;
    case "education": return <DocArt kind="certificate" size={size} />;
    case "intro": return <DocArt kind="selfie" size={size} />;
    case "choose-pujas": return <PujaArt slug="satyanarayan-katha" size={size} />;
    case "puja-details": return <PujaArt slug={puja ?? "satyanarayan-katha"} size={size} />;
    case "service-areas": return <AreaArt size={size} />;
    case "weekly": return <WeekArt size={size} />;
    case "days-off": return <TimeArt kind="moon" size={size} />;
    case "festivals": return <FestivalArt icon="lamp" size={size} />;
    case "identity": return <DocArt kind="digilocker" size={size} />;
    case "home-address": return <HomeLockArt size={size} />;
    case "payout": return <PayArt kind="bank" size={size} />;
    case "device-check": return <HintArt kind="mic" size={size} />;
    default: return <StageArt stage="review" size={size} />;
  }
}
