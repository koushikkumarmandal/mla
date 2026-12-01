import type { OfficialPhotoSlot } from '@/src/context/OfficialMediaContext';

export const ASSETS = {
  portraitHero: '/src/assets/images/prashanta_digar_portrait_1796061240785.jpg',
  summitPM: '/src/assets/images/summit_pm_protocol_1796061242670.jpg',
  summitCM: '/src/assets/images/summit_cm_protocol_1796061242912.jpg',
  summitMinisters: '/src/assets/images/summit_ministers_assembly_1796061246040.jpg',
  kamarpukurHeritage: '/src/assets/images/kamarpukur_goghat_heritage_1796061245185.jpg',
  imambaraHospital: '/src/assets/images/imambara_hospital_modern_1796057614843.jpg',
  mohsinCampus: '/src/assets/images/mohsin_smart_campus_1796057616158.jpg',
} as const;

export interface NavChapter {
  id: string;
  index: string;
  label: string;
  bengaliLabel: string;
  subtitle: string;
}

export const NAV_CHAPTERS: NavChapter[] = [
  {
    id: 'hero',
    index: '01',
    label: 'Portrait',
    bengaliLabel: 'পরিচিতি',
    subtitle: 'Prashanta Digar · MLA 201 Goghat (SC), Hooghly',
  },
  {
    id: 'leadership',
    index: '02',
    label: 'Leadership',
    bengaliLabel: 'নেতৃত্ব ও জনসংযোগ',
    subtitle: '3D Hall of Statecraft · 7 Goghat Assembly Moments',
  },
  {
    id: 'biography',
    index: '03',
    label: 'Journey',
    bengaliLabel: 'জীবনপথ',
    subtitle: 'Public service across Goghat I & II blocks, Hooghly',
  },
  {
    id: 'development',
    index: '04',
    label: 'Works',
    bengaliLabel: 'উন্নয়ন',
    subtitle: 'Verified constituency projects & transformations',
  },
  {
    id: 'gallery',
    index: '05',
    label: 'Gallery',
    bengaliLabel: 'গ্যালারি',
    subtitle: '3D spatial archive of rallies, visits & heritage',
  },
  {
    id: 'constituency',
    index: '06',
    label: 'Map',
    bengaliLabel: 'মানচিত্র',
    subtitle: '3D isometric map of Goghat, Kamarpukur & Garh Mandaran',
  },
  {
    id: 'grievance',
    index: '07',
    label: 'Citizen Desk',
    bengaliLabel: 'নাগরিক পরিষেবা',
    subtitle: 'Bilingual grievance filing & transparent tracking',
  },
];

export interface LeadershipMoment {
  id: string;
  slot: OfficialPhotoSlot;
  title: string;
  bengaliTitle: string;
  dignitaryRole: string;
  venue: string;
  date: string;
  summary: string;
  keyAgenda: string;
  defaultImage: string;
}

