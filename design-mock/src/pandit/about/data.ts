// Choice lists for the "about you" steps (sample data for the mock; names only, en + hi).
// Common answers come first and show as tiles; the rest are reached by search.
import type { IconName } from "../../kit";

export type L = { en: string; hi: string; ml?: string };

/** Years of practice: big number choices instead of a text box. */
export const YEARS: { id: string; n: string }[] = [
  { id: "0-2", n: "0–2" }, { id: "3-5", n: "3–5" }, { id: "6-10", n: "6–10" },
  { id: "11-20", n: "11–20" }, { id: "21-30", n: "21–30" }, { id: "30+", n: "30+" },
];

/** Spoken languages: the name in its own script, plus the name in the screen's language. */
export const SPOKEN: { code: string; own: string; name: L }[] = [
  { code: "hi", own: "हिन्दी", name: { en: "Hindi", hi: "हिन्दी", ml: "ഹിന്ദി" } },
  { code: "sa", own: "संस्कृतम्", name: { en: "Sanskrit", hi: "संस्कृत", ml: "സംസ്കൃതം" } },
  { code: "en", own: "English", name: { en: "English", hi: "अंग्रेज़ी", ml: "ഇംഗ്ലീഷ്" } },
  { code: "bho", own: "भोजपुरी", name: { en: "Bhojpuri", hi: "भोजपुरी", ml: "ഭോജ്പുരി" } },
  { code: "mr", own: "मराठी", name: { en: "Marathi", hi: "मराठी", ml: "മറാഠി" } },
  { code: "mai", own: "मैथिली", name: { en: "Maithili", hi: "मैथिली", ml: "മൈഥിലി" } },
  { code: "gu", own: "ગુજરાતી", name: { en: "Gujarati", hi: "गुजराती", ml: "ഗുജറാത്തി" } },
  { code: "bn", own: "বাংলা", name: { en: "Bengali", hi: "बांग्ला", ml: "ബംഗാളി" } },
  { code: "or", own: "ଓଡ଼ିଆ", name: { en: "Odia", hi: "ओड़िया", ml: "ഒഡിയ" } },
  { code: "pa", own: "ਪੰਜਾਬੀ", name: { en: "Punjabi", hi: "पंजाबी", ml: "പഞ്ചാബി" } },
  { code: "as", own: "অসমীয়া", name: { en: "Assamese", hi: "असमिया", ml: "അസമീസ്" } },
  { code: "ta", own: "தமிழ்", name: { en: "Tamil", hi: "तमिल", ml: "തമിഴ്" } },
  { code: "te", own: "తెలుగు", name: { en: "Telugu", hi: "तेलुगु", ml: "തെലുങ്ക്" } },
  { code: "kn", own: "ಕನ್ನಡ", name: { en: "Kannada", hi: "कन्नड़", ml: "കന്നഡ" } },
  { code: "ml", own: "മലയാളം", name: { en: "Malayalam", hi: "मलयालम", ml: "മലയാളം" } },
];
export const COMMON_SPOKEN = ["hi", "sa", "en", "bho", "mr"];

export type DharmaId = "sanatan" | "jain" | "buddhist" | "sikh";
export const DHARMAS: { id: DharmaId; name: L }[] = [
  { id: "sanatan", name: { en: "Sanatan", hi: "सनातन", ml: "സനാതനം" } },
  { id: "jain", name: { en: "Jain", hi: "जैन", ml: "ജൈനം" } },
  { id: "buddhist", name: { en: "Buddhist", hi: "बौद्ध", ml: "ബൗദ്ധം" } },
  { id: "sikh", name: { en: "Sikh", hi: "सिख", ml: "സിഖ്" } },
];

