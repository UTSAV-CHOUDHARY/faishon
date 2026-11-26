export type ClubId = 'sarojini' | 'khan-market' | 'connaught';
export type MembershipTierId = 'none' | 'atelier' | 'bespoke' | 'residency';

export function normalizeClubId(raw: unknown): ClubId {
  if (raw === 'sarojini' || raw === 'mayfair') return 'sarojini';
  if (raw === 'khan-market' || raw === 'marylebone') return 'khan-market';
  if (raw === 'connaught' || raw === 'kensington') return 'connaught';
  return 'sarojini';
}

export interface ClubLocation {
  id: ClubId;
  name: string;
  shortName: string;
  address: string;
  postcode: string;
  hours: string;
  phone: string;
  latLng: { lat: number; lng: number };
  latLabel: string;
  mapsQuery: string;
  googleMapsUri: string;
  highlights: string[];
  description: string;
  defaultOccupancy: number;
  defaultMembers: number;
  capacity: number;
}

export interface SpaceItem {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  description: string;
  image: string;
  club: string;
  specs: string[];
}

export interface MembershipTier {
  id: Exclude<MembershipTierId, 'none'>;
  name: string;
  monthlyPrice: number;
  annualMonthlyPrice: number;
  badge?: string;
  featured?: boolean;
  tagline: string;
  features: string[];
  ctaLabel: string;
}

export interface CoachProfile {
  id: string;
  name: string;
  specialty: string;
  credentials: string;
  bio: string;
  clubId: ClubId;
  image: string;
  availability: string[];
}

export interface QuickSessionOption {
  id: string;
  label: string;
  period: 'Morning' | 'Midday' | 'Evening';
  time: string;
  discipline: string;
  studio: string;
  coach: string;
  dropInPrice: number;
}

export interface JournalArticle {
  id: string;
  category: string;
  date: string;
  readTime: string;
  title: string;
  excerpt: string;
  author: string;
  image: string;
  body: string[];
}

export const IMAGES = {
  hero: '/src/assets/images/hero_sanctuary_gym_1795706611864.jpg',
  strengthFloor: '/src/assets/images/space_strength_floor_1795706612025.jpg',
  thermalSuite: '/src/assets/images/space_thermal_suite_1795706612559.jpg',
  reformerAtelier: '/src/assets/images/space_reformer_atelier_1795706612466.jpg',
  coachMarcus: '/src/assets/images/coach_marcus_1795706613087.jpg',
  coachElena: '/src/assets/images/coach_elena_1795706613574.jpg',
  coachDavid: '/src/assets/images/coach_david_1795706614266.jpg',
  coachSophia: '/src/assets/images/coach_sophia_1795706614409.jpg',
};