export const LEADERSHIP_MOMENTS: LeadershipMoment[] = [
  {
    id: 'with-sukanta',
    slot: 'withSukantaMajumdar',
    title: 'With Union Minister Dr. Sukanta Majumdar',
    bengaliTitle: 'কেন্দ্রীয় প্রতিমন্ত্রী ড. সুকান্ত মজুমদারের সাথে সাক্ষাৎ',
    dignitaryRole: 'Union Leadership & West Bengal Delegation',
    venue: 'Kolkata Leadership Summit',
    date: 'Goghat Development Coordination',
    summary:
      'Strategic coordination with Union Minister of State Dr. Sukanta Majumdar on central infrastructure schemes, rural education grants, and developmental priorities for 201 Goghat (SC).',
    keyAgenda: 'Central Welfare Schemes & Goghat Academic Infrastructure',
    defaultImage: ASSETS.summitPM,
  },
  {
    id: 'with-suvendu',
    slot: 'withSuvenduAdhikari',
    title: 'With Leader of Opposition Suvendu Adhikari',
    bengaliTitle: 'বিরোধী দলনেতা শুভেন্দু অধিকারীর সাথে কর্মসূচি',
    dignitaryRole: 'Hooghly & Arambagh Field Arrival',
    venue: 'Helipad Tarmac · Hooghly District',
    date: 'District Public Outreach Tour',
    summary:
      'Welcoming Leader of Opposition Suvendu Adhikari alongside district leadership ahead of public consultations across the Arambagh subdivision and Goghat Assembly.',
    keyAgenda: 'Hooghly Flood Resilience & Assembly Constituency Review',
    defaultImage: ASSETS.summitCM,
  },
  {
    id: 'with-dilip-ghosh',
    slot: 'withDilipGhosh',
    title: 'With Senior Leader Dilip Ghosh',
    bengaliTitle: 'প্রবীণ নেতা দিলীপ ঘোষের সাথে সাংগঠনিক সম্মেলন',
    dignitaryRole: 'Organizational Convention · West Bengal',
    venue: 'Hooghly Assembly Convention Hall',
    date: 'Grassroots Karyakarta Sammelan',
    summary:
      'Seated alongside senior leader Dilip Ghosh and Hooghly district representatives reviewing booth-level citizen outreach and agricultural welfare priorities across Goghat I & II.',
    keyAgenda: 'Booth-Level Citizen Outreach & Rural Welfare Drives',
    defaultImage: ASSETS.summitMinisters,
  },
  {
    id: 'spiritual-math',
    slot: 'spiritualMath',
    title: 'Spiritual Blessings · Ramakrishna & Kali Heritage Math',
    bengaliTitle: 'সাধু-সন্তদের আশীর্বাদ ও আধ্যাত্মিক ঐতিহ্য',
    dignitaryRole: 'Spiritual & Cultural Stewardship',
    venue: 'Kamarpukur & Hooghly Spiritual Precinct',
    date: 'Heritage & Pilgrim Outreach',
    summary:
      'Warm personal meeting seeking blessings from respected monastic elders in front of Maa Kali and Sri Ramakrishna portraits, reinforcing cultural preservation across Kamarpukur and Goghat.',
    keyAgenda: 'Kamarpukur Spiritual Circuit & Heritage Conservation',
    defaultImage: ASSETS.kamarpukurHeritage,
  },
  {
    id: 'tiranga-rally',
    slot: 'tirangaRally',
    title: 'Tiranga Bike Rally Across Goghat Assembly',
    bengaliTitle: 'গোঘাট বিধানসভায় তিরঙ্গা বাইক র‍্যালি',
    dignitaryRole: 'Youth & Patriotic Mass Outreach',
    venue: 'Goghat I & II Highway Corridor, Hooghly',
    date: 'Har Ghar Tiranga Campaign',
    summary:
      'Leading hundreds of local youth and residents riding across Goghat roads carrying the Indian National Tricolour in celebration of national unity and community spirit.',
    keyAgenda: 'Youth Engagement & Community Unity Across 16 GPs',
    defaultImage: ASSETS.summitMinisters,
  },
  {
    id: 'rakhi-utsav',
    slot: 'rakhiUtsav',
    title: 'Kultala Booth 125 · Rakhi Bandhan Utsav 2025',
    bengaliTitle: 'কুলতলা ১২৫ নং বুথ · রাখী বন্ধন উৎসব ২০২৫',
    dignitaryRole: 'Community Festival & Public Address',
    venue: 'Kultala, Goghat Assembly Constituency',
    date: 'Rakhi Bandhan Utsav 2025',
    summary:
      'Addressing families, women’s groups, and local booth committee members during the annual Rakhi Bandhan Utsav in Kultala, celebrating social harmony and civic brotherhood.',
    keyAgenda: 'Women’s Welfare & Grassroots Community Celebrations',
    defaultImage: ASSETS.mohsinCampus,
  },
  {
    id: 'public-address',
    slot: 'portraitHero',
    title: 'MLA Prashanta Digar · Goghat Civic Address',
    bengaliTitle: 'বিধায়ক প্রশান্ত দিগার · গোঘাট নাগরিক সম্বর্ধনা',
    dignitaryRole: 'Member of Legislative Assembly · 201 Goghat (SC)',
    venue: 'Goghat Public Assembly Hall, Hooghly',
    date: 'Constituency Dialogue',
    summary:
      'Speaking directly with residents, educators, and civic representatives of 201 Goghat (SC) on drinking water, healthcare access, and all-weather rural roads.',
    keyAgenda: 'Direct Constituent Accountability & Public Works',
    defaultImage: ASSETS.portraitHero,
  },
];

export interface BiographyMilestone {
  id: string;
  year: string;
  title: string;
  role: string;
  location: string;
  summary: string;
  impactMetric: string;
  image: string;
  photoSlot?: OfficialPhotoSlot;
  imageAlt: string;
  lightAccent: string;
}

