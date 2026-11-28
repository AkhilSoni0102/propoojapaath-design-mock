// Sample pandits. Ramesh Shastri is the pandit the pandit site is about; the others fill the portal.
// All names, numbers and places are invented sample data.
import type { Application, Identity, Standing, PujaState } from "./status";

export interface ServiceArea { pin: string; place: string; km: number; }

export interface Pandit {
  id: string;
  name: { en: string; hi: string; ml: string };
  firstName: { en: string; hi: string; ml: string };
  city: string;
  state: string;
  phone: string;          // shown masked to staff without the permission
  phoneMasked: string;
  years: number;
  languages: string[];    // language codes spoken
  dharma: "sanatan" | "jain" | "buddhist" | "sikh";
  sampradaya: string;
  shakha: string;
  gotra: string;
  guru: string;
  education: string;
  intro: { en: string; hi: string; ml: string };
  areas: ServiceArea[];
  pujas: Record<string, PujaState>;
  application: Application;
  standing: Standing;
  identity: Identity;
  /** The one "what is needed next" badge on the portal list (decisions: Pandit list). */
  next: { label: string; tone: "neutral" | "waiting" | "good" | "attention" };
  joined: string;
  submitted?: string;
  slug: string;
  /** His identity facts as staff see them (portal Identity tab, identity checks). Sample data. */
  kyc?: Kyc;
}

/** One pandit's identity record. `when` strings read "21 Nov 2026, 16:40". */
export interface Kyc {
  /** How he proved who he is; absent while he has not started. */
  path?: "digilocker" | "documents";
  legalName: string;
  dob?: string;
  gender?: string;
  address?: string;
  /** Face match between the ID photo and his selfie (needs 80). */
  match?: number;
  /** When the check finished (verified, or not matched). */
  checkedOn?: string;
  /** When he sent it (DigiLocker or the card photos). */
  sentOn?: string;
  card?: string;
}

export const RAMESH: Pandit = {
  id: "p-1001",
  name: { en: "Pt. Ramesh Shastri", hi: "पं. रमेश शास्त्री", ml: "രമേശ് ശാസ്ത്രി" },
  firstName: { en: "Ramesh", hi: "रमेश जी", ml: "രമേശ്" },
  city: "Varanasi",
  state: "Uttar Pradesh",
  phone: "98765 43210",
  phoneMasked: "98xxx xxx10",
  years: 18,
  languages: ["hi", "en"],
  dharma: "sanatan",
  sampradaya: "Smarta",
  shakha: "Shukla Yajurveda, Madhyandina",
  gotra: "Bharadwaj",
  guru: "Sampurnanand Sanskrit Vishwavidyalaya",
  education: "Acharya (Karmakanda), 2008",
  intro: {
    en: "I have performed pujas in Varanasi homes for 18 years, in the Kashi tradition.",
    hi: "मैं 18 वर्षों से काशी परंपरा में वाराणसी के घरों में पूजा कराता हूँ।",
    ml: "18 വർഷമായി കാശി പാരമ്പര്യത്തിൽ വാരാണസിയിലെ വീടുകളിൽ പൂജ ചെയ്യുന്നു.",
  },
  areas: [
    { pin: "221005", place: "Lanka, Varanasi", km: 10 },
    { pin: "221001", place: "Godowlia, Varanasi", km: 5 },
    { pin: "221104", place: "Ramnagar", km: 15 },
  ],
  pujas: {
    "satyanarayan-katha": "ready",
    "griha-pravesh": "locked",
    "ganesh-puja": "locked",
    "lakshmi-puja": "locked",
    "rudrabhishek": "locked",
  },
  application: "draft",
  standing: "active",
  identity: "not_started",
  next: { label: "Waiting for pandit", tone: "neutral" },
  joined: "18 Nov 2026",
  slug: "ramesh-shastri",
  kyc: { path: "digilocker", legalName: "Ramesh Chandra Shastri", dob: "14 Feb 1978", gender: "Male", address: "B 21/14 Assi Ghat Road, Varanasi 221005", match: 96, sentOn: "21 Nov 2026, 16:32", checkedOn: "21 Nov 2026, 16:40" },
};

