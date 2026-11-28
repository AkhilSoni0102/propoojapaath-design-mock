// Place names of the sample data in the page's language (names only). `placeName("Lanka, Varanasi")`
// translates each comma-separated part it knows and keeps the rest as written.
import { pick } from "../i18n";

type Name = { en: string; hi: string; ml: string };

export const PLACES: Record<string, Name> = {
  Varanasi: { en: "Varanasi", hi: "वाराणसी", ml: "വാരാണസി" },
  Lanka: { en: "Lanka", hi: "लंका", ml: "ലങ്ക" },
  Godowlia: { en: "Godowlia", hi: "गोदौलिया", ml: "ഗോദൗലിയ" },
  Ramnagar: { en: "Ramnagar", hi: "रामनगर", ml: "രാംനഗർ" },
  Sarnath: { en: "Sarnath", hi: "सारनाथ", ml: "സാരനാഥ്" },
  "Uttar Pradesh": { en: "Uttar Pradesh", hi: "उत्तर प्रदेश", ml: "ഉത്തർപ്രദേശ്" },
};

/** Tradition words of the sample pandit that the step lists do not carry in Malayalam. */
export const TRADITION_WORDS: Record<string, Name> = {
  Smarta: { en: "Smarta", hi: "स्मार्त", ml: "സ്മാർത്ത" },
  Bharadwaj: { en: "Bharadwaj", hi: "भारद्वाज", ml: "ഭരദ്വാജ്" },
};

export function placeName(text: string): string {
  return text.split(/,\s*/).map((part) => (PLACES[part] ? pick(PLACES[part]) : part)).join(", ");
}
export function traditionWord(text: string): string {
  return TRADITION_WORDS[text] ? pick(TRADITION_WORDS[text]) : text;
}