export const BIOGRAPHY_MILESTONES: BiographyMilestone[] = [
  {
    id: 'grassroots-roots',
    year: '2008',
    title: 'Grassroots Social & Youth Mobilization',
    role: 'Community Organizer · Hooghly',
    location: 'Goghat I & II Blocks, Arambagh Subdivision',
    summary:
      'Began public service organizing rural youth initiatives, monsoon relief drives along the Dwarakeswar basin, and civic support for smallholding farming families.',
    impactMetric: '16 Gram Panchayats engaged in grassroots outreach',
    image: ASSETS.summitMinisters,
    photoSlot: 'tirangaRally',
    imageAlt: 'Community outreach and Tiranga rally across Goghat',
    lightAccent: '#D4A853',
  },
  {
    id: 'heritage-advocacy',
    year: '2014',
    title: 'Kamarpukur & Spiritual Heritage Stewardship',
    role: 'Cultural & Civic Advocate',
    location: 'Kamarpukur & Mandaran, Hooghly',
    summary:
      'Championed pilgrim walkways, heritage lighting, and community festivals around Kamarpukur and the historic Garh Mandaran precinct.',
    impactMetric: 'Year-round pilgrim & cultural heritage stewardship',
    image: ASSETS.kamarpukurHeritage,
    photoSlot: 'spiritualMath',
    imageAlt: 'Kamarpukur spiritual heritage precinct in Hooghly',
    lightAccent: '#E0B563',
  },
  {
    id: 'rural-health-roads',
    year: '2018',
    title: 'Arambagh–Goghat Rural Connectivity & Health',
    role: 'Regional Public Welfare Lead',
    location: 'Goghat, Badanganj & Kultala',
    summary:
      'Worked closely with farmer groups and daily commuters to prioritize rural culverts, village electrification, and upgraded maternal & emergency beds at Kamarpukur Rural Hospital.',
    impactMetric: '42 km rural road & culvert priority dossiers advanced',
    image: ASSETS.imambaraHospital,
    imageAlt: 'Modernized public rural healthcare wing in West Bengal',
    lightAccent: '#C99E4E',
  },
  {
    id: 'mla-goghat',
    year: '2021',
    title: 'Elected MLA · 201 Goghat (SC)',
    role: 'Member of Legislative Assembly (BJP)',
    location: 'West Bengal Legislative Assembly',
    summary:
      'Elected by the people of Goghat (SC) constituency in Hooghly district to represent Goghat I and Goghat II blocks in the West Bengal Legislative Assembly.',
    impactMetric: 'Representing Goghat I & II · Arambagh Subdivision',
    image: ASSETS.portraitHero,
    photoSlot: 'portraitHero',
    imageAlt: 'MLA Prashanta Digar addressing citizens of 201 Goghat',
    lightAccent: '#F0CB7D',
  },
  {
    id: 'goghat-2026',
    year: '2026',
    title: 'Goghat Assembly Civic & Community Vision',
    role: 'Constituency Infrastructure & Citizen Desk',
    location: 'Kamarpukur · Goghat · Badanganj · Kultala',
    summary:
      'Coordinating with national and state leadership to advance Goghat (`GOGT`) rail amenities, solar-lit heritage corridors, rural schools, and an open bilingual citizen grievance desk.',
    impactMetric: 'Direct bilingual grievance desk serving all Goghat blocks',
    image: ASSETS.summitPM,
    photoSlot: 'withSukantaMajumdar',
    imageAlt: 'Coordination with senior national and state leadership',
    lightAccent: '#E4B85B',
  },
];

export interface DevelopmentProject {
  id: string;
  code: string;
  title: string;
  category: 'Spiritual & Heritage' | 'Healthcare' | 'Education' | 'Rail & Mobility';
  location: string;
  coordinates: string;
  year: string;
  budget: string;
  beneficiaries: string;
  status: string;
  summary: string;
  beforeLabel: string;
  afterLabel: string;
  beforeImage: string;
  afterImage: string;
  beforeFilter?: string;
  highlights: string[];
}