export const CLUB_LOCATIONS: ClubLocation[] = [
  {
    id: 'sarojini',
    name: 'Sarojini Nagar Market Flagship',
    shortName: 'Sarojini Market',
    address: 'Sarojini Nagar Market, South West Delhi, New Delhi',
    postcode: '110023',
    hours: 'Mon–Fri 05:30–22:00 · Sat–Sun 07:00–20:30',
    phone: '+91 11 4082 0192',
    latLng: { lat: 28.5747, lng: 77.1995 },
    latLabel: '28.5747° N, 77.1995° E',
    mapsQuery: 'Sarojini Nagar Market, New Delhi, Delhi 110023',
    googleMapsUri:
      'https://www.google.com/maps/search/?api=1&query=Sarojini+Nagar+Market%2C+New+Delhi%2C+Delhi+110023',
    highlights: ['Olympic Strength Hall', 'Cedarwood Thermal Suite', 'Private Valet & Kit Laundry'],
    description:
      'Anchored at Sarojini Nagar Market in South Delhi, our flagship pairs triple-height limestone arches and Olympic-grade iron with quiet thermal restoration.',
    defaultOccupancy: 42,
    defaultMembers: 18,
    capacity: 43,
  },
  {
    id: 'khan-market',
    name: 'Khan Market Pavilion',
    shortName: 'Khan Market',
    address: 'Middle Lane, Khan Market, Rabindra Nagar, New Delhi',
    postcode: '110003',
    hours: 'Mon–Fri 06:00–21:30 · Sat–Sun 07:30–20:00',
    phone: '+91 11 4082 0441',
    latLng: { lat: 28.6001, lng: 77.2270 },
    latLabel: '28.6001° N, 77.2270° E',
    mapsQuery: 'Khan Market, New Delhi, Delhi 110003',
    googleMapsUri:
      'https://www.google.com/maps/search/?api=1&query=Khan+Market%2C+New+Delhi%2C+Delhi+110003',
    highlights: ['Reformer & Mobility Atelier', 'VO2 Max Diagnostics Lab', 'Organic Apothecary Bar'],
    description:
      'A serene biomechanics and movement studio overlooking Khan Market designed around spinal longevity, bespoke reformer practice, and metabolic telemetry.',
    defaultOccupancy: 58,
    defaultMembers: 22,
    capacity: 38,
  },
  {
    id: 'connaught',
    name: 'Connaught Place Atelier',
    shortName: 'Connaught Place',
    address: 'Inner Circle, Block B, Connaught Place, New Delhi',
    postcode: '110001',
    hours: 'Mon–Fri 06:00–21:30 · Sat–Sun 07:30–20:00',
    phone: '+91 11 4082 0819',
    latLng: { lat: 28.6315, lng: 77.2167 },
    latLabel: '28.6315° N, 77.2167° E',
    mapsQuery: 'Connaught Place, New Delhi, Delhi 110001',
    googleMapsUri:
      'https://www.google.com/maps/search/?api=1&query=Connaught+Place%2C+New+Delhi%2C+Delhi+110001',
    highlights: ['Hydrotherapy & Cold Plunge', 'Private Conditioning Turf', 'Members Garden Lounge'],
    description:
      'Set within heritage colonnades in Connaught Place, this atelier pairs private coaching bays with mineral contrast pools and natural courtyard light.',
    defaultOccupancy: 34,
    defaultMembers: 12,
    capacity: 35,
  },
];

export const DISCIPLINES = [
  'Strength & Conditioning',
  'Reformer & Mobility',
  'Athletic Recovery & Thermal',
  'Olympic Lifting Technique',
  'Metabolic Longevity',
];

export const TIME_SLOTS = [
  '07:00',
  '08:30',
  '10:30',
  '12:30',
  '17:30',
  '19:00',
];

export const QUICK_SESSIONS: QuickSessionOption[] = [
  {
    id: 'qs-1',
    label: '07:30 · Strength Floor',
    period: 'Morning',
    time: '07:30',
    discipline: 'Strength & Conditioning',
    studio: 'Studio A · Sarojini Market',
    coach: 'Marcus Vance',
    dropInPrice: 100,
  },
  {
    id: 'qs-2',
    label: '12:30 · Reformer Atelier',
    period: 'Midday',
    time: '12:30',
    discipline: 'Reformer & Mobility',
    studio: 'Atelier · Khan Market',
    coach: 'Elena Rostova',
    dropInPrice: 115,
  },
  {
    id: 'qs-3',
    label: '18:30 · Thermal Contrast',
    period: 'Evening',
    time: '18:30',
    discipline: 'Athletic Recovery & Thermal',
    studio: 'Thermal Suite · Sarojini Market',
    coach: 'Sophia Lindqvist',
    dropInPrice: 95,
  },
];