const K = (path: Kyc["path"], legalName: string, dob: string | undefined, address: string | undefined, match?: number, sentOn?: string, checkedOn?: string, card?: string): Kyc =>
  ({ path, legalName, dob, gender: "Male", address, match, sentOn, checkedOn, card });

/** Each sample pandit's identity record (dates of birth, addresses and match scores are invented). */
const KYC: Record<string, Kyc> = {
  "p-1002": K("digilocker", "Suresh Kumar Mishra", "12 Mar 1974", "Daraganj, Prayagraj 211006", 61, "24 Nov 2026, 06:00"),
  "p-1003": K("digilocker", "Venkatesh Subramania Iyer", "9 Jun 1986", "Mylapore, Chennai 600004", 94, "3 Nov 2026, 11:10", "3 Nov 2026, 11:20"),
  "p-1004": K("digilocker", "Hariprasad Vinayak Joshi", "30 Aug 1968", "Sadashiv Peth, Pune 411030", 92, "7 Nov 2026, 08:55", "7 Nov 2026, 09:05"),
  "p-1005": K("digilocker", "Debashis Chakraborty", "17 Jan 1980", "Ballygunge, Kolkata 700019", 90, "15 Nov 2026, 15:22", "15 Nov 2026, 15:30"),
  "p-1006": K(undefined, "Mahesh Trivedi", undefined, undefined),
  "p-1007": K("digilocker", "Krishnan Namboodiri", "3 Apr 1979", "Round North, Thrissur 680001", 97, "29 Oct 2026, 10:05", "29 Oct 2026, 10:15"),
  "p-1008": K("documents", "Raghunath Pandey", "1 Jan 1985", "Gandhi Maidan, Patna 800001", 38, "17 Nov 2026, 13:40", "18 Nov 2026, 10:30", "Voter ID ••••2207"),
  "p-1009": K("digilocker", "Gopal Krishna Sharma", "22 Jul 1983", "Johari Bazaar, Jaipur 302001", 95, "21 Oct 2026, 12:30", "21 Oct 2026, 12:40"),
  "p-1010": K("documents", "Sanjay Upadhyay", "2 Jul 1990", "Old City, Bhopal 462001", undefined, "24 Nov 2026, 09:00", undefined, "Voter ID ••••3381"),
  "p-1011": K("digilocker", "Narayan Rao", "11 Nov 1984", "Basavanagudi, Bengaluru 560004", 93, "26 Oct 2026, 13:50", "26 Oct 2026, 14:00"),
  "p-1012": K("digilocker", "Jagdish Prasad Bhatt", "5 Jan 1960", "Kankhal, Haridwar 249408", 74, "24 Nov 2026, 11:00"),
  "p-1013": K("digilocker", "Omkar Kulkarni", "8 Dec 1988", "Panchavati, Nashik 422001", 91, "16 Nov 2026, 17:35", "16 Nov 2026, 17:45"),
  "p-1014": K("digilocker", "Anand Kumar Dubey", "19 Sep 1982", "Aliganj, Lucknow 226024", 95, "17 Nov 2026, 12:00", "17 Nov 2026, 12:10"),
};

type Own = Pick<Pandit, "languages" | "sampradaya" | "shakha" | "gotra" | "guru" | "education"> & { intro: string; areas: ServiceArea[] };
const o = (languages: string[], sampradaya: string, shakha: string, gotra: string, guru: string, education: string, intro: string, areas: [string, string, number][]): Own =>
  ({ languages, sampradaya, shakha, gotra, guru, education, intro, areas: areas.map(([pin, place, km]) => ({ pin, place, km })) });

