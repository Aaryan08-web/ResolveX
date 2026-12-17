import type { Locale } from "@/components/shared/LanguageProvider";

export interface DemoReportItem {
  id: string;
  language: "English" | "हिन्दी" | "मराठी";
  localeCode: Locale;
  text: string;
  timeAgo: string;
  landmark: string;
}

export interface DemoScenario {
  id: string;
  title: Record<Locale, string>;
  department: Record<Locale, string>;
  locality: Record<Locale, string>;
  sharedIncidentTitle: Record<Locale, string>;
  status: Record<Locale, string>;
  explanation: Record<Locale, string>;
  signals: Record<Locale, string[]>;
  reports: DemoReportItem[];
}

export const DEMO_SCENARIOS: DemoScenario[] = [
  {
    id: "water-supply",
    title: {
      en: "Water supply interruption",
      hi: "जल आपूर्ति में व्यवधान",
      mr: "पाणीपुरवठा खंडित",
    },
    department: {
      en: "Water Supply Department",
      hi: "जल आपूर्ति विभाग",
      mr: "पाणीपुरवठा विभाग",
    },
    locality: {
      en: "Hadapsar, Pune",
      hi: "हडपसर, पुणे",
      mr: "हडपसर, पुणे",
    },
    sharedIncidentTitle: {
      en: "Water Supply Interruption — Hadapsar Sector 4",
      hi: "जल आपूर्ति व्यवधान — हडपसर सेक्टर 4",
      mr: "पाणीपुरवठा खंडित — हडपसर सेक्टर 4",
    },
    status: {
      en: "Under Review",
      hi: "समीक्षाधीन",
      mr: "पुनरावलोकनाधीन",
    },
    explanation: {
      en: "Param 2 maps all three descriptions to the same semantic neighborhood (water supply outage), while location proximity (Hadapsar) and overlapping 72-hour reporting times flag them for citizen confirmation into one shared incident.",
      hi: "Param 2 तीनों विवरणों को एक ही अर्थ-आधारित समूह (जल आपूर्ति ठप) में पहचानता है, और हडपसर की निकटता व 72 घंटे की समय-सीमा के आधार पर इन्हें एक साझा घटना के रूप में सुझाता है।",
      mr: "Param 2 तिन्ही वर्णने एकाच अर्थपूर्ण गटात (पाणीपुरवठा खंडित) ओळखतो आणि हडपसर परिसरातील अंतर व 72 तासांच्या कालावधीवरून नागरिक पुष्टीसाठी एकत्र दाखवतो.",
    },
    signals: {
      en: [
        "Cross-language semantic alignment (EN / HI / MR)",
        "Reported within 450m radius in Hadapsar",
        "Overlapping 3-day outage window",
        "Matches Water Supply department criteria",
      ],
      hi: [
        "बहुभाषी अर्थ-आधारित मिलान (EN / HI / MR)",
        "हडपसर के 450 मीटर दायरे में दर्ज",
        "समान 3-दिवसीय समय अंतराल",
        "जल आपूर्ति विभाग के मानदंडों से मेल",
      ],
      mr: [
        "बहुभाषिक अर्थपूर्ण जुळणी (EN / HI / MR)",
        "हडपसरमधील 450 मीटर परिसरात नोंद",
        "समान 3 दिवसांचा कालावधी",
        "पाणीपुरवठा विभागाच्या निकषांशी सुसंगत",
      ],
    },
    reports: [
      {
        id: "ws-en",
        language: "English",
        localeCode: "en",
        text: "No water supply in Hadapsar for three days.",
        timeAgo: "2h ago",
        landmark: "Near Gadital Bus Stand",
      },
      {
        id: "ws-hi",
        language: "हिन्दी",
        localeCode: "hi",
        text: "हडपसर में तीन दिनों से पानी नहीं आ रहा है।",
        timeAgo: "5h ago",
        landmark: "Gadital Market Lane",
      },
      {
        id: "ws-mr",
        language: "मराठी",
        localeCode: "mr",
        text: "हडपसरमध्ये तीन दिवसांपासून पाणी येत नाही.",
        timeAgo: "9h ago",
        landmark: "Magarpatta Road Corner",
      },
    ],
  },
  {
    id: "damaged-road",
    title: {
      en: "Damaged road",
      hi: "क्षतिग्रस्त सड़क",
      mr: "खराब रस्ता",
    },
    department: {
      en: "Roads and Infrastructure",
      hi: "सड़क एवं बुनियादी ढाँचा विभाग",
      mr: "रस्ते आणि पायाभूत सुविधा विभाग",
    },
    locality: {
      en: "Kothrud, Pune",
      hi: "कोथरूड, पुणे",
      mr: "कोथरूड, पुणे",
    },
    sharedIncidentTitle: {
      en: "Deep Potholes on Paud Road Stretch",
      hi: "पौड रोड मार्ग पर गहरे गड्ढे",
      mr: "पौड रोड मार्गावर मोठे खड्डे",
    },
    status: {
      en: "Pending Inspection",
      hi: "निरीक्षण प्रतीक्षित",
      mr: "तपासणी प्रलंबित",
    },
    explanation: {
      en: "Despite different phrasing—'potholes', 'गड्ढे', and 'खड्डे'—Param 2 aligns road-surface damage concepts across scripts, reinforced by shared Paud Road coordinates.",
      hi: "अलग-अलग शब्दों ('potholes', 'गड्ढे', 'खड्डे') के बावजूद Param 2 सड़क क्षति के अर्थ को जोड़ता है, जिसकी पुष्टि पौड रोड के साझा स्थान से होती है।",
      mr: "'potholes', 'गड्ढे' आणि 'खड्डे' असे वेगवेगळे शब्द असूनही Param 2 रस्त्याच्या नुकसानाचा अर्थ ओळखतो आणि पौड रोडच्या ठिकाणावरून ते जोडतो.",
    },
    signals: {
      en: [
        "Road surface hazard semantics matched across 3 scripts",
        "Clustered along 300m corridor on Paud Road",
        "Two-wheeler safety concern flagged for review",
      ],
      hi: [
        "तीनों लिपियों में सड़क क्षति अर्थ मिलान",
        "पौड रोड के 300 मीटर हिस्से में केंद्रित",
        "दोपहिया सुरक्षा चिंता समीक्षा हेतु चिह्नित",
      ],
      mr: [
        "तिन्ही भाषांमध्ये रस्ता खड्डे अर्थ जुळणी",
        "पौड रोडवरील 300 मीटर पट्ट्यात नोंद",
        "दुचाकी सुरक्षेचा मुद्दा पुनरावलोकनासाठी चिन्हांकित",
      ],
    },
    reports: [
      {
        id: "dr-en",
        language: "English",
        localeCode: "en",
        text: "Large potholes near Paud Road signal are causing two-wheeler skids.",
        timeAgo: "1h ago",
        landmark: "Paud Road Signal",
      },
      {
        id: "dr-hi",
        language: "हिन्दी",
        localeCode: "hi",
        text: "पौड रोड चौराहे के पास सड़क पर बड़े गड्ढे हो गए हैं, वाहन फिसल रहे हैं।",
        timeAgo: "4h ago",
        landmark: "Near Anand Nagar Metro",
      },
      {
        id: "dr-mr",
        language: "मराठी",
        localeCode: "mr",
        text: "पौड रोड सिग्नलजवळ रस्त्यावर मोठे खड्डे पडले आहेत, अपघाताचा धोका आहे.",
        timeAgo: "6h ago",
        landmark: "MIT College Turn",
      },
    ],
  },
  {
    id: "uncollected-garbage",
    title: {
      en: "Uncollected garbage",
      hi: "कचरा संग्रहण न होना",
      mr: "कचरा न उचलणे",
    },
    department: {
      en: "Sanitation and Waste Management",
      hi: "स्वच्छता एवं अपशिष्ट प्रबंधन विभाग",
      mr: "स्वच्छता आणि कचरा व्यवस्थापन विभाग",
    },
    locality: {
      en: "Dadar West, Mumbai",
      hi: "दादर पश्चिम, मुंबई",
      mr: "दादर पश्चिम, मुंबई",
    },
    sharedIncidentTitle: {
      en: "Overflowing Waste Collection Point — Ranade Road",
      hi: "ओवरफ्लो होता कचरा संग्रहण केंद्र — रानडे रोड",
      mr: "कचरा कुंडी भरून वाहणे — रानडे रोड",
    },
    status: {
      en: "Assigned to Ward Unit",
      hi: "वार्ड इकाई को सौंपा गया",
      mr: "प्रभाग कार्यालयाकडे वर्ग",
    },
    explanation: {
      en: "Param 2 identifies overflowing waste and missed sanitation pickup across English, Hindi, and Marathi complaints, grouping them under Sanitation & Waste Management.",
      hi: "Param 2 अंग्रेज़ी, हिंदी और मराठी शिकायतों में कचरा संग्रहण न होने के अर्थ को पहचानकर स्वच्छता विभाग से जोड़ता है।",
      mr: "Param 2 इंग्रजी, हिंदी आणि मराठी तक्रारींमधील कचरा साचल्याचा संदर्भ ओळखून स्वच्छता विभागाकडे वर्ग करतो.",
    },
    signals: {
      en: [
        "Waste accumulation semantics aligned",
        "Same municipal ward boundary",
        "Multiple independent citizen confirmations",
      ],
      hi: [
        "कचरा जमा होने का अर्थ-आधारित मिलान",
        "समान नगरपालिका वार्ड सीमा",
        "कई स्वतंत्र नागरिकों की पुष्टि",
      ],
      mr: [
        "कचरा साचल्याच्या अर्थाची जुळणी",
        "समान महानगरपालिका प्रभाग सीमा",
        "अनेक नागरिकांची स्वतंत्र पुष्टी",
      ],
    },
    reports: [
      {
        id: "ug-en",
        language: "English",
        localeCode: "en",
        text: "Garbage bin near Ranade Road corner has not been cleared since Monday.",
        timeAgo: "3h ago",
        landmark: "Ranade Road Corner",
      },
      {
        id: "ug-hi",
        language: "हिन्दी",
        localeCode: "hi",
        text: "रानडे रोड के कोने पर कचरा पेटी भर गई है, कई दिनों से सफाई नहीं हुई।",
        timeAgo: "7h ago",
        landmark: "Opposite Market Gate",
      },
      {
        id: "ug-mr",
        language: "मराठी",
        localeCode: "mr",
        text: "रानडे रोडजवळील कचरा कुंडी तीन दिवसांपासून उचललेली नाही, दुर्गंधी पसरली आहे.",
        timeAgo: "11h ago",
        landmark: "Kabutar Khana Lane",
      },
    ],
  },
  {
    id: "broken-streetlight",
    title: {
      en: "Broken streetlight",
      hi: "खराब स्ट्रीटलाइट",
      mr: "बंद पथदिवे",
    },
    department: {
      en: "Electricity and Streetlights",
      hi: "विद्युत एवं स्ट्रीटलाइट विभाग",
      mr: "विद्युत आणि पथदिवे विभाग",
    },
    locality: {
      en: "Andheri East, Mumbai",
      hi: "अंधेरी पूर्व, मुंबई",
      mr: "अंधेरी पूर्व, मुंबई",
    },
    sharedIncidentTitle: {
      en: "Non-Functional Streetlights — Chakala Footpath",
      hi: "बंद स्ट्रीटलाइट्स — चकाला फुटपाथ",
      mr: "बंद पथदिवे — चकाला पदपथ",
    },
    status: {
      en: "Under Review",
      hi: "समीक्षाधीन",
      mr: "पुनरावलोकनाधीन",
    },
    explanation: {
      en: "Nighttime visibility and pole-outage reports across three languages align semantically and geographically along the Chakala pedestrian stretch.",
      hi: "तीनों भाषाओं में रात के अंधेरे और खंभों की लाइट बंद होने की रिपोर्टें चकाला मार्ग पर एक साथ जुड़ती हैं।",
      mr: "तिन्ही भाषांमधील अंधार आणि पथदिवे बंद असल्याच्या तक्रारी चकाला पदपथ परिसरात एकत्र जोडल्या जातात.",
    },
    signals: {
      en: [
        "Lighting outage semantics matched",
        "Pedestrian safety priority factor noted",
        "Same street corridor in Andheri East",
      ],
      hi: [
        "स्ट्रीटलाइट खराबी का अर्थ मिलान",
        "पैदल यात्री सुरक्षा प्राथमिकता दर्ज",
        "अंधेरी पूर्व का समान मार्ग",
      ],
      mr: [
        "पथदिवे बंद असल्याचा अर्थ जुळला",
        "पायवाट सुरक्षितता प्राधान्य नोंदवले",
        "अंधेरी पूर्वमधील समान रस्ता",
      ],
    },
    reports: [
      {
        id: "bs-en",
        language: "English",
        localeCode: "en",
        text: "Four streetlights along Chakala footpath are completely dark at night.",
        timeAgo: "4h ago",
        landmark: "Chakala Metro Exit 2",
      },
      {
        id: "bs-hi",
        language: "हिन्दी",
        localeCode: "hi",
        text: "चकाला फुटपाथ पर रात में स्ट्रीटलाइट नहीं जल रही है, पूरा रास्ता अंधेरा है।",
        timeAgo: "8h ago",
        landmark: "Near Bus Stop",
      },
      {
        id: "bs-mr",
        language: "मराठी",
        localeCode: "mr",
        text: "चकाला पदपथावरील दिवे बंद असल्यामुळे रात्री चालणे कठीण झाले आहे.",
        timeAgo: "12h ago",
        landmark: "MIDC Junction",
      },
    ],
  },
  {
    id: "blocked-drainage",
    title: {
      en: "Blocked drainage",
      hi: "अवरुद्ध नाली / जल निकासी",
      mr: "तुंबलेली गटारे",
    },
    department: {
      en: "Drainage and Sewage",
      hi: "जल निकासी एवं सीवेज विभाग",
      mr: "ड्रेनेज आणि सांडपाणी विभाग",
    },
    locality: {
      en: "Shivajinagar, Pune",
      hi: "शिवाजीनगर, पुणे",
      mr: "शिवाजीनगर, पुणे",
    },
    sharedIncidentTitle: {
      en: "Clogged Storm Drain & Waterlogging — JM Road",
      hi: "जाम नाली और जलभराव — जेएम रोड",
      mr: "तुंबलेली गटार व पाणी साचणे — जेएम रोड",
    },
    status: {
      en: "Under Review",
      hi: "समीक्षाधीन",
      mr: "पुनरावलोकनाधीन",
    },
    explanation: {
      en: "JanSetu connects drain blockage and waterlogging descriptions across languages and also flags potential cross-department relevance with Roads & Infrastructure.",
      hi: "जनसेतु विभिन्न भाषाओं में नाली जाम और जलभराव के विवरण जोड़ता है, और सड़क विभाग से संभावित संबंध भी दिखाता है।",
      mr: "जनसेतू विविध भाषांमधील गटार तुंबणे आणि पाणी साचणे या तक्रारी जोडतो आणि रस्ते विभागाशी संभाव्य संबंधही दाखवतो.",
    },
    signals: {
      en: [
        "Drainage blockage & waterlogging semantics matched",
        "Potential secondary link: Roads and Infrastructure",
        "Previous seasonal resolution record available",
      ],
      hi: [
        "नाली जाम और जलभराव का अर्थ मिलान",
        "संभावित द्वितीयक संबंध: सड़क विभाग",
        "पिछला मौसमी समाधान रिकॉर्ड उपलब्ध",
      ],
      mr: [
        "गटार तुंबणे व पाणी साचणे अर्थ जुळला",
        "संभाव्य दुय्यम दुवा: रस्ते विभाग",
        "मागील हंगामी निराकरण नोंद उपलब्ध",
      ],
    },
    reports: [
      {
        id: "bd-en",
        language: "English",
        localeCode: "en",
        text: "Stormwater drain near JM Road is choked and water is overflowing onto the street.",
        timeAgo: "1h ago",
        landmark: "JM Road Bus Bay",
      },
      {
        id: "bd-hi",
        language: "हिन्दी",
        localeCode: "hi",
        text: "जेएम रोड के पास नाली जाम होने से गंदा पानी सड़क पर भर रहा है।",
        timeAgo: "3h ago",
        landmark: "Sambhaji Park Gate",
      },
      {
        id: "bd-mr",
        language: "मराठी",
        localeCode: "mr",
        text: "जेएम रोडवरील गटार तुंबल्यामुळे रस्त्यावर पाणी साचले आहे.",
        timeAgo: "5h ago",
        landmark: "Deccan Corner",
      },
    ],
  },
];
