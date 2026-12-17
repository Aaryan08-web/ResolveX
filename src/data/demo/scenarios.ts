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
      en: "Powai, Mumbai",
      hi: "पवई, मुंबई",
      mr: "पवई, मुंबई",
    },
    sharedIncidentTitle: {
      en: "Water Supply Interruption — Powai",
      hi: "जल आपूर्ति व्यवधान — पवई, मुंबई",
      mr: "पाणीपुरवठा खंडित — पवई, मुंबई",
    },
    status: {
      en: "Under Review",
      hi: "समीक्षाधीन",
      mr: "पुनरावलोकनाधीन",
    },
    explanation: {
      en: "Param 2 Embedding 1B maps all three descriptions to the same semantic neighborhood (water supply outage), while location proximity (Powai, Mumbai) and the 3-day reporting window flag them for citizen confirmation into one shared incident.",
      hi: "Param 2 Embedding 1B तीनों विवरणों को एक ही अर्थ-आधारित समूह (जल आपूर्ति ठप) में पहचानता है, और पवई, मुंबई की निकटता व 3-दिवसीय समय-सीमा के आधार पर इन्हें एक साझा घटना के रूप में सुझाता है।",
      mr: "Param 2 Embedding 1B तिन्ही वर्णने एकाच अर्थपूर्ण गटात (पाणीपुरवठा खंडित) ओळखतो आणि पवई, मुंबई परिसरातील अंतर व 3 दिवसांच्या कालावधीवरून नागरिक पुष्टीसाठी एकत्र दाखवतो.",
    },
    signals: {
      en: [
        "Cross-language semantic alignment (EN / HI / MR)",
        "Reported within 450m radius in Powai, Mumbai",
        "Overlapping 3-day outage window",
        "Matches Water Supply Department criteria",
      ],
      hi: [
        "बहुभाषी अर्थ-आधारित मिलान (EN / HI / MR)",
        "पवई, मुंबई के 450 मीटर दायरे में दर्ज",
        "समान 3-दिवसीय समय अंतराल",
        "जल आपूर्ति विभाग के मानदंडों से मेल",
      ],
      mr: [
        "बहुभाषिक अर्थपूर्ण जुळणी (EN / HI / MR)",
        "पवई, मुंबईतील 450 मीटर परिसरात नोंद",
        "समान 3 दिवसांचा कालावधी",
        "पाणीपुरवठा विभागाच्या निकषांशी सुसंगत",
      ],
    },
    reports: [
      {
        id: "ws-en",
        language: "English",
        localeCode: "en",
        text: "There has been no water supply in Powai, Mumbai, for three days.",
        timeAgo: "2h ago",
        landmark: "Hiranandani Gardens",
      },
      {
        id: "ws-hi",
        language: "हिन्दी",
        localeCode: "hi",
        text: "मुंबई के पवई इलाके में पिछले तीन दिनों से पानी नहीं आ रहा है।",
        timeAgo: "5h ago",
        landmark: "Powai Lake Promenade",
      },
      {
        id: "ws-mr",
        language: "मराठी",
        localeCode: "mr",
        text: "मुंबईतील पवई परिसरात गेल्या तीन दिवसांपासून पाणी येत नाही.",
        timeAgo: "9h ago",
        landmark: "IIT Main Gate Road",
      },
    ],
  },
  {
    id: "damaged-road",
    title: {
      en: "Road damage",
      hi: "क्षतिग्रस्त सड़क",
      mr: "खराब रस्ता",
    },
    department: {
      en: "Roads and Infrastructure",
      hi: "सड़क एवं बुनियादी ढाँचा विभाग",
      mr: "रस्ते आणि पायाभूत सुविधा विभाग",
    },
    locality: {
      en: "Andheri West, Mumbai",
      hi: "अंधेरी पश्चिम, मुंबई",
      mr: "अंधेरी पश्चिम, मुंबई",
    },
    sharedIncidentTitle: {
      en: "Deep Potholes on Link Road Stretch",
      hi: "लिंक रोड मार्ग पर गहरे गड्ढे",
      mr: "लिंक रोड मार्गावर मोठे खड्डे",
    },
    status: {
      en: "Pending Inspection",
      hi: "निरीक्षण प्रतीक्षित",
      mr: "तपासणी प्रलंबित",
    },
    explanation: {
      en: "Despite different phrasing—'potholes', 'गड्ढे', and 'खड्डे'—Param 2 aligns road-surface damage concepts across scripts, reinforced by shared Link Road coordinates in Andheri West.",
      hi: "अलग-अलग शब्दों ('potholes', 'गड्ढे', 'खड्डे') के बावजूद Param 2 सड़क क्षति के अर्थ को जोड़ता है, जिसकी पुष्टि अंधेरी पश्चिम के लिंक रोड स्थान से होती है।",
      mr: "'potholes', 'गड्ढे' आणि 'खड्डे' असे वेगवेगळे शब्द असूनही Param 2 रस्त्याच्या नुकसानाचा अर्थ ओळखतो आणि अंधेरी पश्चिममधील लिंक रोडच्या ठिकाणावरून ते जोडतो.",
    },
    signals: {
      en: [
        "Road surface hazard semantics matched across 3 scripts",
        "Clustered along 300m corridor on Link Road",
        "Two-wheeler safety concern flagged for review",
      ],
      hi: [
        "तीनों लिपियों में सड़क क्षति अर्थ मिलान",
        "लिंक रोड के 300 मीटर हिस्से में केंद्रित",
        "दोपहिया सुरक्षा चिंता समीक्षा हेतु चिह्नित",
      ],
      mr: [
        "तिन्ही भाषांमध्ये रस्ता खड्डे अर्थ जुळणी",
        "लिंक रोडवरील 300 मीटर पट्ट्यात नोंद",
        "दुचाकी सुरक्षेचा मुद्दा पुनरावलोकनासाठी चिन्हांकित",
      ],
    },
    reports: [
      {
        id: "dr-en",
        language: "English",
        localeCode: "en",
        text: "Large potholes near Link Road signal in Andheri West are causing two-wheeler skids.",
        timeAgo: "1h ago",
        landmark: "DN Nagar Metro Junction",
      },
      {
        id: "dr-hi",
        language: "हिन्दी",
        localeCode: "hi",
        text: "अंधेरी पश्चिम में लिंक रोड चौराहे के पास सड़क पर बड़े गड्ढे हो गए हैं।",
        timeAgo: "4h ago",
        landmark: "Near Citi Mall",
      },
      {
        id: "dr-mr",
        language: "मराठी",
        localeCode: "mr",
        text: "अंधेरी पश्चिममधील लिंक रोड सिग्नलजवळ रस्त्यावर मोठे खड्डे पडले आहेत.",
        timeAgo: "6h ago",
        landmark: "Veera Desai Cross",
      },
    ],
  },
  {
    id: "uncollected-garbage",
    title: {
      en: "Garbage accumulation",
      hi: "कचरा जमा होना",
      mr: "कचरा साचणे",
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
        "Same municipal ward boundary in Dadar West",
        "Multiple independent citizen confirmations",
      ],
      hi: [
        "कचरा जमा होने का अर्थ-आधारित मिलान",
        "दादर पश्चिम की समान नगरपालिका वार्ड सीमा",
        "कई स्वतंत्र नागरिकों की पुष्टि",
      ],
      mr: [
        "कचरा साचल्याच्या अर्थाची जुळणी",
        "दादर पश्चिममधील समान प्रभाग सीमा",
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
      en: "Bandra East, Mumbai",
      hi: "बांद्रा पूर्व, मुंबई",
      mr: "वांद्रे पूर्व, मुंबई",
    },
    sharedIncidentTitle: {
      en: "Non-Functional Streetlights — BKC Approach Footpath",
      hi: "बंद स्ट्रीटलाइट्स — बीकेसी अप्रोच फुटपाथ",
      mr: "बंद पथदिवे — बीकेसी जोड मार्ग पदपथ",
    },
    status: {
      en: "Under Review",
      hi: "समीक्षाधीन",
      mr: "पुनरावलोकनाधीन",
    },
    explanation: {
      en: "Nighttime visibility and pole-outage reports across three languages align semantically and geographically along the Bandra East pedestrian stretch.",
      hi: "तीनों भाषाओं में रात के अंधेरे और खंभों की लाइट बंद होने की रिपोर्टें बांद्रा पूर्व मार्ग पर एक साथ जुड़ती हैं।",
      mr: "तिन्ही भाषांमधील अंधार आणि पथदिवे बंद असल्याच्या तक्रारी वांद्रे पूर्व पदपथ परिसरात एकत्र जोडल्या जातात.",
    },
    signals: {
      en: [
        "Lighting outage semantics matched",
        "Pedestrian safety priority factor noted",
        "Same street corridor in Bandra East",
      ],
      hi: [
        "स्ट्रीटलाइट खराबी का अर्थ मिलान",
        "पैदल यात्री सुरक्षा प्राथमिकता दर्ज",
        "बांद्रा पूर्व का समान मार्ग",
      ],
      mr: [
        "पथदिवे बंद असल्याचा अर्थ जुळला",
        "पायवाट सुरक्षितता प्राधान्य नोंदवले",
        "वांद्रे पूर्वमधील समान रस्ता",
      ],
    },
    reports: [
      {
        id: "bs-en",
        language: "English",
        localeCode: "en",
        text: "Four streetlights along the Bandra East footpath are completely dark at night.",
        timeAgo: "4h ago",
        landmark: "Kalanagar Junction",
      },
      {
        id: "bs-hi",
        language: "हिन्दी",
        localeCode: "hi",
        text: "बांद्रा पूर्व फुटपाथ पर रात में स्ट्रीटलाइट नहीं जल रही है, पूरा रास्ता अंधेरा है।",
        timeAgo: "8h ago",
        landmark: "Near Bus Stop",
      },
      {
        id: "bs-mr",
        language: "मराठी",
        localeCode: "mr",
        text: "वांद्रे पूर्व पदपथावरील दिवे बंद असल्यामुळे रात्री चालणे कठीण झाले आहे.",
        timeAgo: "12h ago",
        landmark: "BKC Connector",
      },
    ],
  },
  {
    id: "blocked-drainage",
    title: {
      en: "Drainage blockage",
      hi: "अवरुद्ध नाली / जल निकासी",
      mr: "तुंबलेली गटारे",
    },
    department: {
      en: "Drainage and Sewage",
      hi: "जल निकासी एवं सीवेज विभाग",
      mr: "ड्रेनेज आणि सांडपाणी विभाग",
    },
    locality: {
      en: "Kurla West, Mumbai",
      hi: "कुर्ला पश्चिम, मुंबई",
      mr: "कुर्ला पश्चिम, मुंबई",
    },
    sharedIncidentTitle: {
      en: "Clogged Storm Drain & Waterlogging — LBS Marg",
      hi: "जाम नाली और जलभराव — एलबीएस मार्ग",
      mr: "तुंबलेली गटार व पाणी साचणे — एलबीएस मार्ग",
    },
    status: {
      en: "Under Review",
      hi: "समीक्षाधीन",
      mr: "पुनरावलोकनाधीन",
    },
    explanation: {
      en: "ResolveX connects drain blockage and waterlogging descriptions across languages and flags potential cross-department relevance with Roads & Infrastructure.",
      hi: "ResolveX विभिन्न भाषाओं में नाली जाम और जलभराव के विवरण जोड़ता है, और सड़क विभाग से संभावित संबंध भी दिखाता है।",
      mr: "ResolveX विविध भाषांमधील गटार तुंबणे आणि पाणी साचणे या तक्रारी जोडतो आणि रस्ते विभागाशी संभाव्य संबंधही दाखवतो.",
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
        text: "Stormwater drain near LBS Marg in Kurla is choked and water is overflowing onto the street.",
        timeAgo: "1h ago",
        landmark: "Kurla Bus Depot",
      },
      {
        id: "bd-hi",
        language: "हिन्दी",
        localeCode: "hi",
        text: "कुर्ला में एलबीएस मार्ग के पास नाली जाम होने से गंदा पानी सड़क पर भर रहा है।",
        timeAgo: "3h ago",
        landmark: "Phoenix Marketcity Gate",
      },
      {
        id: "bd-mr",
        language: "मराठी",
        localeCode: "mr",
        text: "कुर्ला येथील एलबीएस मार्गावरील गटार तुंबल्यामुळे रस्त्यावर पाणी साचले आहे.",
        timeAgo: "5h ago",
        landmark: "Sheetal Cinema Stop",
      },
    ],
  },
];