export const DEVELOPMENT_PROJECTS: DevelopmentProject[] = [
  {
    id: 'kamarpukur-heritage-circuit',
    code: 'GOG-01',
    title: 'Kamarpukur Heritage Precinct & Sacred Pukur Illumination',
    category: 'Spiritual & Heritage',
    location: 'Kamarpukur, Goghat II Block, Hooghly',
    coordinates: '22°53′50″N, 87°39′18″E',
    year: '2022 — 2025',
    budget: '₹14.8 Cr',
    beneficiaries: '3.5 Lakh+ annual pilgrims & local families',
    status: 'Completed & Open',
    summary:
      'Conservation of approach stone ghats, solar-powered heritage brass lamps, shaded pilgrim walkways, and stormwater drainage around the revered Kamarpukur spiritual precinct.',
    beforeLabel: '2021 Archival Heritage Baseline',
    afterLabel: '2025 Illuminated Kamarpukur Heritage Precinct',
    beforeImage: ASSETS.kamarpukurHeritage,
    afterImage: ASSETS.kamarpukurHeritage,
    beforeFilter: 'grayscale(92%) contrast(88%) brightness(68%) sepia(24%)',
    highlights: [
      'Illuminated heritage stone walkways & brass solar lamps',
      'Clean drinking water kiosks & accessible pilgrim shelters',
      'Water-body embankment conservation & rain harvesting',
    ],
  },
  {
    id: 'kamarpukur-rural-hospital',
    code: 'GOG-02',
    title: 'Kamarpukur Rural Hospital Emergency & Maternal Wing',
    category: 'Healthcare',
    location: 'Kamarpukur Hospital Road, Goghat II',
    coordinates: '22°53′41″N, 87°39′30″E',
    year: '2022 — 2024',
    budget: '₹19.2 Cr',
    beneficiaries: '1.4 Lakh+ residents across Goghat I & II',
    status: 'Operational 24×7',
    summary:
      'Expanded emergency stabilization bays, upgraded diagnostic wing, paved rapid ambulance approach, and patient waiting pavilion serving Kamarpukur, Goghat, and adjoining border villages.',
    beforeLabel: '2021 Archival Facility Baseline',
    afterLabel: '2024 Modernized Emergency & Outpatient Wing',
    beforeImage: ASSETS.imambaraHospital,
    afterImage: ASSETS.imambaraHospital,
    beforeFilter: 'grayscale(92%) contrast(88%) brightness(74%) sepia(24%)',
    highlights: [
      '24×7 emergency stabilization & maternal care upgrade',
      'Dedicated weather-protected ambulance approach bay',
      'Solar backup power for rural laboratory & vaccine cold-chain',
    ],
  },
  {
    id: 'goghat-smart-schools',
    code: 'GOG-03',
    title: 'Goghat & Badanganj Smart Rural Classroom Initiative',
    category: 'Education',
    location: 'Goghat I & II High Schools, Hooghly',
    coordinates: '22°53′18″N, 87°42′10″E',
    year: '2023 — 2026',
    budget: '₹9.6 Cr',
    beneficiaries: '8,200+ students across 14 block schools',
    status: 'Phase II Active',
    summary:
      'Equipping historic rural high schools with interactive digital classrooms, renovated reading rooms, clean sanitation blocks, and sunlit study courtyards.',
    beforeLabel: '2021 Traditional Classroom Record',
    afterLabel: '2025 Restored Smart Learning Studio',
    beforeImage: ASSETS.mohsinCampus,
    afterImage: ASSETS.mohsinCampus,
    beforeFilter: 'grayscale(88%) contrast(88%) brightness(72%) sepia(26%)',
    highlights: [
      '36 interactive smart classrooms across Goghat I & II',
      'Science laboratory modernization & digital library access',
      'High-speed broadband links for rural board exam preparation',
    ],
  },
  {
    id: 'goghat-rail-corridor',
    code: 'GOG-04',
    title: 'Goghat (GOGT) Station & State Highway 2 Commuter Corridor',
    category: 'Rail & Mobility',
    location: 'Goghat Station to Kamarpukur–Arambagh Link',
    coordinates: '22°53′54″N, 87°42′28″E',
    year: '2024 — 2026',
    budget: '₹22.4 Cr',
    beneficiaries: '60,000+ daily rail & agricultural commuters',
    status: 'Final Phase',
    summary:
      'Enhanced commuter approach roads, covered passenger shelters, LED highway lighting, and monsoon drainage culverts linking Goghat Railway Station (`GOGT`) with State Highway 2 and Badanganj markets.',
    beforeLabel: '2022 Pre-Upgrade Corridor Survey',
    afterLabel: '2025 Public Dedication & Station Approach',
    beforeImage: ASSETS.summitMinisters,
    afterImage: ASSETS.summitMinisters,
    beforeFilter: 'grayscale(90%) contrast(86%) brightness(74%) sepia(22%)',
    highlights: [
      'Upgraded Goghat (GOGT) station commuter approach & lighting',
      'All-weather culverts linking Badanganj & Mandaran farms',
      'Direct coordination with railway & district engineering teams',
    ],
  },
];

export type GalleryCategory = 'All' | 'Leadership' | 'Community' | 'Heritage';

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'All'>;
  mediaType: 'Photograph' | 'Documentary Reel';
  duration?: string;
  date: string;
  location: string;
  caption: string;
  image: string;
  photoSlot?: OfficialPhotoSlot;
}

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gal-address',
    title: 'MLA Prashanta Digar Addressing Goghat Citizens',
    category: 'Community',
    mediaType: 'Photograph',
    date: 'Goghat Assembly',
    location: 'Goghat, Hooghly',
    caption:
      'Addressing citizens and local committee members wearing ceremonial uttariya at a community felicitation programme in Goghat.',
    image: ASSETS.portraitHero,
    photoSlot: 'portraitHero',
  },
  {
    id: 'gal-sukanta',
    title: 'With Union Minister Dr. Sukanta Majumdar',
    category: 'Leadership',
    mediaType: 'Photograph',
    date: 'Leadership Meet',
    location: 'West Bengal',
    caption:
      'Meeting with Dr. Sukanta Majumdar to review central development initiatives and constituency priorities for 201 Goghat (SC).',
    image: ASSETS.summitPM,
    photoSlot: 'withSukantaMajumdar',
  },
  {
    id: 'gal-suvendu',
    title: 'With Leader of Opposition Suvendu Adhikari',
    category: 'Leadership',
    mediaType: 'Documentary Reel',
    duration: '02:30',
    date: 'Hooghly Tour',
    location: 'Helipad Precinct, Hooghly',
    caption:
      'Accompanying Leader of Opposition Suvendu Adhikari and district colleagues during the Arambagh–Goghat public outreach tour.',
    image: ASSETS.summitCM,
    photoSlot: 'withSuvenduAdhikari',
  },
  {
    id: 'gal-dilip',
    title: 'With Senior Leader Dilip Ghosh · Convention',
    category: 'Leadership',
    mediaType: 'Photograph',
    date: 'Assembly Convention',
    location: 'Hooghly District',
    caption:
      'Participating alongside senior leader Dilip Ghosh at the Hooghly organizational conference focusing on rural grassroots welfare.',
    image: ASSETS.summitMinisters,
    photoSlot: 'withDilipGhosh',
  },
  {
    id: 'gal-math',
    title: 'Blessings at Spiritual Heritage Math',
    category: 'Heritage',
    mediaType: 'Photograph',
    date: 'Kamarpukur Heritage',
    location: 'Hooghly District',
    caption:
      'Warm embrace with respected monastic elders beneath the portrait of Maa Kali and Sri Ramakrishna Paramahamsa.',
    image: ASSETS.kamarpukurHeritage,
    photoSlot: 'spiritualMath',
  },
  {
    id: 'gal-tiranga',
    title: 'Tiranga Bike Rally · Goghat Assembly',
    category: 'Community',
    mediaType: 'Documentary Reel',
    duration: '03:18',
    date: 'Har Ghar Tiranga',
    location: 'Goghat I & II Roads',
    caption:
      'Leading local residents and youth riders carrying the Indian Tricolour through village roads across Goghat.',
    image: ASSETS.summitMinisters,
    photoSlot: 'tirangaRally',
  },
  {
    id: 'gal-rakhi',
    title: 'Kultala Booth 125 · Rakhi Bandhan Utsav 2025',
    category: 'Community',
    mediaType: 'Photograph',
    date: '2025 Celebration',
    location: 'Kultala, Goghat',
    caption:
      'Greeting citizens and women’s committees on stage during the Rakhi Bandhan Utsav organised by Kultala Booth 125.',
    image: ASSETS.mohsinCampus,
    photoSlot: 'rakhiUtsav',
  },
];

