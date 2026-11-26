import React from 'react';
import { ArrowRight, Clock, ShieldCheck } from 'lucide-react';
import { CLUB_LOCATIONS, ClubId, SPACES } from '../data/clubData';
import { useAuth } from '../context/AuthContext';
import { ThreeDTiltCard } from '../components/ThreeDTiltCard';

interface ClubPageProps {
  onOpenBooking: (opts: {
    bookingType: 'class' | 'tour' | 'consultation';
    clubId?: ClubId;
    discipline?: string;
  }) => void;
}

export const ClubPage: React.FC<ClubPageProps> = ({ onOpenBooking }) => {
  const { occupancy } = useAuth();

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-14">
      <div className="max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-2">
          THE CLUB ARCHITECTURE
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#14291E] leading-tight mb-4">
          Designed for Unhurried Physical Mastery
        </h1>
        <p className="text-sm sm:text-base text-[#5C584F] leading-relaxed">
          Every Aura sanctuary is intentionally capacity-capped so bars, reformers, and thermal plunge suites remain tranquil even during morning peak hours.
        </p>
      </div>

      {/* Architectural Spaces Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {SPACES.map((space) => (
          <ThreeDTiltCard key={space.id} intensity={3.5}>
            <div className="h-full bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl overflow-hidden flex flex-col">
              <div className="h-64 sm:h-72 overflow-hidden bg-[#DDD5C5]">
                <img
                  src={space.image}
                  alt={space.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-[0.18em] text-[#6A655C] mb-1">
                    {space.index} · {space.club}
                  </p>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#14291E] mb-2">
                    {space.title}
                  </h2>
                  <p className="text-sm text-[#5C584F] leading-relaxed mb-4">
                    {space.description}
                  </p>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#4A463E]">
                    {space.specs.map((spec, idx) => (
                      <span key={spec}>
                        {spec}
                        {idx < space.specs.length - 1 ? ' ·' : ''}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() =>
                      onOpenBooking({
                        bookingType: 'tour',
                        clubId: 'sarojini',
                        discipline: `Tour: ${space.title}`,
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2 bg-[#14291E] text-[#F4EFE6] text-xs font-medium rounded-lg hover:bg-[#1E3B2C] cursor-pointer"
                  >
                    <span>Book Private Walkthrough</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </ThreeDTiltCard>
        ))}
      </div>

      {/* Live Club Floor Capacity Table */}
      <div className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl p-6 sm:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
          <div>
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#6A655C] mb-1">
              LIVE SANCTUARY TELEMETRY
            </p>
            <h2 className="font-serif text-2xl sm:text-3xl text-[#14291E]">
              Real-Time Club Occupancy
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[#14291E]">
            <ShieldCheck className="w-4 h-4" />
            <span>Capped Floor Ratios Active</span>
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {CLUB_LOCATIONS.map((club) => {
            const live = occupancy[club.id];
            return (
              <div
                key={club.id}
                className="p-5 rounded-xl bg-[#F4EFE6] border border-[#E1D9CA] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <h3 className="font-serif text-xl text-[#14291E]">{club.name}</h3>
                    <span className="text-sm font-semibold text-[#14291E] tabular-nums">
                      {live.percentage}%
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#DFD7C8] overflow-hidden mb-2">
                    <div
                      className="h-full bg-[#14291E] rounded-full transition-all duration-500"
                      style={{ width: `${live.percentage}%` }}
                    />
                  </div>
                  <p className="text-xs text-[#5C584F] tabular-nums">
                    {live.status} · {live.activeMembers} / {live.capacity} members
                  </p>
                </div>
                <p className="text-[11px] text-[#7A7469] flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{club.hours}</span>
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