/** Each sample pandit's own facts (the portal's Overview never shows Ramesh's facts on someone else). */
const OWN: Record<string, Own> = {
  "p-1002": o(["hi"], "Smarta", "Shukla Yajurveda, Kanva", "Kashyap", "Prayag Sanskrit Pathshala", "Shastri, 1998", "I have led Satyanarayan Katha and Rudrabhishek in Prayagraj homes for 25 years.", [["211001", "Civil Lines, Prayagraj", 10], ["211006", "Daraganj, Prayagraj", 5]]),
  "p-1003": o(["ta", "en"], "Smarta", "Krishna Yajurveda, Taittiriya", "Srivatsa", "Ahobila Mutt Patashala", "Vedic studies, 2012", "I perform homas and family samskaras in Chennai, in the Tamil Brahmin tradition.", [["600004", "Mylapore, Chennai", 8], ["600017", "T. Nagar, Chennai", 10]]),
  "p-1004": o(["mr", "hi"], "Smarta", "Rigveda, Shakala", "Vasishtha", "Vaidik Sanshodhan Mandal, Pune", "Vedamurti, 1994", "I perform Ganesh Puja and Satyanarayan in Pune homes.", [["411030", "Sadashiv Peth, Pune", 10]]),
  "p-1005": o(["bn", "hi"], "Shakta", "Samaveda, Kauthuma", "Shandilya", "Bhatpara Sanskrit Tol", "Kavyatirtha, 2004", "I perform Durga, Kali and Lakshmi pujas in Kolkata homes and pandals.", [["700019", "Ballygunge, Kolkata", 8], ["700026", "Kalighat, Kolkata", 5]]),
  "p-1006": o(["gu", "hi"], "Vaishnava", "Shukla Yajurveda, Madhyandina", "Kaushik", "Somnath Sanskrit Pathshala", "Shastri, 2016", "I perform shop openings and Satyanarayan Katha in Ahmedabad.", [["380009", "Navrangpura, Ahmedabad", 10]]),
  "p-1007": o(["ml", "en"], "Smarta", "Rigveda, Kaushitaki", "Bharadwaj", "Brahmaswam Madham, Thrissur", "Vedic studies, 2002", "I perform Ganapati Homa and family samskaras in Thrissur, in the Kerala tradition.", [["680001", "Round North, Thrissur", 10], ["680020", "Poonkunnam, Thrissur", 8]]),
  "p-1008": o(["hi", "bh"], "Smarta", "Shukla Yajurveda, Madhyandina", "Garg", "Patna Sanskrit Vidyalaya", "Madhyama, 2010", "I perform Satyanarayan Katha in Patna homes.", [["800001", "Gandhi Maidan, Patna", 10]]),
  "p-1009": o(["hi", "en"], "Vaishnava", "Shukla Yajurveda, Madhyandina", "Parashar", "Jagadguru Ramanandacharya University", "Shastri, 2014", "I lead Sundarkand Path and havan in Jaipur homes.", [["302001", "Johari Bazaar, Jaipur", 10]]),
  "p-1010": o(["hi"], "Smarta", "Shukla Yajurveda, Madhyandina", "Upamanyu", "Maharishi Sandipani Vedavidya", "Shastri, 2018", "I perform Mundan and Namkaran in Bhopal homes.", [["462001", "Old City, Bhopal", 10]]),
  "p-1011": o(["kn", "en"], "Madhva", "Rigveda, Shakala", "Atreya", "Poornaprajna Vidyapeetha", "Vidwat, 2008", "I perform Griha Pravesh and Vastu Shanti in Bengaluru.", [["560004", "Basavanagudi, Bengaluru", 10], ["560011", "Jayanagar, Bengaluru", 8]]),
  "p-1012": o(["hi"], "Smarta", "Shukla Yajurveda, Madhyandina", "Gautam", "Rishikul Brahmacharya Ashram", "Acharya, 1985", "I perform shraddh and last rites at Haridwar ghats.", [["249401", "Har ki Pauri, Haridwar", 5]]),
  "p-1013": o(["mr", "hi"], "Smarta", "Rigveda, Shakala", "Jamadagni", "Trimbakeshwar Vedashala", "Vedamurti, 2011", "I perform Kaal Sarp and Rudrabhishek at Trimbakeshwar and in Nashik.", [["422001", "Panchavati, Nashik", 15]]),
  "p-1014": o(["hi", "en"], "Smarta", "Shukla Yajurveda, Madhyandina", "Vatsa", "Lucknow Sanskrit Pathshala", "Shastri, 2006", "I perform Satyanarayan Katha and Ganesh Puja in Lucknow homes and offices.", [["226024", "Aliganj, Lucknow", 10], ["226010", "Gomti Nagar, Lucknow", 12]]),
};

