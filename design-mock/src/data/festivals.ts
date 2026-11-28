// Sample festival days for the pandit's festival-day calendar and the portal's festival editor.
// Dates are SAMPLE values for the mock; the real list is curated yearly (content/festivals/2027.yaml).
export interface Festival {
  id: string;
  name: { en: string; hi: string; ml: string };
  date: string;          // ISO date
  dateLabel: { en: string; hi: string; ml: string };
  regions: string;
  icon: string;          // art kind hint for the art builder
}

const F = (id: string, en: string, hi: string, ml: string, date: string, de: string, dh: string, dm: string, regions: string, icon: string): Festival =>
  ({ id, name: { en, hi, ml }, date, dateLabel: { en: de, hi: dh, ml: dm }, regions, icon });

export const FESTIVALS: Festival[] = [
  F("makar-sankranti", "Makar Sankranti", "मकर संक्रांति", "മകരസംക്രാന്തി", "2027-01-14", "14 Jan", "14 जन॰", "ജനു 14", "All India", "sun"),
  F("maha-shivaratri", "Maha Shivaratri", "महाशिवरात्रि", "മഹാശിവരാത്രി", "2027-03-06", "6 Mar", "6 मार्च", "മാർ 6", "All India", "trident"),
  F("holi", "Holi", "होली", "ഹോളി", "2027-03-22", "22 Mar", "22 मार्च", "മാർ 22", "North and West", "colours"),
  F("ram-navami", "Ram Navami", "राम नवमी", "രാമനവമി", "2027-04-15", "15 Apr", "15 अप्रैल", "ഏപ്രി 15", "All India", "bow"),
  F("akshaya-tritiya", "Akshaya Tritiya", "अक्षय तृतीया", "അക്ഷയതൃതീയ", "2027-05-09", "9 May", "9 मई", "മേയ് 9", "All India", "kalash"),
  F("raksha-bandhan", "Raksha Bandhan", "रक्षाबंधन", "രക്ഷാബന്ധൻ", "2027-08-17", "17 Aug", "17 अगस्त", "ഓഗ 17", "North and West", "thread"),
  F("janmashtami", "Janmashtami", "जन्माष्टमी", "ജന്മാഷ്ടമി", "2027-08-25", "25 Aug", "25 अगस्त", "ഓഗ 25", "All India", "flute"),
  F("ganesh-chaturthi", "Ganesh Chaturthi", "गणेश चतुर्थी", "വിനായക ചതുർത്ഥി", "2027-09-04", "4 Sep", "4 सितम्बर", "സെപ്റ്റ 4", "Maharashtra, South", "ganesha"),
  F("pitru-paksha", "Pitru Paksha", "पितृ पक्ष", "പിതൃപക്ഷം", "2027-09-16", "16 Sep", "16 सितम्बर", "സെപ്റ്റ 16", "All India", "water"),
  F("navratri", "Navratri", "नवरात्रि", "നവരാത്രി", "2027-09-30", "30 Sep", "30 सितम्बर", "സെപ്റ്റ 30", "All India", "goddess"),
  F("diwali", "Diwali (Lakshmi Puja)", "दीपावली (लक्ष्मी पूजा)", "ദീപാവലി", "2027-10-29", "29 Oct", "29 अक्टूबर", "ഒക്ടോ 29", "All India", "lamp"),
  F("chhath", "Chhath", "छठ", "ഛഠ് പൂജ", "2027-11-03", "3 Nov", "3 नवम्बर", "നവം 3", "Bihar, East UP", "sun"),
];

/** How a pandit answers each festival: free to take bookings, or busy (keeps the day blocked). */
export type FestivalAnswer = "free" | "busy" | "unset";