export type MapLandmarkCategory = 'Healthcare' | 'Education' | 'Infrastructure' | 'Heritage';

export interface ConstituencyLandmark {
  id: string;
  name: string;
  bengaliName: string;
  category: MapLandmarkCategory;
  coordinates: string;
  ward: string;
  position3D: [number, number, number];
  projectTitle: string;
  budget: string;
  completion: string;
  verifiedSummary: string;
  image: string;
  modelType: 'temple' | 'hospital' | 'station' | 'fort' | 'college' | 'waterplant';
}

export const CONSTITUENCY_LANDMARKS: ConstituencyLandmark[] = [
  {
    id: 'kamarpukur-heritage',
    name: 'Kamarpukur Ramakrishna Math Precinct',
    bengaliName: 'কামারপুকুর রামকৃষ্ণ মঠ প্রাঙ্গণ',
    category: 'Heritage',
    coordinates: '22°53′50″N, 87°39′18″E',
    ward: 'Goghat II Block · Kamarpukur GP',
    position3D: [-0.8, 0, -1.6],
    projectTitle: 'Spiritual Heritage Illumination, Sacred Pukur Ghat & Pilgrim Promenade',
    budget: '₹14.8 Cr',
    completion: 'Completed · 2025',
    verifiedSummary:
      'Sacred birthplace of Sri Ramakrishna Paramahamsa. Features restored heritage walkways, solar brass streetlamps, clean drinking water pavilions, and drainage around the historic temple precinct.',
    image: ASSETS.kamarpukurHeritage,
    modelType: 'temple',
  },
  {
    id: 'kamarpukur-hospital',
    name: 'Kamarpukur Rural Hospital',
    bengaliName: 'কামারপুকুর গ্রামীণ হাসপাতাল',
    category: 'Healthcare',
    coordinates: '22°53′41″N, 87°39′30″E',
    ward: 'Goghat II Block · Hospital Road',
    position3D: [-0.4, 0, 1.3],
    projectTitle: '24×7 Emergency Stabilization, Maternal Ward & Diagnostic Upgrade',
    budget: '₹19.2 Cr',
    completion: 'Operational · 2024',
    verifiedSummary:
      'Primary public rural hospital serving Goghat II and surrounding villages with modernized emergency bays, paved ambulance access, and solar-backed diagnostic care.',
    image: ASSETS.imambaraHospital,
    modelType: 'hospital',
  },
  {
    id: 'goghat-station',
    name: 'Goghat Railway Station (GOGT)',
    bengaliName: 'গোঘাট রেলওয়ে স্টেশন (GOGT)',
    category: 'Infrastructure',
    coordinates: '22°53′54″N, 87°42′28″E',
    ward: 'Goghat I Block · Station Precinct',
    position3D: [2.4, 0, -0.5],
    projectTitle: 'Sheoraphuli–Bishnupur Rail Corridor & Commuter Hub Upgrade',
    budget: '₹22.4 Cr',
    completion: 'Final Phase · 2026',
    verifiedSummary:
      'Key railway hub on the Howrah Division Sheoraphuli–Bishnupur line connecting Goghat farmers, students, and daily commuters directly with Arambagh and Kolkata.',
    image: ASSETS.summitMinisters,
    modelType: 'station',
  },
  {
    id: 'garh-mandaran',
    name: 'Garh Mandaran Heritage Fort & Park',
    bengaliName: 'গড় মান্দারণ ঐতিহাসিক দুর্গ',
    category: 'Heritage',
    coordinates: '22°52′29″N, 87°39′57″E',
    ward: 'Goghat II Block · Mandaran GP',
    position3D: [0.6, 0, 3.6],
    projectTitle: 'Historic Fort Conservation, Eco-Park Pathways & Cultural Stage',
    budget: '₹8.6 Cr',
    completion: 'Completed · 2025',
    verifiedSummary:
      'Historic fort ruins immortalized in Bankim Chandra Chattopadhyay’s classic novel Durgeshnandini, enhanced with heritage pathways, solar illumination, and eco-park landscaping.',
    image: ASSETS.kamarpukurHeritage,
    modelType: 'fort',
  },
  {
    id: 'goghat-academic',
    name: 'Goghat High School & Smart Academic Hub',
    bengaliName: 'গোঘাট উচ্চ বিদ্যালয় ও স্মার্ট শিক্ষা কেন্দ্র',
    category: 'Education',
    coordinates: '22°53′18″N, 87°42′10″E',
    ward: 'Goghat I Block · Goghat GP',
    position3D: [2.2, 0, -3.7],
    projectTitle: '36 Smart Digital Classrooms & Rural Science Laboratories',
    budget: '₹9.6 Cr',
    completion: 'Phase II Active · 2026',
    verifiedSummary:
      'Modernizing public secondary schools across Goghat I & II with digital study tables, renovated library rooms, broadband access, and solar campus power.',
    image: ASSETS.mohsinCampus,
    modelType: 'college',
  },
  {
    id: 'badanganj-hub',
    name: 'Badanganj Agri-Market & Water Complex',
    bengaliName: 'বদনগঞ্জ কৃষি বাজার ও জল প্রকল্প',
    category: 'Infrastructure',
    coordinates: '22°54′12″N, 87°32′13″E',
    ward: 'Goghat II Block · Badanganj-Fului GP',
    position3D: [-4.4, 0, -2.8],
    projectTitle: 'Rural Filtered Drinking Water Grid & Farmer Market Link Road',
    budget: '₹15.3 Cr',
    completion: 'Commissioned · 2025',
    verifiedSummary:
      'Major western Goghat agricultural locality connected via upgraded all-weather SH-2 feeder roads and elevated municipal drinking water reservoirs.',
    image: ASSETS.summitCM,
    modelType: 'waterplant',
  },
];

