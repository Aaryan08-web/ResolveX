export interface DemoOriginalReport {
  id: string;
  trackingId: string;
  languageCode: string;
  languageName: string;
  description: string;
  submittedAt: string;
  precomputedSimilarity: number;
}

export interface DemoIncident {
  id: string;
  title: string;
  locality: string;
  ward: string;
  lat: number;
  lng: number;
  department: string;
  status: "open" | "under_review" | "in_progress" | "resolved";
  priorityLevel: "critical" | "high" | "standard";
  priorityScore: number;
  uniqueCitizens: number;
  createdAt: string;
  updatedAt: string;
  publicNote: string;
  originalReports: DemoOriginalReport[];
}

export interface DemoCrossLink {
  id: string;
  primaryIncidentId: string;
  primaryDepartment: string;
  supportingDepartment: string;
  connectedIncidentId: string;
  coordinationStatus: "requested" | "acknowledged" | "in_progress";
  hint: string;
}

export interface DemoResolution {
  id: string;
  incidentTitle: string;
  department: string;
  locality: string;
  actionTaken: string;
  resolvedInHours: number;
  verifiedByCitizens: boolean;
  precomputedSimilarity: number;
}

export interface DemoAlert {
  id: string;
  locality: string;
  department: string;
  title: string;
  detail: string;
  severity: "high" | "moderate";
}

export const DEMO_DEPARTMENTS = [
  "Water Supply",
  "Roads and Infrastructure",
  "Electricity and Streetlights",
  "Sanitation and Waste Management",
  "Drainage and Sewage",
  "Public Transport",
  "Parks and Public Spaces",
  "Public Health and Hygiene",
] as const;

export const INITIAL_DEMO_INCIDENTS: DemoIncident[] = [
  {
    id: "DEMO-INC-101",
    title: "[Demo] Water Supply Interruption — Powai, Mumbai",
    locality: "Powai, Mumbai",
    ward: "S Ward",
    lat: 19.1197,
    lng: 72.9051,
    department: "Water Supply",
    status: "under_review",
    priorityLevel: "critical",
    priorityScore: 92,
    uniqueCitizens: 3,
    createdAt: "2026-12-16 08:15 IST",
    updatedAt: "2026-12-17 11:30 IST",
    publicNote: "5 multilingual reports consolidated into 1 incident for Water Supply inspection.",
    originalReports: [
      {
        id: "r1",
        trackingId: "DEMO-RX-2026-00101",
        languageCode: "EN",
        languageName: "English",
        description: "There has been no water supply in Powai near IIT main gate for three days.",
        submittedAt: "2026-12-16 08:15 IST",
        precomputedSimilarity: 1.0,
      },
      {
        id: "r2",
        trackingId: "DEMO-RX-2026-00102",
        languageCode: "HI",
        languageName: "हिन्दी",
        description: "मुंबई के पवई इलाके में पिछले तीन दिनों से पानी नहीं आ रहा है।",
        submittedAt: "2026-12-16 09:05 IST",
        precomputedSimilarity: 0.92,
      },
      {
        id: "r3",
        trackingId: "DEMO-RX-2026-00103",
        languageCode: "MR",
        languageName: "मराठी",
        description: "मुंबईतील पवई परिसरात गेल्या तीन दिवसांपासून पाणी येत नाही.",
        submittedAt: "2026-12-16 10:20 IST",
        precomputedSimilarity: 0.92,
      },
      {
        id: "r4",
        trackingId: "DEMO-RX-2026-00104",
        languageCode: "GU",
        languageName: "ગુજરાતી",
        description: "પવઈ વિસ્તારમાં છેલ્લા ત્રણ દિવસથી પાણી પુરવઠો બંધ છે.",
        submittedAt: "2026-12-16 12:10 IST",
        precomputedSimilarity: 0.94,
      },
      {
        id: "r5",
        trackingId: "DEMO-RX-2026-00105",
        languageCode: "TA",
        languageName: "தமிழ்",
        description: "பவாய் பகுதியில் கடந்த மூன்று நாட்களாக குடிநீர் விநியோகம் இல்லை.",
        submittedAt: "2026-12-16 14:40 IST",
        precomputedSimilarity: 0.94,
      },
    ],
  },
  {
    id: "DEMO-INC-102",
    title: "[Demo] Road Potholes Near Water Main — Powai, Mumbai",
    locality: "Powai, Mumbai",
    ward: "S Ward",
    lat: 19.1205,
    lng: 72.9062,
    department: "Roads and Infrastructure",
    status: "open",
    priorityLevel: "high",
    priorityScore: 76,
    uniqueCitizens: 2,
    createdAt: "2026-12-17 07:45 IST",
    updatedAt: "2026-12-17 07:45 IST",
    publicNote: "Flagged for cross-department check with Water Supply before resurfacing.",
    originalReports: [
      {
        id: "r6",
        trackingId: "DEMO-RX-2026-00106",
        languageCode: "EN",
        languageName: "English",
        description: "Water pipeline seepage has eroded the road surface with deep potholes near Powai junction.",
        submittedAt: "2026-12-17 07:45 IST",
        precomputedSimilarity: 1.0,
      },
      {
        id: "r7",
        trackingId: "DEMO-RX-2026-00107",
        languageCode: "HI",
        languageName: "हिन्दी",
        description: "पवई जंक्शन के पास पानी के रिसाव से सड़क पर गहरे गड्ढे बन गए हैं।",
        submittedAt: "2026-12-17 09:10 IST",
        precomputedSimilarity: 0.89,
      },
    ],
  },
  {
    id: "DEMO-INC-103",
    title: "[Demo] Streetlight Failure — Dadar East, Mumbai",
    locality: "Dadar East, Mumbai",
    ward: "F/North Ward",
    lat: 19.0183,
    lng: 72.845,
    department: "Electricity and Streetlights",
    status: "in_progress",
    priorityLevel: "high",
    priorityScore: 69,
    uniqueCitizens: 1,
    createdAt: "2026-12-16 19:20 IST",
    updatedAt: "2026-12-17 10:00 IST",
    publicNote: "Electrical maintenance crew dispatched to inspect feeder pillar.",
    originalReports: [
      {
        id: "r8",
        trackingId: "DEMO-RX-2026-00108",
        languageCode: "MR",
        languageName: "मराठी",
        description: "दादर पूर्व रेल्वे स्थानकाबाहेरील मुख्य रस्त्यावरील चार स्ट्रीटलाईट्स तीन दिवसांपासून बंद आहेत.",
        submittedAt: "2026-12-16 19:20 IST",
        precomputedSimilarity: 1.0,
      },
    ],
  },
  {
    id: "DEMO-INC-104",
    title: "[Demo] Garbage Accumulation — Bandra West, Mumbai",
    locality: "Bandra West, Mumbai",
    ward: "H/West Ward",
    lat: 19.0596,
    lng: 72.8295,
    department: "Sanitation and Waste Management",
    status: "open",
    priorityLevel: "standard",
    priorityScore: 54,
    uniqueCitizens: 1,
    createdAt: "2026-12-17 06:30 IST",
    updatedAt: "2026-12-17 06:30 IST",
    publicNote: "Awaiting morning solid waste collection route confirmation.",
    originalReports: [
      {
        id: "r9",
        trackingId: "DEMO-RX-2026-00109",
        languageCode: "HI",
        languageName: "हिन्दी",
        description: "बांद्रा पश्चिम में पाली हिल के पास कचरा पेटी पिछले चार दिनों से खाली नहीं की गई है।",
        submittedAt: "2026-12-17 06:30 IST",
        precomputedSimilarity: 1.0,
      },
    ],
  },
  {
    id: "DEMO-INC-105",
    title: "[Demo] Drainage Blockage — Sion, Mumbai",
    locality: "Sion, Mumbai",
    ward: "F/North Ward",
    lat: 19.04,
    lng: 72.862,
    department: "Drainage and Sewage",
    status: "resolved",
    priorityLevel: "high",
    priorityScore: 68,
    uniqueCitizens: 2,
    createdAt: "2026-12-14 11:00 IST",
    updatedAt: "2026-12-15 16:30 IST",
    publicNote: "Desilted stormwater chamber and cleared 40m drainage line near Sion Circle.",
    originalReports: [
      {
        id: "r10",
        trackingId: "DEMO-RX-2026-00110",
        languageCode: "EN",
        languageName: "English",
        description: "Stormwater drain near Sion Circle is blocked with silt causing footpath waterlogging.",
        submittedAt: "2026-12-14 11:00 IST",
        precomputedSimilarity: 1.0,
      },
    ],
  },
];

