// Shloka display names, transcribed from content/catalogue-seed/shlokas/*.yaml
// (display_name_en / display_name_hi). NAMES ONLY: shloka text never appears in the mock.
// `short` is a shorter English name for tight places (the camera frame, chips); it is the
// part of display_name_en before the bracket, or the bracketed common name.
export interface Shloka {
  slug: string;
  en: string;
  hi: string;
  short: string;
  passMark: number;
  mode: "shadow" | "assist" | "auto";
}

const s = (slug: string, en: string, hi: string, short: string): Shloka => ({ slug, en, hi, short, passMark: 80, mode: "assist" });

export const SHLOKAS: Record<string, Shloka> = Object.fromEntries([
  s("abrahmastamba_tarpana", "Abrahmastambaparyantam (closing tarpana verses)", "आब्रह्मस्तम्बपर्यन्तं", "Abrahmastambaparyantam"),
  s("bengali_ganesh_dhyana_pranam", "Kharvam Sthulatanum (Bengali Ganesh dhyana, prarthana and pranam)", "खर्वं स्थूलतनुं", "Kharvam Sthulatanum"),
  s("ganesh_dvadasha_nama", "Sumukhashcha Ekadantashcha (Ganesh Dvadasha Nama)", "सुमुखश्चैकदन्तश्च (गणेश द्वादश नाम)", "Ganesh Dvadasha Nama"),
  s("gayatri", "Om Bhur Bhuvah Svah (Gayatri Mantra)", "ॐ भूर्भुवः स्वः (गायत्री मन्त्र)", "Gayatri Mantra"),
  s("jayanti_mangala_kali", "Jayanti Mangala Kali (Argala Stotra, opening verses)", "जयन्ती मङ्गला काली (अर्गलास्तोत्रम्)", "Jayanti Mangala Kali"),
  s("kali_pranam", "Kali Pranam (Kali Kali Mahakali)", "कालि कालि महाकालि", "Kali Pranam"),
  s("kritva_tu_dushkritam", "Kritva Tu Dushkritam Karma (mukhagni / pyre-lighting verse)", "कृत्वा तु दुष्कृतं कर्म", "Kritva Tu Dushkritam"),
  s("lakshmi_pranam_vishvarupasya", "Lakshmi Pranam and Pushpanjali (Vishvarupasya Bharyasi, Namaste Sarvadevanam), Bengali Kojagari", "विश्वरूपस्य भार्यासि, नमस्ते सर्वदेवानां (लक्ष्मीप्रणाम-पुष्पाञ्जलिमन्त्रौ)", "Lakshmi Pranam"),
  s("mahalakshmi_ashtakam", "Namastestu Mahamaye (Mahalakshmi Ashtakam, verses 1-3)", "नमस्तेऽस्तु महामाये (महालक्ष्म्यष्टकम्)", "Mahalakshmi Ashtakam"),
  s("mahamrityunjaya", "Tryambakam Yajamahe (Mahamrityunjaya Mantra)", "त्र्यम्बकं यजामहे (महामृत्युञ्जय मन्त्र)", "Mahamrityunjaya Mantra"),
  s("mangalam_bhagavan_vishnu", "Mangalam Bhagavan Vishnuh (wedding mangala shloka)", "मङ्गलं भगवान् विष्णुः", "Mangalam Bhagavan Vishnuh"),
  s("mangalyam_tantunanena", "Mangalyam Tantunanena (mangalya-dharana verse)", "माङ्गल्यं तन्तुनानेन", "Mangalyam Tantunanena"),
  s("navagraha_brahma_murari", "Brahma Murari Tripurantakari (Navagraha Shloka)", "ब्रह्मा मुरारिस्त्रिपुरान्तकारी", "Navagraha Shloka"),
  s("navagraha_stotra_japakusuma", "Navagraha Stotra (Japakusuma Sankasham), Vyasa, verses 1-4", "जपाकुसुमसङ्काशं (नवग्रहस्तोत्रम्)", "Navagraha Stotra"),
  s("pitru_devatabhyah", "Devatabhyah Pitribhyashcha (Pitru Namaskara)", "देवताभ्यः पितृभ्यश्च", "Pitru Namaskara"),
  s("samudravasane_devi", "Samudravasane Devi (Bhumi prarthana)", "समुद्रवसने देवि", "Samudravasane Devi"),
  s("saraswati_mahabhage", "Saraswati Mahabhage (Bengali Saraswati pranam)", "सरस्वति महाभागे", "Saraswati Mahabhage"),
  s("saraswati_namastubhyam", "Saraswati Namastubhyam (vidyarambha verse)", "सरस्वति नमस्तुभ्यं", "Saraswati Namastubhyam"),
  s("sarvamangala", "Sarvamangala Mangalye (Narayani Stuti)", "सर्वमङ्गलमाङ्गल्ये", "Sarvamangala Mangalye"),
  s("satyanarayan_dhyayet_satyam", "Dhyayet Satyam Gunatitam (Satyanarayan dhyana)", "ध्यायेत् सत्यं गुणातीतं", "Satyanarayan Dhyana"),
  s("shantakaram", "Shantakaram Bhujagashayanam (Vishnu Dhyana)", "शान्ताकारं भुजगशयनं", "Shantakaram"),
  s("shiva_panchakshara_stotram", "Shiva Panchakshara Stotram (Nagendraharaya)", "नागेन्द्रहाराय त्रिलोचनाय (शिवपञ्चाक्षरस्तोत्रम्)", "Shiva Panchakshara"),
  s("shuklambaradharam", "Shuklambaradharam Vishnum (South Indian Vighneshvara opening)", "शुक्लाम्बरधरं विष्णुं", "Shuklambaradharam"),
  s("sundarkand_mangalacharan", "Shantam Shashvatam (Sundarkand Mangalacharan)", "शान्तं शाश्वतमप्रमेयमनघं (सुन्दरकाण्ड मङ्गलाचरण)", "Sundarkand Mangalacharan"),
  s("swasti_vachan", "Bhadram Karnebhih / Svasti Na Indro (Shanti and Svasti)", "भद्रं कर्णेभिः / स्वस्ति न इन्द्रो", "Swasti Vachan"),
  s("varalakshmi_padmasane", "Padmasane Padmakare (Varalakshmi Vratam dhyana)", "पद्मासने पद्मकरे", "Padmasane Padmakare"),
  s("ya_devi_sarvabhuteshu", "Ya Devi Sarvabhuteshu (Devi Mahatmya 5, Aparajita Stuti)", "या देवी सर्वभूतेषु", "Ya Devi Sarvabhuteshu"),
  s("ya_kundendu", "Ya Kundendu Tushara (Saraswati Vandana)", "या कुन्देन्दुतुषारहारधवला", "Ya Kundendu"),
  s("yajnopavitam_paramam", "Yajnopavitam Paramam Pavitram (sacred-thread wearing mantra)", "यज्ञोपवीतं परमं पवित्रं", "Yajnopavitam Paramam"),
].map((x) => [x.slug, x]));