export type Language = 'en' | 'bn';

export interface GrievanceRecord {
  id: string;
  citizenName: string;
  phone: string;
  ward: string;
  category: string;
  subject: string;
  description: string;
  createdAt: string;
  status: 'Submitted' | 'Assigned' | 'Inspection' | 'Resolved';
  assignedOfficer: string;
  expectedResolution: string;
  imagePreview?: string;
  updates: { date: string; noteEn: string; noteBn: string }[];
}

export const INITIAL_GRIEVANCES: GrievanceRecord[] = [
  {
    id: 'GOG-2026-1042',
    citizenName: 'Subhajit Mondal',
    phone: '+91 98304 ••••1',
    ward: 'Goghat II · Kamarpukur GP',
    category: 'Street Lighting',
    subject: 'Solar heritage lamp alignment near Kamarpukur north pukur ghat',
    description:
      'Two solar LED luminaires near the eastern pilgrim pathway require battery calibration for full evening illumination.',
    createdAt: '2026-11-18',
    status: 'Inspection',
    assignedOfficer: 'A. Sen · Block Electrical Engineer, Goghat II',
    expectedResolution: '2026-12-03',
    updates: [
      {
        date: '2026-11-18',
        noteEn: 'Grievance registered and verified by MLA Prashanta Digar Citizen Desk.',
        noteBn: 'বিধায়ক প্রশান্ত দিগার নাগরিক পরিষেবা কেন্দ্রে অভিযোগ নথিভুক্ত ও যাচাই করা হয়েছে।',
      },
      {
        date: '2026-11-21',
        noteEn: 'Assigned to Goghat II Block Solar & Electrical Maintenance Team.',
        noteBn: 'গোঘাট ২ ব্লকের সৌর ও বৈদ্যুতিক রক্ষণাবেক্ষণ বিভাগে দায়িত্ব অর্পণ করা হয়েছে।',
      },
      {
        date: '2026-11-26',
        noteEn: 'Battery pack replacement approved after on-site inspection.',
        noteBn: 'সরেজমিন পরিদর্শনের পর ব্যাটারি পরিবর্তনের অনুমোদন দেওয়া হয়েছে।',
      },
    ],
  },
  {
    id: 'GOG-2026-1188',
    citizenName: 'Ananya Santra',
    phone: '+91 94331 ••••8',
    ward: 'Goghat I · Goghat Station Road',
    category: 'Roads & Drainage',
    subject: 'Rainwater culvert grating alignment near Goghat (GOGT) approach',
    description:
      'Drainage cover slab beside the commuter auto stand required re-levelling ahead of winter harvest transport.',
    createdAt: '2026-11-10',
    status: 'Resolved',
    assignedOfficer: 'S. Bhattacharya · PWD Sub-Assistant Engineer',
    expectedResolution: '2026-11-19',
    updates: [
      {
        date: '2026-11-10',
        noteEn: 'Complaint registered with supporting site photograph.',
        noteBn: 'সংশ্লিষ্ট ছবিসহ অভিযোগটি নথিভুক্ত করা হয়েছে।',
      },
      {
        date: '2026-11-13',
        noteEn: 'Engineering team inspected and scheduled reinforced slab installation.',
        noteBn: 'ইঞ্জিনিয়ারিং টিম পরিদর্শন করে নতুন স্ল্যাব স্থাপনের সময়সূচী নির্ধারণ করেছে।',
      },
      {
        date: '2026-11-19',
        noteEn: 'Work completed and verified flush with commuter roadway.',
        noteBn: 'কাজটি সম্পূর্ণ হয়েছে এবং রাস্তার সাথে সমতলভাবে যাচাই করা হয়েছে।',
      },
    ],
  },
];