/** Sampradaya per dharma. `pic` picks a drawing (tilak marks for the Sanatan four). */
export const SAMPRADAYAS: Record<DharmaId, { id: string; name: L; pic: string }[]> = {
  sanatan: [
    { id: "shaiva", name: { en: "Shaiva", hi: "शैव", ml: "ശൈവം" }, pic: "shaiva" },
    { id: "vaishnava", name: { en: "Vaishnava", hi: "वैष्णव", ml: "വൈഷ്ണവം" }, pic: "vaishnava" },
    { id: "shakta", name: { en: "Shakta", hi: "शाक्त", ml: "ശാക്തം" }, pic: "shakta" },
    { id: "smarta", name: { en: "Smarta", hi: "स्मार्त", ml: "സ്മാർത്തം" }, pic: "smarta" },
  ],
  jain: [
    { id: "digambar", name: { en: "Digambar", hi: "दिगंबर", ml: "ദിഗംബര" }, pic: "jain" },
    { id: "shvetambar", name: { en: "Shvetambar", hi: "श्वेतांबर", ml: "ശ്വേതാംബര" }, pic: "jain" },
  ],
  buddhist: [
    { id: "theravada", name: { en: "Theravada", hi: "थेरवाद", ml: "ഥേരവാദം" }, pic: "buddhist" },
    { id: "mahayana", name: { en: "Mahayana", hi: "महायान", ml: "മഹായാനം" }, pic: "buddhist" },
    { id: "vajrayana", name: { en: "Vajrayana", hi: "वज्रयान", ml: "വജ്രയാനം" }, pic: "buddhist" },
  ],
  sikh: [
    { id: "udasi", name: { en: "Udasi", hi: "उदासी", ml: "ഉദാസി" }, pic: "sikh" },
    { id: "nirmala", name: { en: "Nirmala", hi: "निर्मला", ml: "നിർമ്മല" }, pic: "sikh" },
  ],
};

export interface Option { id: string; name: L; mark?: string; icon?: IconName }

/** Veda shakha. `mark` is the Veda's first letter, shown in a gold circle. */
export const SHAKHAS: Option[] = [
  { id: "madhyandina", name: { en: "Shukla Yajurveda · Madhyandina", hi: "शुक्ल यजुर्वेद · माध्यंदिन" }, mark: "य" },
  { id: "taittiriya", name: { en: "Krishna Yajurveda · Taittiriya", hi: "कृष्ण यजुर्वेद · तैत्तिरीय" }, mark: "य" },
  { id: "shakala", name: { en: "Rigveda · Shakala", hi: "ऋग्वेद · शाकल" }, mark: "ऋ" },
  { id: "kauthuma", name: { en: "Samaveda · Kauthuma", hi: "सामवेद · कौथुम" }, mark: "सा" },
  { id: "shaunaka", name: { en: "Atharvaveda · Shaunaka", hi: "अथर्ववेद · शौनक" }, mark: "अ" },
  { id: "kanva", name: { en: "Shukla Yajurveda · Kanva", hi: "शुक्ल यजुर्वेद · काण्व" }, mark: "य" },
  { id: "maitrayani", name: { en: "Krishna Yajurveda · Maitrayani", hi: "कृष्ण यजुर्वेद · मैत्रायणी" }, mark: "य" },
  { id: "ranayaniya", name: { en: "Samaveda · Ranayaniya", hi: "सामवेद · राणायनीय" }, mark: "सा" },
  { id: "jaiminiya", name: { en: "Samaveda · Jaiminiya", hi: "सामवेद · जैमिनीय" }, mark: "सा" },
  { id: "paippalada", name: { en: "Atharvaveda · Paippalada", hi: "अथर्ववेद · पैप्पलाद" }, mark: "अ" },
];
export const COMMON_SHAKHAS = 4;