export const SPACES: SpaceItem[] = [
  {
    id: 'strength-floor',
    index: '01',
    title: 'The Private Strength Floor',
    subtitle: 'Fluted Oak & Brushed Bronze',
    description:
      'Custom Eleiko calibrated plates, hand-finished bronze dumbbells, and acoustic-damped oak lifting platforms capped at 12 athletes per hour.',
    image: IMAGES.strengthFloor,
    club: 'Sarojini Nagar Market',
    specs: ['Eleiko Competition Platforms', 'Acoustic Fluted Oak', 'Capped 12 Members/Hr'],
  },
  {
    id: 'thermal-suite',
    index: '02',
    title: 'Therapeutic Recovery & Thermal Suite',
    subtitle: 'Finnish Cedar & Travertine Plunge',
    description:
      '88°C Finnish cedarwood sauna paired with dual 8°C travertine cold plunge basins, infrared red-light alcoves, and eucalyptus steam.',
    image: IMAGES.thermalSuite,
    club: 'Sarojini Market & CP',
    specs: ['88°C Cedar Sauna', '8°C Travertine Plunge', 'Red-Light Recovery'],
  },
  {
    id: 'reformer-atelier',
    index: '03',
    title: 'Reformer & Mobility Atelier',
    subtitle: 'Limestone Arches & Oak Reformers',
    description:
      'Eight bespoke oak and calfskin reformers beneath natural linen drapery for precision postural alignment and joint longevity.',
    image: IMAGES.reformerAtelier,
    club: 'Khan Market Pavilion',
    specs: ['8 Custom Oak Reformers', 'Small-Group 1:4 Ratio', 'Biomechanics Diagnostics'],
  },
  {
    id: 'main-sanctuary',
    index: '04',
    title: 'The Grand Sarojini Hall',
    subtitle: 'Sunlit Architectural Main Floor',
    description:
      'Our centerpiece training hall in Sarojini Nagar Market bathed in south-facing daylight through double-height steel casement arches.',
    image: IMAGES.hero,
    club: 'Sarojini Nagar Market',
    specs: ['6,400 sq ft Sanctuary', 'Zero Wait Equipment', 'Private Concierge Desk'],
  },
];

export const MEMBERSHIP_TIERS: MembershipTier[] = [
  {
    id: 'atelier',
    name: 'ATELIER',
    monthlyPrice: 100,
    annualMonthlyPrice: 85,
    tagline: 'Curated home-club access & restorative classes.',
    features: [
      'Home club access (Sarojini Market, Khan Market, or CP)',
      '4 Signature studio classes per month',
      'Thermal & cold plunge suite access',
      'Quarterly movement & posture screen',
    ],
    ctaLabel: 'Select Atelier',
  },
  {
    id: 'bespoke',
    name: 'BESPOKE',
    monthlyPrice: 250,
    annualMonthlyPrice: 215,
    badge: 'Most Preferred',
    featured: true,
    tagline: 'All-club sanctuary privileges & private coaching cadence.',
    features: [
      'Unlimited access across all 3 New Delhi clubs',
      'Unlimited signature classes & thermal suites',
      '2 Private 1-on-1 master coaching sessions / mo',
      'Dedicated cedar locker & biometric diagnostics',
      'Priority 14-day advance booking window',
    ],
    ctaLabel: 'Join Bespoke',
  },
  {
    id: 'residency',
    name: 'RESIDENCY',
    monthlyPrice: 400,
    annualMonthlyPrice: 350,
    tagline: 'Unrestricted private concierge & dedicated coaching.',
    features: [
      'All Bespoke privileges plus private suite reservations',
      '6 Private 1-on-1 master coaching sessions / mo',
      'Overnight athletic kit laundering & pressing',
      'Private chauffeur arrival & complimentary guest passes',
    ],
    ctaLabel: 'Inquire for Residency',
  },
];

export const MASTER_COACHES: CoachProfile[] = [
  {
    id: 'marcus-vance',
    name: 'Marcus Vance',
    specialty: 'Strength & Olympic Conditioning',
    credentials: '12 yrs · Former Olympic S&C Lead',
    bio: 'Architects progressive strength mesocycles combining velocity-based lifting with resilient joint mechanics.',
    clubId: 'sarojini',
    image: IMAGES.coachMarcus,
    availability: ['07:00', '09:30', '17:30'],
  },
  {
    id: 'elena-rostova',
    name: 'Elena Rostova',
    specialty: 'Biomechanics & Reformer Mastery',
    credentials: '10 yrs · MSc Sports Physiotherapy',
    bio: 'Blends clinical spinal rehabilitation with precision reformer resistance to restore effortless posture and power.',
    clubId: 'khan-market',
    image: IMAGES.coachElena,
    availability: ['08:30', '12:30', '16:00'],
  },
  {
    id: 'david-kim',
    name: 'David Kim',
    specialty: 'Athletic Longevity & Mobility',
    credentials: '9 yrs · Performance Lab Lead',
    bio: 'Specializes in end-range joint capacity, rotational power, and VO2 max longevity protocols for executives and athletes.',
    clubId: 'sarojini',
    image: IMAGES.coachDavid,
    availability: ['07:30', '11:00', '18:30'],
  },
  {
    id: 'sophia-lindqvist',
    name: 'Sophia Lindqvist',
    specialty: 'Metabolic Conditioning & Recovery',
    credentials: '11 yrs · Nordic Endurance Specialist',
    bio: 'Guides threshold aerobic development and deliberate Nordic contrast thermal immersion for nervous system balance.',
    clubId: 'connaught',
    image: IMAGES.coachSophia,
    availability: ['08:00', '13:00', '19:00'],
  },
];

