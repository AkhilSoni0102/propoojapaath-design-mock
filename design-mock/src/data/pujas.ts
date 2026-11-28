// The 26 pujas, transcribed from content/catalogue-seed/pujas.yaml (version 3, draft for expert review).
// Prices are the seed's placeholder hint range. `shloka` is the FIRST option of the puja's only
// requirement group (the pandit may pass any one of `shlokaOptions`); its display name is in SHLOKAS.
// Malayalam names are mock drafts (not in the seed).
import { SHLOKAS, type Shloka } from "./shlokas";

export type PujaCategory = "puja" | "path" | "shanti" | "homa" | "sanskar" | "pitru";

export interface Puja {
  slug: string;
  name: { en: string; hi: string; ml: string };
  category: PujaCategory;
  durationMin: number;
  priceMin: number;
  priceMax: number;
  iconHint: string;
  shloka: string;
  shlokaOptions: string[];
}

const p = (slug: string, en: string, hi: string, ml: string, category: PujaCategory, durationMin: number,
  priceMin: number, priceMax: number, iconHint: string, shlokaOptions: string[]): Puja =>
  ({ slug, name: { en, hi, ml }, category, durationMin, priceMin, priceMax, iconHint, shloka: shlokaOptions[0], shlokaOptions });

export const PUJAS: Puja[] = [
  p("satyanarayan-katha", "Satyanarayan Katha", "सत्यनारायण कथा", "സത്യനാരായണ പൂജ", "puja", 150, 2100, 5100, "lotus", ["shantakaram", "satyanarayan_dhyayet_satyam"]),
  p("griha-pravesh", "Griha Pravesh", "गृह प्रवेश", "ഗൃഹപ്രവേശം", "puja", 180, 5100, 21000, "house", ["ganesh_dvadasha_nama", "swasti_vachan", "shuklambaradharam", "samudravasane_devi", "bengali_ganesh_dhyana_pranam"]),
  p("ganesh-puja", "Ganesh Puja", "गणेश पूजा", "ഗണപതി പൂജ", "puja", 60, 1100, 3100, "ganesha", ["ganesh_dvadasha_nama", "shuklambaradharam", "bengali_ganesh_dhyana_pranam"]),
  p("lakshmi-puja", "Lakshmi Puja (Diwali)", "लक्ष्मी पूजा", "ലക്ഷ്മി പൂജ", "puja", 90, 2100, 5100, "lamp", ["mahalakshmi_ashtakam", "lakshmi_pranam_vishvarupasya", "varalakshmi_padmasane"]),
  p("rudrabhishek", "Rudrabhishek", "रुद्राभिषेक", "രുദ്രാഭിഷേകം", "puja", 120, 3100, 11000, "trident", ["mahamrityunjaya", "shiva_panchakshara_stotram"]),
  p("mahamrityunjaya-jaap", "Mahamrityunjaya Jaap", "महामृत्युञ्जय जाप", "മഹാമൃത്യുഞ്ജയ ജപം", "path", 180, 5100, 51000, "trident", ["mahamrityunjaya", "shiva_panchakshara_stotram"]),
  p("navagraha-shanti", "Navagraha Shanti", "नवग्रह शान्ति", "നവഗ്രഹ ശാന്തി", "shanti", 180, 5100, 21000, "planets", ["navagraha_brahma_murari", "navagraha_stotra_japakusuma"]),
  p("havan", "Havan (General)", "हवन", "ഹവനം", "homa", 90, 2100, 7100, "fire", ["gayatri"]),
  p("vivah", "Vivah (Hindu Wedding)", "विवाह संस्कार", "വിവാഹം", "sanskar", 300, 11000, 51000, "rings", ["ganesh_dvadasha_nama", "swasti_vachan", "shuklambaradharam", "mangalyam_tantunanena", "mangalam_bhagavan_vishnu", "bengali_ganesh_dhyana_pranam"]),
  p("namkaran", "Namkaran (Naming Ceremony)", "नामकरण संस्कार", "നാമകരണം", "sanskar", 90, 2100, 5100, "baby", ["swasti_vachan", "ganesh_dvadasha_nama", "shuklambaradharam", "bengali_ganesh_dhyana_pranam"]),
  p("mundan", "Mundan (First Haircut)", "मुण्डन संस्कार", "ചൗളം", "sanskar", 90, 2100, 5100, "scissors", ["swasti_vachan", "ganesh_dvadasha_nama", "shuklambaradharam", "bengali_ganesh_dhyana_pranam"]),
  p("annaprashan", "Annaprashan (First Rice)", "अन्नप्राशन संस्कार", "ചോറൂണ്", "sanskar", 60, 1100, 5100, "bowl", ["swasti_vachan", "ganesh_dvadasha_nama", "shuklambaradharam", "bengali_ganesh_dhyana_pranam"]),
  p("upanayana", "Upanayana (Janeu / Thread Ceremony)", "उपनयन संस्कार", "ഉപനയനം", "sanskar", 240, 11000, 31000, "thread", ["gayatri", "yajnopavitam_paramam"]),
  p("vastu-shanti", "Vastu Shanti", "वास्तु शान्ति", "വാസ്തു ശാന്തി", "shanti", 180, 5100, 21000, "compass", ["swasti_vachan", "navagraha_brahma_murari", "navagraha_stotra_japakusuma", "samudravasane_devi"]),
  p("durga-puja", "Durga / Navratri Puja", "दुर्गा पूजा / नवरात्रि", "ദുർഗ്ഗാ പൂജ / നവരാത്രി", "puja", 120, 2100, 11000, "goddess", ["sarvamangala", "jayanti_mangala_kali", "ya_devi_sarvabhuteshu"]),
  p("saraswati-puja", "Saraswati Puja", "सरस्वती पूजा", "സരസ്വതി പൂജ", "puja", 60, 1100, 3100, "veena", ["ya_kundendu", "saraswati_mahabhage", "saraswati_namastubhyam"]),
  p("shraddh-pitru-tarpan", "Shraddh / Pitru Tarpan", "श्राद्ध / पितृ तर्पण", "ശ്രാദ്ധം / പിതൃതർപ്പണം", "pitru", 120, 2100, 7100, "water", ["pitru_devatabhyah", "abrahmastamba_tarpana"]),
  p("antim-sanskar", "Antim Sanskar (Last Rites)", "अन्त्येष्टि / अन्तिम संस्कार", "അന്ത്യകർമ്മം", "sanskar", 180, 5100, 21000, "flame", ["pitru_devatabhyah", "kritva_tu_dushkritam"]),
  p("bhoomi-pujan", "Bhoomi Pujan", "भूमि पूजन", "ഭൂമി പൂജ", "puja", 120, 3100, 11000, "earth", ["swasti_vachan", "ganesh_dvadasha_nama", "shuklambaradharam", "samudravasane_devi", "bengali_ganesh_dhyana_pranam"]),
  p("vahan-puja", "Vahan Puja (Vehicle Puja)", "वाहन पूजा", "വാഹന പൂജ", "puja", 30, 501, 1100, "car", ["ganesh_dvadasha_nama", "shuklambaradharam", "bengali_ganesh_dhyana_pranam"]),
  p("sundarkand-path", "Sundarkand Path (Ramcharitmanas)", "सुन्दरकाण्ड पाठ", "സുന്ദരകാണ്ഡ പാരായണം", "path", 150, 2100, 5100, "mace", ["sundarkand_mangalacharan"]),
  p("vyapar-udghatan", "Shop / Office Opening Puja", "व्यापार / कार्यालय उद्घाटन पूजा", "കട / ഓഫീസ് ഉദ്ഘാടന പൂജ", "puja", 120, 3100, 11000, "shop", ["ganesh_dvadasha_nama", "mahalakshmi_ashtakam", "shuklambaradharam", "lakshmi_pranam_vishvarupasya", "bengali_ganesh_dhyana_pranam"]),
  p("varalakshmi-vratam", "Varalakshmi Vratam", "वरलक्ष्मी व्रतम्", "വരലക്ഷ്മി വ്രതം", "puja", 120, 2100, 5100, "lamp", ["mahalakshmi_ashtakam", "varalakshmi_padmasane"]),
  p("ganapati-homa", "Ganapati Homa", "गणपति होम", "ഗണപതി ഹോമം", "homa", 120, 3100, 11000, "fire", ["ganesh_dvadasha_nama", "shuklambaradharam", "bengali_ganesh_dhyana_pranam"]),
  p("kali-puja", "Kali Puja", "काली पूजा", "കാളി പൂജ", "puja", 120, 2100, 7100, "goddess", ["sarvamangala", "jayanti_mangala_kali", "kali_pranam", "ya_devi_sarvabhuteshu"]),
  p("kaal-sarp-dosh-shanti", "Kaal Sarp Dosh Shanti", "कालसर्प दोष शान्ति", "കാലസർപ്പ ദോഷ ശാന്തി", "shanti", 180, 3100, 21000, "snake", ["navagraha_brahma_murari", "mahamrityunjaya", "shiva_panchakshara_stotram", "navagraha_stotra_japakusuma"]),
];