/** Gotra. `mark` is the rishi's first letter. */
export const GOTRAS: Option[] = [
  { id: "bharadwaj", name: { en: "Bharadwaj", hi: "भारद्वाज", ml: "ഭരദ്വാജ്" }, mark: "भा" },
  { id: "kashyap", name: { en: "Kashyap", hi: "कश्यप", ml: "കശ്യപ്" }, mark: "क" },
  { id: "vashishtha", name: { en: "Vashishtha", hi: "वशिष्ठ", ml: "വസിഷ്ഠ" }, mark: "व" },
  { id: "shandilya", name: { en: "Shandilya", hi: "शांडिल्य", ml: "ശാണ്ഡില്യ" }, mark: "शां" },
  { id: "gautam", name: { en: "Gautam", hi: "गौतम", ml: "ഗൗതം" }, mark: "गौ" },
  { id: "garg", name: { en: "Garg", hi: "गर्ग", ml: "ഗർഗ്" }, mark: "ग" },
  { id: "vishwamitra", name: { en: "Vishwamitra", hi: "विश्वामित्र", ml: "വിശ്വാമിത്ര" }, mark: "वि" },
  { id: "atri", name: { en: "Atri", hi: "अत्रि", ml: "അത്രി" }, mark: "अ" },
  { id: "jamadagni", name: { en: "Jamadagni", hi: "जमदग्नि" }, mark: "ज" },
  { id: "agastya", name: { en: "Agastya", hi: "अगस्त्य" }, mark: "अ" },
  { id: "kaushik", name: { en: "Kaushik", hi: "कौशिक" }, mark: "कौ" },
  { id: "vatsa", name: { en: "Vatsa", hi: "वत्स" }, mark: "व" },
  { id: "parashar", name: { en: "Parashar", hi: "पराशर" }, mark: "प" },
  { id: "bhargav", name: { en: "Bhargav", hi: "भार्गव" }, mark: "भा" },
  { id: "kaundinya", name: { en: "Kaundinya", hi: "कौण्डिन्य" }, mark: "कौ" },
  { id: "upamanyu", name: { en: "Upamanyu", hi: "उपमन्यु" }, mark: "उ" },
  { id: "mudgal", name: { en: "Mudgal", hi: "मुद्गल" }, mark: "मु" },
  { id: "angiras", name: { en: "Angiras", hi: "आंगिरस" }, mark: "आं" },
];
export const COMMON_GOTRAS = 6;

/** Guru or gurukul: family first, then well-known places of learning (sample). */
export const GURUS: Option[] = [
  { id: "family", name: { en: "My family", hi: "मेरा परिवार" }, icon: "home" },
  { id: "ssvv", name: { en: "Sampurnanand Sanskrit Vishwavidyalaya", hi: "सम्पूर्णानन्द संस्कृत विश्वविद्यालय" }, icon: "book" },
  { id: "bhu", name: { en: "Banaras Hindu University", hi: "काशी हिन्दू विश्वविद्यालय" }, icon: "book" },
  { id: "kangri", name: { en: "Gurukul Kangri, Haridwar", hi: "गुरुकुल कांगड़ी, हरिद्वार" }, icon: "users" },
  { id: "sandipani", name: { en: "Sandipani Vedavidya Pratishthan, Ujjain", hi: "सांदीपनि वेदविद्या प्रतिष्ठान, उज्जैन" }, icon: "flame" },
  { id: "lbs", name: { en: "Shri Lal Bahadur Shastri Sanskrit University, Delhi", hi: "श्री लाल बहादुर शास्त्री संस्कृत विश्वविद्यालय, दिल्ली" }, icon: "book" },
  { id: "ramtek", name: { en: "Kavikulaguru Kalidas Sanskrit University, Ramtek", hi: "कविकुलगुरु कालिदास संस्कृत विश्वविद्यालय, रामटेक" }, icon: "book" },
  { id: "sringeri", name: { en: "Sringeri Sharada Peetham Pathshala", hi: "शृंगेरी शारदा पीठम् पाठशाला" }, icon: "flame" },
];
export const COMMON_GURUS = 4;

/** Highest learning: tiles with an icon over a short word. */
export const EDUCATION: Option[] = [
  { id: "family", name: { en: "From family", hi: "परिवार से" }, icon: "home" },
  { id: "pathshala", name: { en: "Veda pathshala", hi: "वेद पाठशाला" }, icon: "flame" },
  { id: "gurukul", name: { en: "Gurukul", hi: "गुरुकुल" }, icon: "users" },
  { id: "shastri", name: { en: "Shastri", hi: "शास्त्री" }, icon: "book" },
  { id: "acharya", name: { en: "Acharya", hi: "आचार्य" }, icon: "star" },
  { id: "degree", name: { en: "Other degree", hi: "अन्य डिग्री" }, icon: "doc" },
];