export const JOURNAL_ARTICLES: JournalArticle[] = [
  {
    id: 'architecture-of-calm-strength',
    category: 'Training Philosophy',
    date: 'November 2026',
    readTime: '5 min read',
    title: 'The Architecture of Calm Strength',
    excerpt:
      'Why natural daylight, acoustic restraint, and unhurried floor ratios elevate physical output beyond loud commercial gyms.',
    author: 'Marcus Vance · Head of Strength',
    image: IMAGES.hero,
    body: [
      'Commercial fitness has long confused sensory overload with intensity. Thumping bass, mirrored glare, and crowded racks elevate cortisol before a barbell ever leaves the floor.',
      'At Aura Athletics in Sarojini Nagar Market, every architectural material is chosen to lower baseline nervous system noise. Fluted European oak absorbs ambient clatter, while south-facing casement arches align morning sessions with natural circadian light.',
      'When your environment invites focus rather than distraction, technical precision improves, rest intervals remain disciplined, and heavy compound work becomes a restorative ritual.',
    ],
  },
  {
    id: 'nordic-thermal-contrast-protocol',
    category: 'Recovery Science',
    date: 'November 2026',
    readTime: '4 min read',
    title: 'Contrast Thermal Protocols for Nervous System Reset',
    excerpt:
      'Timing 88°C cedarwood heat and 8°C cold immersion around hypertrophy vs. endurance sessions for optimal adaptation.',
    author: 'Sophia Lindqvist · Recovery Lead',
    image: IMAGES.thermalSuite,
    body: [
      'Deliberate heat and cold exposure are potent physiological levers—yet timing determines whether they amplify or blunt adaptation.',
      'After pure hypertrophy sessions, allow a four-hour window before deep cold immersion so acute inflammatory signaling can complete its remodeling work. Use the cedarwood sauna immediately post-conditioning to boost plasma volume and parasympathetic rebound.',
      'Our Sarojini Nagar Market and Connaught Place thermal suites calibrate water temperature to 8°C and sauna humidity to 22%, offering gentle precision rather than shock.',
    ],
  },
  {
    id: 'reformer-for-strength-athletes',
    category: 'Biomechanics',
    date: 'October 2026',
    readTime: '6 min read',
    title: 'Why Heavy Lifters Belong on the Reformer',
    excerpt:
      'Bridging unilateral stability, eccentric tendon loading, and thoracic rotation to unlock pain-free overhead and squat mechanics.',
    author: 'Elena Rostova · Biomechanics Director',
    image: IMAGES.reformerAtelier,
    body: [
      'Maximal barbell force is only as sustainable as the stabilizing musculature around the hip capsule, ribcage, and scapulae.',
      'Spring-loaded reformer work challenges eccentric deceleration across ranges that sagittal-plane iron rarely isolates. Just one weekly 50-minute atelier session measurably improves ankle dorsiflexion and pelvic control.',
      'In Khan Market, our bespoke oak reformers sit steps from the strength diagnostics bay so coaches adjust resistance curves directly from force-plate readings.',
    ],
  },
  {
    id: 'zone-two-and-vo2-longevity',
    category: 'Longevity',
    date: 'October 2026',
    readTime: '5 min read',
    title: 'Polarized Conditioning: Building a 30-Year Engine',
    excerpt:
      'Pairing conversational Zone 2 aerobic base sessions with brief weekly VO2 max intervals without joint burnout.',
    author: 'David Kim · Performance Lab',
    image: IMAGES.strengthFloor,
    body: [
      'Cardiorespiratory fitness remains one of the strongest predictors of healthspan, yet most busy professionals train exclusively in a fatigued grey zone.',
      'By anchoring two weekly 45-minute Zone 2 blocks with one precise four-minute peak aerobic interval, mitochondrial density and stroke volume climb steadily without compromising strength recovery.',
      'Members receive quarterly lactate-threshold calibration at our Khan Market Performance Lab to keep heart-rate zones exact.',
    ],
  },
];