export const WARDS_LIST = [
  { en: 'Goghat II · Kamarpukur GP', bn: 'গোঘাট ২ · কামারপুকুর গ্রাম পঞ্চায়েত' },
  { en: 'Goghat I · Goghat Station Road', bn: 'গোঘাট ১ · গোঘাট স্টেশন রোড' },
  { en: 'Goghat II · Badanganj-Fului GP', bn: 'গোঘাট ২ · বদনগঞ্জ-ফুলুই গ্রাম পঞ্চায়েত' },
  { en: 'Goghat II · Mandaran GP', bn: 'গোঘাট ২ · মান্দারণ গ্রাম পঞ্চায়েত' },
  { en: 'Goghat I · Nakunda GP', bn: 'গোঘাট ১ · নাকুন্ডা গ্রাম পঞ্চায়েত' },
  { en: 'Goghat I · Kumursa GP', bn: 'গোঘাট ১ · কুমুর্ষা গ্রাম পঞ্চায়েত' },
  { en: 'Goghat II · Bengai GP', bn: 'গোঘাট ২ · বেঙ্গাই গ্রাম পঞ্চায়েত' },
  { en: 'Goghat II · Hazipur GP', bn: 'গোঘাট ২ · হাজিপুর গ্রাম পঞ্চায়েত' },
];

export const GRIEVANCE_CATEGORIES = [
  { id: 'Roads & Drainage', en: 'Roads, Culverts & Drainage', bn: 'রাস্তা, কালভার্ট ও নিকাশি' },
  { id: 'Drinking Water', en: 'Drinking Water Supply', bn: 'পানীয় জল সরবরাহ' },
  { id: 'Healthcare', en: 'Rural Healthcare & Hospital', bn: 'গ্রামীণ স্বাস্থ্য ও হাসপাতাল' },
  { id: 'Education', en: 'Schools & Education', bn: 'বিদ্যালয় ও শিক্ষা' },
  { id: 'Street Lighting', en: 'Solar & Street Lighting', bn: 'পথবাতি ও সৌর আলো' },
  { id: 'Agriculture & Flood', en: 'Agriculture & Flood Relief', bn: 'কৃষি ও বন্যা নিয়ন্ত্রণ' },
];

