// The twelve launch languages (plan: en, hi, mr, gu, bn, ta, te, kn, ml, or, pa, as).
// `name` is written in the language's own script. Only en, hi and ml have mock wording;
// the others fall back to English in the mock (the real app has all twelve).
export type LangCode = "en" | "hi" | "mr" | "gu" | "bn" | "ta" | "te" | "kn" | "ml" | "or" | "pa" | "as";

export interface Language {
  code: LangCode;
  name: string;        // in its own script
  english: string;     // English name, for staff screens
  script: string;
  hasMockWords: boolean;
}

export const LANGUAGES: Language[] = [
  { code: "hi", name: "हिन्दी", english: "Hindi", script: "Devanagari", hasMockWords: true },
  { code: "en", name: "English", english: "English", script: "Latin", hasMockWords: true },
  { code: "mr", name: "मराठी", english: "Marathi", script: "Devanagari", hasMockWords: false },
  { code: "gu", name: "ગુજરાતી", english: "Gujarati", script: "Gujarati", hasMockWords: false },
  { code: "bn", name: "বাংলা", english: "Bengali", script: "Bengali", hasMockWords: false },
  { code: "ta", name: "தமிழ்", english: "Tamil", script: "Tamil", hasMockWords: false },
  { code: "te", name: "తెలుగు", english: "Telugu", script: "Telugu", hasMockWords: false },
  { code: "kn", name: "ಕನ್ನಡ", english: "Kannada", script: "Kannada", hasMockWords: false },
  { code: "ml", name: "മലയാളം", english: "Malayalam", script: "Malayalam", hasMockWords: true },
  { code: "or", name: "ଓଡ଼ିଆ", english: "Odia", script: "Odia", hasMockWords: false },
  { code: "pa", name: "ਪੰਜਾਬੀ", english: "Punjabi", script: "Gurmukhi", hasMockWords: false },
  { code: "as", name: "অসমীয়া", english: "Assamese", script: "Bengali", hasMockWords: false },
];

/** The three languages the mock bar switches between (wording reviewed for the mock). */
export const MOCK_LANGS: { code: LangCode; short: string; label: string }[] = [
  { code: "en", short: "EN", label: "English" },
  { code: "hi", short: "हि", label: "हिन्दी" },
  { code: "ml", short: "മ", label: "മലയാളം" },
];

export const languageName = (code: string) => LANGUAGES.find((l) => l.code === code)?.name ?? code;