export const INITIAL_DEMO_LINKS: DemoCrossLink[] = [
  {
    id: "DEMO-LNK-1",
    primaryIncidentId: "DEMO-INC-101",
    primaryDepartment: "Water Supply",
    supportingDepartment: "Roads and Infrastructure",
    connectedIncidentId: "DEMO-INC-102",
    coordinationStatus: "requested",
    hint: "Inspect water main pressure valve before permanent pothole resurfacing (potential overlap, not proven causation).",
  },
];

export const INITIAL_DEMO_RESOLUTIONS: DemoResolution[] = [
  {
    id: "DEMO-RES-1",
    incidentTitle: "[Demo] Drainage Blockage — Sion, Mumbai",
    department: "Drainage and Sewage",
    locality: "Sion, Mumbai",
    actionTaken: "Desilted stormwater chamber and cleared 40m drainage line near Sion Circle.",
    resolvedInHours: 14,
    verifiedByCitizens: true,
    precomputedSimilarity: 0.91,
  },
  {
    id: "DEMO-RES-2",
    incidentTitle: "[Demo] Main Valve Pressure Drop — Powai, Mumbai",
    department: "Water Supply",
    locality: "Powai, Mumbai",
    actionTaken: "Replaced corroded 150mm distribution gate valve and flushed air-lock near IIT main road.",
    resolvedInHours: 9,
    verifiedByCitizens: true,
    precomputedSimilarity: 0.87,
  },
];

export const DEMO_ALERTS: DemoAlert[] = [
  {
    id: "DEMO-ALT-1",
    locality: "Powai, Mumbai",
    department: "Water Supply",
    title: "Elevated Multilingual Reporting Cluster (Powai)",
    detail: "5 reports across EN, HI, MR, GU, and TA consolidated into DEMO-INC-101 within 7 hours.",
    severity: "high",
  },
  {
    id: "DEMO-ALT-2",
    locality: "Powai, Mumbai",
    department: "Roads and Infrastructure",
    title: "Potential Infrastructure Overlap Detected",
    detail: "Road pothole reports (DEMO-INC-102) co-located within 150m of Water Supply fault (DEMO-INC-101).",
    severity: "moderate",
  },
];