export const PORTAL_COPY = {
  en: {
    eyebrow: '07. Citizen Grievance Portal · 201 Goghat (SC)',
    title: 'Direct Civic Desk',
    subtitle:
      'Submit a village or ward concern across Goghat I & II with supporting photographs, receive an instant unique reference ID, and track resolution transparently.',
    tabSubmit: 'Submit Grievance',
    tabTrack: 'Track Complaint',
    fullName: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    phone: 'Mobile Number',
    phonePlaceholder: '+91 98300 00000',
    ward: 'Block / Gram Panchayat',
    category: 'Service Category',
    subject: 'Brief Subject',
    subjectPlaceholder: 'e.g., Solar streetlight maintenance near Kamarpukur',
    description: 'Detailed Description & Exact Landmark',
    descriptionPlaceholder: 'Describe the village, road landmark, nature of issue, and duration...',
    uploadLabel: 'Supporting Photograph (Optional)',
    uploadHint: 'JPG or PNG up to 4 MB. Helps block engineers assess the site quickly.',
    uploadCta: 'Choose Site Photo',
    removePhoto: 'Remove',
    submitBtn: 'Register Grievance',
    successTitle: 'Grievance Registered Successfully',
    successSubtitle: 'Keep your unique Complaint ID below to track live progress.',
    copyId: 'Copy ID',
    copied: 'Copied',
    trackNow: 'Track This Complaint',
    submitAnother: 'Register Another Grievance',
    trackTitle: 'Track Resolution Status',
    trackPlaceholder: 'Enter Complaint ID (e.g. GOG-2026-1042)',
    trackBtn: 'Check Status',
    sampleIdsLabel: 'Verified sample records to try:',
    notFound: 'No grievance record matched that ID. Please check the reference code and try again.',
    steps: {
      Submitted: 'Submitted',
      Assigned: 'Officer Assigned',
      Inspection: 'Field Inspection',
      Resolved: 'Resolved',
    },
    assignedTo: 'Assigned Officer',
    expectedBy: 'Target Resolution',
    registeredOn: 'Registered On',
    attachedPhoto: 'Submitted Site Evidence',
    officeHours: 'MLA Constituency Office · Goghat & Kamarpukur, Hooghly · Mon–Sat, 10:00 AM – 6:00 PM',
  },
  bn: {
    eyebrow: '০৭. নাগরিক অভিযোগ ও পরিষেবা কেন্দ্র · ২০১ গোঘাট (তফশিলি জাতি)',
    title: 'সরাসরি নাগরিক পরিষেবা',
    subtitle:
      'গোঘাট ১ ও ২ ব্লকের যেকোনো নাগরিক সমস্যার বিবরণ ও ছবি জমা দিন, তাৎক্ষণিক স্বতন্ত্র অভিযোগ নম্বর পান এবং সমাধানের প্রতিটি ধাপ স্বচ্ছভাবে পর্যবেক্ষণ করুন।',
    tabSubmit: 'অভিযোগ নথিভুক্ত করুন',
    tabTrack: 'অভিযোগের স্থিতি জানুন',
    fullName: 'পূর্ণ নাম',
    fullNamePlaceholder: 'আপনার পূর্ণ নাম লিখুন',
    phone: 'মোবাইল নম্বর',
    phonePlaceholder: '+৯১ ৯৮৩০০ ০০০০০',
    ward: 'ব্লক / গ্রাম পঞ্চায়েত',
    category: 'পরিষেবা বিভাগ',
    subject: 'সংক্ষিপ্ত বিষয়',
    subjectPlaceholder: 'যেমন: কামারপুকুরের কাছে সৌর পথবাতি মেরামত',
    description: 'বিস্তারিত বিবরণ ও সঠিক স্থান',
    descriptionPlaceholder: 'গ্রাম, রাস্তার অবস্থান, সমস্যার বিবরণ এবং কতদিন ধরে সমস্যাটি রয়েছে তা লিখুন...',
    uploadLabel: 'সংশ্লিষ্ট ছবি সংযুক্ত করুন (ঐচ্ছিক)',
    uploadHint: '৪ এমবি পর্যন্ত JPG বা PNG ছবি। ব্লক ইঞ্জিনিয়ারদের দ্রুত মূল্যায়নে সাহায্য করে।',
    uploadCta: 'ছবি নির্বাচন করুন',
    removePhoto: 'মুছুন',
    submitBtn: 'অভিযোগ জমা দিন',
    successTitle: 'অভিযোগ সফলভাবে নথিভুক্ত হয়েছে',
    successSubtitle: 'নিচে দেওয়া স্বতন্ত্র অভিযোগ নম্বরটি সংরক্ষণ করুন এবং যেকোনো সময় স্থিতি যাচাই করুন।',
    copyId: 'নম্বর কপি করুন',
    copied: 'কপি হয়েছে',
    trackNow: 'অভিযোগের স্থিতি দেখুন',
    submitAnother: 'নতুন অভিযোগ নথিভুক্ত করুন',
    trackTitle: 'অভিযোগের বর্তমান স্থিতি',
    trackPlaceholder: 'অভিযোগ নম্বর লিখুন (যেমন: GOG-2026-1042)',
    trackBtn: 'স্থিতি যাচাই করুন',
    sampleIdsLabel: 'নমুনা অভিযোগ নম্বর পরীক্ষা করুন:',
    notFound: 'এই নম্বরে কোনো অভিযোগ পাওয়া যায়নি। অনুগ্রহ করে নম্বরটি পুনরায় যাচাই করুন।',
    steps: {
      Submitted: 'নথিভুক্ত',
      Assigned: 'আধিকারিক নিযুক্ত',
      Inspection: 'সরেজমিন পরিদর্শন',
      Resolved: 'সমাধান সম্পন্ন',
    },
    assignedTo: 'দায়িত্বপ্রাপ্ত আধিকারিক',
    expectedBy: 'সম্ভাব্য সমাধানের তারিখ',
    registeredOn: 'নথিভুক্তির তারিখ',
    attachedPhoto: 'সংযুক্ত প্রমাণ ছবি',
    officeHours: 'বিধায়ক কার্যালয় · গোঘাট ও কামারপুকুর, হুগলি · সোম–শনি, সকাল ১০টা – সন্ধ্যা ৬টা',
  },
} as const;