export const PUJA_CATEGORIES: { id: PujaCategory; name: { en: string; hi: string; ml: string } }[] = [
  { id: "puja", name: { en: "Pujas", hi: "पूजा", ml: "പൂജകൾ" } },
  { id: "sanskar", name: { en: "Sanskars", hi: "संस्कार", ml: "സംസ്കാരങ്ങൾ" } },
  { id: "shanti", name: { en: "Shanti", hi: "शान्ति", ml: "ശാന്തി" } },
  { id: "homa", name: { en: "Havan and homa", hi: "हवन और होम", ml: "ഹോമം" } },
  { id: "path", name: { en: "Path and jaap", hi: "पाठ और जाप", ml: "പാരായണം, ജപം" } },
  { id: "pitru", name: { en: "For ancestors", hi: "पितृ कर्म", ml: "പിതൃകർമ്മം" } },
];

export const pujaBySlug = (slug: string): Puja | undefined => PUJAS.find((x) => x.slug === slug);
export const shlokaOf = (puja: Puja): Shloka => SHLOKAS[puja.shloka];
/** Pujas that share a shloka unlock together (plan: verification is tracked per shloka). */
export const pujasSharingShloka = (shloka: string): Puja[] => PUJAS.filter((x) => x.shlokaOptions.includes(shloka));
export const formatRupees = (n: number) => "₹" + n.toLocaleString("en-IN");