const P = (id: string, en: string, hi: string, city: string, state: string, years: number,
  application: Application, standing: Standing, identity: Identity,
  next: Pandit["next"], pujas: Record<string, PujaState>, joined: string, submitted?: string): Pandit => ({
  ...RAMESH, ...(OWN[id] ? { ...OWN[id], intro: { en: OWN[id].intro, hi: OWN[id].intro, ml: OWN[id].intro } } : {}),
  id, name: { en, hi, ml: en }, firstName: { en: en.split(" ")[1] ?? en, hi, ml: en },
  city, state, years, application, standing, identity, next, pujas, joined, submitted,
  phone: "9" + id.slice(-4) + "0 12345", phoneMasked: "9xxxx xxx45", slug: en.toLowerCase().replace(/[^a-z]+/g, "-"),
  kyc: KYC[id],
});

export const PANDITS: Pandit[] = [
  { ...RAMESH, application: "in_review", identity: "verified", submitted: "22 Nov 2026",
    next: { label: "Needs review", tone: "waiting" },
    pujas: { "satyanarayan-katha": "verified", "griha-pravesh": "checking", "ganesh-puja": "ready", "lakshmi-puja": "locked", "rudrabhishek": "locked" } },
  // a second application that can be approved at once: identity verified, one recitation passed
  P("p-1014", "Pt. Anand Dubey", "पं. आनंद दुबे", "Lucknow", "Uttar Pradesh", 14, "in_review", "active", "verified",
    { label: "Needs review", tone: "waiting" }, { "satyanarayan-katha": "verified", "ganesh-puja": "ready" }, "14 Nov 2026", "23 Nov 2026"),
  P("p-1002", "Pt. Suresh Mishra", "पं. सुरेश मिश्र", "Prayagraj", "Uttar Pradesh", 25, "in_review", "active", "manual_review",
    { label: "Needs identity check", tone: "waiting" }, { "satyanarayan-katha": "checking", "rudrabhishek": "locked" }, "15 Nov 2026", "21 Nov 2026"),
  P("p-1003", "Pt. Venkatesh Iyer", "पं. वेंकटेश अय्यर", "Chennai", "Tamil Nadu", 12, "approved", "active", "verified",
    { label: "2 of 5 pujas live", tone: "good" }, { "ganapati-homa": "verified", "navagraha-shanti": "verified", "vivah": "ready", "upanayana": "locked", "vastu-shanti": "locked" }, "2 Nov 2026", "8 Nov 2026"),
  P("p-1004", "Pt. Hariprasad Joshi", "पं. हरिप्रसाद जोशी", "Pune", "Maharashtra", 30, "changes_requested", "active", "verified",
    { label: "Waiting for pandit", tone: "neutral" }, { "ganesh-puja": "verified", "satyanarayan-katha": "locked" }, "5 Nov 2026", "12 Nov 2026"),
  P("p-1005", "Pt. Debashis Chakraborty", "पं. देबाशीष चक्रवर्ती", "Kolkata", "West Bengal", 20, "in_review", "active", "verified",
    { label: "Recitation to hear", tone: "waiting" }, { "durga-puja": "checking", "kali-puja": "checking", "lakshmi-puja": "locked" }, "10 Nov 2026", "20 Nov 2026"),
  P("p-1006", "Pt. Mahesh Trivedi", "पं. महेश त्रिवेदी", "Ahmedabad", "Gujarat", 9, "draft", "active", "not_started",
    { label: "Waiting for pandit", tone: "neutral" }, { "vyapar-udghatan": "locked" }, "21 Nov 2026"),
  P("p-1007", "Pt. Krishnan Namboodiri", "पं. कृष्णन नंबूदिरी", "Thrissur", "Kerala", 22, "approved", "active", "verified",
    { label: "5 of 5 pujas live", tone: "good" }, { "ganapati-homa": "verified", "griha-pravesh": "verified", "navagraha-shanti": "verified", "annaprashan": "verified", "vivah": "verified" }, "28 Oct 2026", "1 Nov 2026"),
  P("p-1008", "Pt. Raghunath Pandey", "पं. रघुनाथ पाण्डेय", "Patna", "Bihar", 15, "rejected", "active", "failed",
    { label: "May re-apply 20 Dec", tone: "neutral" }, { "satyanarayan-katha": "locked" }, "1 Nov 2026", "19 Nov 2026"),
  P("p-1009", "Pt. Gopal Sharma", "पं. गोपाल शर्मा", "Jaipur", "Rajasthan", 11, "approved", "suspended", "verified",
    { label: "Suspended", tone: "attention" }, { "sundarkand-path": "verified", "havan": "verified" }, "20 Oct 2026", "24 Oct 2026"),
  P("p-1010", "Pt. Sanjay Upadhyay", "पं. संजय उपाध्याय", "Bhopal", "Madhya Pradesh", 7, "submitted", "active", "doc_scan_pending",
    { label: "Needs identity check", tone: "waiting" }, { "mundan": "checking", "namkaran": "locked" }, "16 Nov 2026", "23 Nov 2026"),
  P("p-1011", "Pt. Narayan Rao", "पं. नारायण राव", "Bengaluru", "Karnataka", 16, "approved", "active", "verified",
    { label: "Asked for a change", tone: "waiting" }, { "satyanarayan-katha": "verified", "griha-pravesh": "verified", "vastu-shanti": "ready" }, "25 Oct 2026", "30 Oct 2026"),
  P("p-1012", "Pt. Jagdish Bhatt", "पं. जगदीश भट्ट", "Haridwar", "Uttarakhand", 35, "draft", "active", "manual_review",
    { label: "Helped by support", tone: "waiting" }, { "shraddh-pitru-tarpan": "locked", "antim-sanskar": "locked" }, "22 Nov 2026"),
  P("p-1013", "Pt. Omkar Kulkarni", "पं. ओंकार कुलकर्णी", "Nashik", "Maharashtra", 13, "in_review", "active", "verified",
    { label: "Tries used: asks for a listener", tone: "attention" }, { "kaal-sarp-dosh-shanti": "checking", "rudrabhishek": "locked" }, "12 Nov 2026", "22 Nov 2026"),
];

export const DHARMAS = [
  { id: "sanatan", name: { en: "Sanatan", hi: "सनातन", ml: "സനാതനം" } },
  { id: "jain", name: { en: "Jain", hi: "जैन", ml: "ജൈനം" } },
  { id: "buddhist", name: { en: "Buddhist", hi: "बौद्ध", ml: "ബൗദ്ധം" } },
  { id: "sikh", name: { en: "Sikh", hi: "सिख", ml: "സിഖ്" } },
] as const;

/** The staff member who asks to help Ramesh (assisted access). */
export const HELPER = { name: "Meera", fullName: "Meera Iyer", hours: 24 };
