import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  ExternalLink,
  MapPin,
  Maximize2,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  CLUB_LOCATIONS,
  ClubId,
  DISCIPLINES,
  IMAGES,
  MASTER_COACHES,
  MEMBERSHIP_TIERS,
  MembershipTierId,
  QUICK_SESSIONS,
  SPACES,
  TIME_SLOTS,
} from '../data/clubData';
import { useAuth } from '../context/AuthContext';
import { ThreeDTiltCard } from '../components/ThreeDTiltCard';
import { AppRoute } from '../components/Navbar';

interface HomePageProps {
  onNavigate: (route: AppRoute) => void;
  onOpenBooking: (opts: {
    bookingType: 'class' | 'tour' | 'consultation';
    clubId?: ClubId;
    discipline?: string;
    coachName?: string;
    dateStr?: string;
    timeSlot?: string;
  }) => void;
  onOpenAiConsultation: () => void;
  selectedClubId: ClubId;
  onSelectClub: (id: ClubId) => void;
}

function getTomorrowStr() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export const HomePage: React.FC<HomePageProps> = ({
  onNavigate,
  onOpenBooking,
  onOpenAiConsultation,
  selectedClubId,
  onSelectClub,
}) => {
  const { occupancy, profile, updateMembershipTier } = useAuth();

  // Instant Class Booking Widget state
  const [heroDiscipline, setHeroDiscipline] = useState(DISCIPLINES[0]);
  const [heroDate, setHeroDate] = useState(getTomorrowStr());
  const [heroTime, setHeroTime] = useState(TIME_SLOTS[0]);

  // Quick Class Booking card state
  const [quickPeriod, setQuickPeriod] = useState<'Morning' | 'Midday' | 'Evening'>('Morning');
  const currentQuickSession =
    QUICK_SESSIONS.find((s) => s.period === quickPeriod) || QUICK_SESSIONS[0];

  // Spaces Showcase Video & Carousel state
  const [isPlayingFilm, setIsPlayingFilm] = useState(false);
  const [filmMuted, setFilmMuted] = useState(true);
  const [filmProgress, setFilmProgress] = useState(28); // 0..100
  const [spaceIndex, setSpaceIndex] = useState(0);

  // Membership cadence state
  const [annualBilling, setAnnualBilling] = useState(false);

  // Animate film preview progress when playing
  useEffect(() => {
    if (!isPlayingFilm) return;
    const timer = setInterval(() => {
      setFilmProgress((prev) => (prev >= 100 ? 0 : prev + 1));
    }, 350);
    return () => clearInterval(timer);
  }, [isPlayingFilm]);

  const currentClub =
    CLUB_LOCATIONS.find((c) => c.id === selectedClubId) || CLUB_LOCATIONS[0];
  const currentOccupancy = occupancy[selectedClubId] || occupancy.sarojini;
  const gaugeRadius = 24;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius;
  const gaugeOffset =
    gaugeCircumference - (currentOccupancy.percentage / 100) * gaugeCircumference;

  const visibleSpaces = [
    SPACES[spaceIndex % SPACES.length],
    SPACES[(spaceIndex + 1) % SPACES.length],
  ];

  const filmSeconds = Math.round((filmProgress / 100) * 140);
  const filmMins = String(Math.floor(filmSeconds / 60)).padStart(2, '0');
  const filmSecs = String(filmSeconds % 60).padStart(2, '0');

  const filmSlide = SPACES[Math.floor((filmProgress / 100) * SPACES.length) % SPACES.length];

  const handleSelectTier = (tierId: Exclude<MembershipTierId, 'none'>) => {
    void updateMembershipTier(tierId);
  };

  return (
    <div className="space-y-14 sm:space-y-20 pb-8">
      {/* 1. HERO SECTION */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Left Column: Editorial Headline + Instant Booking Widget */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-3">
                THE ART OF REFINEMENT
              </p>
              <h1
                className="font-serif text-[#14291E] font-medium leading-[1.04] tracking-[-0.015em] mb-4"
                style={{ fontSize: 'clamp(2.35rem, 4.1vw, 3.6rem)', textWrap: 'balance' }}
              >
                Bespoke Athletic Sanctuary for the Discerning Few.
              </h1>
              <p className="text-sm sm:text-[15px] text-[#5C584F] leading-relaxed max-w-md">
                Tailored movement, Olympic grade equipment, and private recovery suites. Experience a dedicated approach to performance.
              </p>
            </div>

            {/* Instant Class Booking & Location Floating Card */}
            <ThreeDTiltCard intensity={3.5}>
              <div className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-xl p-4 sm:p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <p className="text-xs font-semibold text-[#14291E]">
                    Instant Class Booking & Location
                  </p>
                  <span className="text-[11px] text-[#6A655C] tabular-nums">
                    {currentOccupancy.status}
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-3">
                  <div>
                    <label htmlFor="hero-club" className="block text-[10px] uppercase tracking-wider text-[#7A7469] mb-1">
                      Select Club
                    </label>
                    <select
                      id="hero-club"
                      value={selectedClubId}
                      onChange={(e) => onSelectClub(e.target.value as ClubId)}
                      className="w-full px-2.5 py-2 bg-[#F4EFE6] border border-[#DDD5C5] rounded-lg text-xs text-[#1A1D19] focus:outline-none focus:border-[#14291E]"
                    >
                      {CLUB_LOCATIONS.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.shortName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="hero-discipline" className="block text-[10px] uppercase tracking-wider text-[#7A7469] mb-1">
                      Discipline
                    </label>
                    <select
                      id="hero-discipline"
                      value={heroDiscipline}
                      onChange={(e) => setHeroDiscipline(e.target.value)}
                      className="w-full px-2.5 py-2 bg-[#F4EFE6] border border-[#DDD5C5] rounded-lg text-xs text-[#1A1D19] focus:outline-none focus:border-[#14291E]"
                    >
                      {DISCIPLINES.map((d) => (
                        <option key={d} value={d}>
                          {d}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="hero-time" className="block text-[10px] uppercase tracking-wider text-[#7A7469] mb-1">
                      Date / Time
                    </label>
                    <div className="flex gap-1">
                      <input
                        id="hero-time"
                        type="date"
                        value={heroDate}
                        min={new Date().toISOString().split('T')[0]}
                        onChange={(e) => setHeroDate(e.target.value)}
                        className="w-full min-w-0 px-2 py-2 bg-[#F4EFE6] border border-[#DDD5C5] rounded-lg text-[11px] text-[#1A1D19] tabular-nums focus:outline-none focus:border-[#14291E]"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 pt-1">
                  <div className="flex items-center gap-1.5 overflow-x-auto">
                    {TIME_SLOTS.slice(0, 3).map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setHeroTime(slot)}
                        className={`px-2.5 py-1 rounded text-[11px] tabular-nums transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          heroTime === slot
                            ? 'bg-[#14291E] text-[#F4EFE6]'
                            : 'bg-[#EFE9DD] text-[#5C584F] hover:text-[#14291E]'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      onOpenBooking({
                        bookingType: 'class',
                        clubId: selectedClubId,
                        discipline: heroDiscipline,
                        dateStr: heroDate,
                        timeSlot: heroTime,
                      })
                    }
                    className="px-4 py-2 bg-[#14291E] text-[#F4EFE6] text-xs font-medium rounded-lg hover:bg-[#1E3B2C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Book Session
                  </button>
                </div>
                <div className="flex items-center justify-between gap-2 pt-3 mt-3 border-t border-[#EAE3D5]">
                  <a
                    href={currentClub.googleMapsUri}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#14291E] hover:underline underline-offset-2"
                  >
                    <MapPin className="w-3.5 h-3.5 shrink-0" />
                    <span>{currentClub.address}</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                </div>
              </div>
            </ThreeDTiltCard>
          </div>

          {/* Right Column: Hero Architectural Sanctuary Image with 3D Floated Depth */}
          <div className="lg:col-span-7">
            <ThreeDTiltCard intensity={4} floatSlow className="h-full">
              <div className="relative h-[300px] sm:h-[400px] lg:h-full min-h-[380px] rounded-2xl overflow-hidden border border-[#DCD4C6] bg-[#DDD5C5] shadow-md">
                <img
                  src={IMAGES.hero}
                  alt="Sunlit Sarojini Nagar Market New Delhi athletic sanctuary with arched windows and Olympic strength equipment"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101D16]/45 via-transparent to-transparent" />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-[#FAF8F4]">
                  <div>
                    <a
                      href={CLUB_LOCATIONS[0].googleMapsUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[10px] uppercase tracking-[0.2em] text-[#E3DCCF] hover:text-white hover:underline underline-offset-2"
                    >
                      <MapPin className="w-3 h-3" />
                      <span>Sarojini Nagar Market · New Delhi</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                    <p className="font-serif text-xl sm:text-2xl">
                      The Grand Sarojini Training Hall
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/club')}
                    className="px-3.5 py-1.5 rounded-lg bg-[#FAF8F4]/90 text-[#14291E] text-xs font-medium hover:bg-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Explore Spaces
                  </button>
                </div>
              </div>
            </ThreeDTiltCard>
          </div>
        </div>

        {/* 2. THREE-COLUMN LIVE CLUB INTELLIGENCE STRIP */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
          {/* Card 1: Live Club Occupancy */}
          <ThreeDTiltCard intensity={3}>
            <div className="h-full bg-[#FAF8F4] border border-[#E1D9CA] rounded-xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-3">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#6A655C] font-semibold">
                  LIVE CLUB OCCUPANCY
                </p>
                <select
                  aria-label="Select club for live occupancy"
                  value={selectedClubId}
                  onChange={(e) => onSelectClub(e.target.value as ClubId)}
                  className="text-[11px] bg-[#EFE9DD] text-[#14291E] px-2 py-0.5 rounded border border-[#DDD5C5] cursor-pointer"
                >
                  {CLUB_LOCATIONS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.shortName}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-4">
                <div className="relative w-16 h-16 shrink-0">
                  <svg className="w-16 h-16 -rotate-90" viewBox="0 0 60 60">
                    <circle
                      cx="30"
                      cy="30"
                      r={gaugeRadius}
                      fill="none"
                      stroke="#E6DFD2"
                      strokeWidth="5"
                    />
                    <circle
                      cx="30"
                      cy="30"
                      r={gaugeRadius}
                      fill="none"
                      stroke="#14291E"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeDasharray={gaugeCircumference}
                      strokeDashoffset={gaugeOffset}
                      className="transition-all duration-500"
                    />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-[#14291E] tabular-nums">
                    {currentOccupancy.percentage}%
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-[#1A1D19]">
                    {currentOccupancy.status}
                  </p>
                  <p className="text-xs text-[#5C584F] tabular-nums mt-0.5">
                    {currentOccupancy.activeMembers} of {currentOccupancy.capacity} athletes on floor
                  </p>
                  <p className="text-[11px] text-[#7A7469] mt-1">
                    Zero-wait Olympic racks available now
                  </p>
                </div>
              </div>
            </div>
          </ThreeDTiltCard>

          {/* Card 2: Quick Class Booking (Curated Time Discovery) */}
          <ThreeDTiltCard intensity={3}>
            <div className="h-full bg-[#FAF8F4] border border-[#E1D9CA] rounded-xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-3">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#6A655C] font-semibold">
                  QUICK CLASS BOOKING
                </p>
                <span className="text-[11px] text-[#14291E] font-medium tabular-nums">
                  ₹{currentQuickSession.dropInPrice} / drop-in
                </span>
              </div>

              <div className="flex items-center gap-1 p-1 bg-[#EFE9DD] rounded-lg mb-3">
                {(['Morning', 'Midday', 'Evening'] as const).map((period) => (
                  <button
                    key={period}
                    type="button"
                    onClick={() => setQuickPeriod(period)}
                    className={`flex-1 py-1 text-[11px] font-medium rounded-md transition-colors cursor-pointer ${
                      quickPeriod === period
                        ? 'bg-[#FAF8F4] text-[#14291E] shadow-xs'
                        : 'text-[#6A655C] hover:text-[#14291E]'
                    }`}
                  >
                    {period}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1A1D19] truncate">
                    {currentQuickSession.label}
                  </p>
                  <p className="text-[11px] text-[#6A655C] truncate">
                    {currentQuickSession.studio} · {currentQuickSession.coach}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenBooking({
                      bookingType: 'class',
                      clubId: selectedClubId,
                      discipline: currentQuickSession.discipline,
                      coachName: currentQuickSession.coach,
                      timeSlot: currentQuickSession.time,
                    })
                  }
                  className="px-3.5 py-1.5 bg-[#14291E] text-[#F4EFE6] text-[11px] font-medium rounded-lg hover:bg-[#1E3B2C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Reserve
                </button>
              </div>
            </div>
          </ThreeDTiltCard>

          {/* Card 3: AI Training Consultation (Personalized Performance Plan) */}
          <ThreeDTiltCard intensity={3}>
            <div className="h-full bg-[#FAF8F4] border border-[#E1D9CA] rounded-xl p-5 flex flex-col justify-between">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#6A655C] font-semibold">
                  AI PERFORMANCE BLUEPRINT
                </p>
                {/* Subtle Biometric Pulse Line */}
                <svg width="54" height="18" viewBox="0 0 54 18" className="text-[#14291E]" aria-hidden="true">
                  <path
                    d="M0,10 L12,10 L16,3 L21,15 L26,6 L30,10 L54,10"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>

              <p className="text-xs text-[#5C584F] leading-relaxed mb-3">
                Receive a bespoke weekly strength, reformer, and contrast thermal cadence matched to your coach.
              </p>

              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] text-[#7A7469]">Sarojini Market · Khan Market · Lab</span>
                <button
                  type="button"
                  onClick={onOpenAiConsultation}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 border border-[#14291E] text-[#14291E] text-[11px] font-medium rounded-lg hover:bg-[#14291E] hover:text-[#F4EFE6] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>Compose Plan</span>
                </button>
              </div>
            </div>
          </ThreeDTiltCard>
        </div>
      </section>

      {/* 3. EXPERIENCE OUR SPACES (THE DISCOVERY) */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-1.5">
              THE DISCOVERY
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#14291E]">
              Experience Our Spaces
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/club')}
            className="text-xs font-medium text-[#14291E] underline underline-offset-4 hover:text-[#2D4D3B] self-start sm:self-auto cursor-pointer"
          >
            View Architectural Directory
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Interactive Architectural Film Showcase */}
          <div className="lg:col-span-6">
            <div className="relative h-72 sm:h-80 lg:h-[360px] rounded-2xl overflow-hidden border border-[#D8D0C0] bg-[#16241C] shadow-md group">
              <img
                src={filmSlide.image}
                alt={filmSlide.title}
                referrerPolicy="no-referrer"
                className={`w-full h-full object-cover transition-transform duration-1000 ${
                  isPlayingFilm ? 'scale-105' : 'scale-100'
                }`}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/25 to-black/15" />

              {/* Centered Play Button */}
              <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                <button
                  type="button"
                  onClick={() => setIsPlayingFilm((prev) => !prev)}
                  aria-label={isPlayingFilm ? 'Pause club film tour' : 'Play club film tour'}
                  className="w-14 h-14 rounded-full bg-[#FAF8F4]/90 text-[#14291E] flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
                >
                  {isPlayingFilm ? (
                    <Pause className="w-5 h-5" />
                  ) : (
                    <Play className="w-5 h-5 ml-0.5" />
                  )}
                </button>
                <p className="mt-3 text-xs font-medium tracking-wide text-[#FAF8F4]">
                  Behind the Scenes · {filmSlide.title}
                </p>
              </div>

              {/* Player Scrubber Bar */}
              <div className="absolute bottom-0 inset-x-0 px-4 py-3 flex items-center gap-3 text-[#FAF8F4]">
                <button
                  type="button"
                  onClick={() => setIsPlayingFilm((prev) => !prev)}
                  aria-label="Toggle playback"
                  className="p-1 hover:text-[#D5DEC8] cursor-pointer"
                >
                  {isPlayingFilm ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                </button>
                <span className="text-[11px] font-mono tabular-nums">
                  {filmMins}:{filmSecs} / 02:20
                </span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={filmProgress}
                  onChange={(e) => setFilmProgress(Number(e.target.value))}
                  aria-label="Tour preview timeline"
                  className="flex-1 accent-[#F4EFE6] h-1 cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => setFilmMuted((m) => !m)}
                  aria-label={filmMuted ? 'Unmute ambiance' : 'Mute ambiance'}
                  className="p-1 hover:text-[#D5DEC8] cursor-pointer"
                >
                  {filmMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('/club')}
                  aria-label="Open full club spaces view"
                  className="p-1 hover:text-[#D5DEC8] cursor-pointer"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right: Two-Card Space Carousel with Pagination */}
          <div className="lg:col-span-6 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1">
              {visibleSpaces.map((space) => (
                <ThreeDTiltCard key={space.id} intensity={4} className="h-full">
                  <button
                    type="button"
                    onClick={() => onNavigate('/club')}
                    className="w-full h-full text-left bg-[#FAF8F4] border border-[#E1D9CA] rounded-2xl overflow-hidden flex flex-col hover:border-[#14291E] transition-colors cursor-pointer"
                  >
                    <div className="h-44 sm:h-48 w-full overflow-hidden bg-[#DDD5C5]">
                      <img
                        src={space.image}
                        alt={space.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between">
                      <div>
                        <p className="text-[10px] uppercase tracking-[0.16em] text-[#7A7469] mb-1">
                          {space.index} · {space.club}
                        </p>
                        <h3 className="font-serif text-xl text-[#14291E] leading-snug">
                          {space.title}
                        </h3>
                      </div>
                      <p className="text-xs text-[#5C584F] mt-2 line-clamp-2">
                        {space.description}
                      </p>
                    </div>
                  </button>
                </ThreeDTiltCard>
              ))}
            </div>

            {/* Carousel Controls */}
            <div className="flex items-center justify-between pt-1">
              <span className="text-xs font-mono text-[#6A655C] tabular-nums">
                {String((spaceIndex % SPACES.length) + 1).padStart(2, '0')} / {String(SPACES.length).padStart(2, '0')}
              </span>
              <div className="flex items-center gap-2">
                {SPACES.map((s, idx) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-label={`Show space ${idx + 1}`}
                    onClick={() => setSpaceIndex(idx)}
                    className={`h-1.5 rounded-full transition-all cursor-pointer ${
                      spaceIndex % SPACES.length === idx
                        ? 'w-6 bg-[#14291E]'
                        : 'w-2 bg-[#CFC7B7] hover:bg-[#9D9586]'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSpaceIndex((prev) => (prev - 1 + SPACES.length) % SPACES.length)}
                  aria-label="Previous space"
                  className="w-8 h-8 rounded-lg border border-[#D8D0C0] bg-[#FAF8F4] flex items-center justify-center text-[#14291E] hover:border-[#14291E] cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setSpaceIndex((prev) => (prev + 1) % SPACES.length)}
                  aria-label="Next space"
                  className="w-8 h-8 rounded-lg border border-[#D8D0C0] bg-[#FAF8F4] flex items-center justify-center text-[#14291E] hover:border-[#14291E] cursor-pointer"
                >
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. MEMBERSHIPS: DESIGNED AROUND YOUR LIFE */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-1.5">
              MEMBERSHIPS
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#14291E]">
              Designed Around Your Life
            </h2>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EAE3D5] rounded-lg self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setAnnualBilling(false)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                !annualBilling ? 'bg-[#FAF8F4] text-[#14291E] shadow-xs' : 'text-[#5C584F]'
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setAnnualBilling(true)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                annualBilling ? 'bg-[#FAF8F4] text-[#14291E] shadow-xs' : 'text-[#5C584F]'
              }`}
            >
              Annual (-15%)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {MEMBERSHIP_TIERS.map((tier) => {
            const price = annualBilling ? tier.annualMonthlyPrice : tier.monthlyPrice;
            const isCurrent = profile?.membershipTier === tier.id;
            return (
              <ThreeDTiltCard key={tier.id} intensity={3.5} className="h-full">
                <div
                  className={`relative h-full rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-colors ${
                    tier.featured
                      ? 'bg-[#FAF8F4] border-2 border-[#14291E] shadow-md'
                      : 'bg-[#FAF8F4] border border-[#DFD7C8]'
                  }`}
                >
                  {tier.badge && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-md bg-[#14291E] text-[#F4EFE6] text-[10px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap">
                      {tier.badge}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="text-[11px] uppercase tracking-[0.2em] text-[#6A655C] font-semibold">
                        {tier.name}
                      </p>
                      {isCurrent && (
                        <span className="text-[11px] font-medium text-[#14291E]">
                          Active Tier
                        </span>
                      )}
                    </div>
                    <div className="flex items-baseline gap-1.5 mb-2">
                      <span className="font-serif text-4xl text-[#14291E] tabular-nums">
                        ₹{price}
                      </span>
                      <span className="text-xs text-[#6A655C]">/ mo</span>
                    </div>
                    <p className="text-xs text-[#5C584F] mb-5 leading-relaxed">
                      {tier.tagline}
                    </p>

                    <ul className="space-y-2.5 mb-6 border-t border-[#EAE3D5] pt-5">
                      {tier.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2.5 text-xs text-[#2B2E29]">
                          <Check className="w-3.5 h-3.5 text-[#14291E] shrink-0 mt-0.5" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleSelectTier(tier.id)}
                    className={`w-full py-2.5 px-4 rounded-lg text-xs font-medium tracking-wide transition-colors cursor-pointer ${
                      tier.featured
                        ? 'bg-[#14291E] text-[#F4EFE6] hover:bg-[#1E3B2C]'
                        : 'border border-[#CFC7B7] bg-[#F4EFE6] text-[#14291E] hover:border-[#14291E] hover:bg-[#EAE3D5]'
                    }`}
                  >
                    {isCurrent ? 'Active Membership' : tier.ctaLabel}
                  </button>
                </div>
              </ThreeDTiltCard>
            );
          })}
        </div>
      </section>

      {/* 5. THE MASTER COACHES: ELITE PRIVATE GUIDANCE */}
      <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-1.5">
              THE MASTER COACHES
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl text-[#14291E]">
              Elite Private Guidance
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('/training')}
            className="text-xs font-medium text-[#14291E] underline underline-offset-4 hover:text-[#2D4D3B] self-start sm:self-auto cursor-pointer"
          >
            Explore Private Training
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {MASTER_COACHES.map((coach) => (
            <ThreeDTiltCard key={coach.id} intensity={4} className="h-full">
              <div className="h-full bg-[#FAF8F4] border border-[#E1D9CA] rounded-2xl overflow-hidden flex flex-col justify-between">
                <div>
                  <div className="aspect-square w-full overflow-hidden bg-[#DDD5C5]">
                    <img
                      src={coach.image}
                      alt={coach.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 sm:p-5">
                    <h3 className="font-serif text-xl text-[#14291E]">{coach.name}</h3>
                    <p className="text-xs font-medium text-[#4D5248] mt-0.5">{coach.specialty}</p>
                    <p className="text-[11px] text-[#7A7469] mt-1">{coach.credentials}</p>
                  </div>
                </div>

                <div className="px-4 sm:px-5 pb-4 sm:pb-5">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenBooking({
                        bookingType: 'consultation',
                        clubId: coach.clubId,
                        discipline: coach.specialty,
                        coachName: coach.name,
                        timeSlot: coach.availability[0],
                      })
                    }
                    className="w-full py-2 px-3 rounded-lg border border-[#D4CCB9] bg-[#F4EFE6] text-[#14291E] text-xs font-medium hover:bg-[#14291E] hover:text-[#F4EFE6] hover:border-[#14291E] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book Consultation</span>
                  </button>
                </div>
              </div>
            </ThreeDTiltCard>
          ))}
        </div>
      </section>
    </div>
  );
};
