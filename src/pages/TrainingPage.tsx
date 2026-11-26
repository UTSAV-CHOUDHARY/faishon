import React, { useState } from 'react';
import { Calendar, Sparkles } from 'lucide-react';
import { CLUB_LOCATIONS, ClubId, MASTER_COACHES } from '../data/clubData';
import { ThreeDTiltCard } from '../components/ThreeDTiltCard';

interface TrainingPageProps {
  onOpenBooking: (opts: {
    bookingType: 'class' | 'tour' | 'consultation';
    clubId?: ClubId;
    discipline?: string;
    coachName?: string;
    timeSlot?: string;
  }) => void;
  onOpenAiConsultation: () => void;
}

export const TrainingPage: React.FC<TrainingPageProps> = ({
  onOpenBooking,
  onOpenAiConsultation,
}) => {
  const [clubFilter, setClubFilter] = useState<'all' | ClubId>('all');

  const filteredCoaches =
    clubFilter === 'all'
      ? MASTER_COACHES
      : MASTER_COACHES.filter((c) => c.clubId === clubFilter);

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-12">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-2">
            PRIVATE TRAINING & PERFORMANCE LAB
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#14291E] leading-tight mb-4">
            Master Coaches Dedicated to Precision Longevity
          </h1>
          <p className="text-sm sm:text-base text-[#5C584F] leading-relaxed">
            Work 1-on-1 with Olympians, clinical physiotherapists, and biomechanics specialists across our New Delhi sanctuaries.
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenAiConsultation}
          className="inline-flex items-center gap-2 px-5 py-3 bg-[#14291E] text-[#F4EFE6] text-xs font-medium rounded-lg hover:bg-[#1E3B2C] self-start lg:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" />
          <span>Compose Bespoke AI Protocol</span>
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setClubFilter('all')}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            clubFilter === 'all'
              ? 'bg-[#14291E] text-[#F4EFE6]'
              : 'bg-[#FAF8F4] border border-[#DDD5C5] text-[#5C584F]'
          }`}
        >
          All Clubs
        </button>
        {CLUB_LOCATIONS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setClubFilter(c.id)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              clubFilter === c.id
                ? 'bg-[#14291E] text-[#F4EFE6]'
                : 'bg-[#FAF8F4] border border-[#DDD5C5] text-[#5C584F]'
            }`}
          >
            {c.shortName}
          </button>
        ))}
      </div>

      {/* Coaches Detailed Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredCoaches.map((coach) => {
          const homeClub = CLUB_LOCATIONS.find((c) => c.id === coach.clubId);
          return (
            <ThreeDTiltCard key={coach.id} intensity={3}>
              <div className="h-full bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row gap-5">
                <div className="w-full sm:w-44 aspect-square rounded-xl overflow-hidden bg-[#DDD5C5] shrink-0">
                  <img
                    src={coach.image}
                    alt={coach.name}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.16em] text-[#6A655C] mb-1">
                      {homeClub?.name}
                    </p>
                    <h2 className="font-serif text-2xl text-[#14291E]">{coach.name}</h2>
                    <p className="text-xs font-semibold text-[#3C4138] mt-0.5">{coach.specialty}</p>
                    <p className="text-[11px] text-[#7A7469] mb-2">{coach.credentials}</p>
                    <p className="text-xs text-[#5C584F] leading-relaxed">{coach.bio}</p>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAE3D5]">
                    <span className="text-[11px] font-mono text-[#6A655C] tabular-nums">
                      Next: {coach.availability.join(' · ')}
                    </span>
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
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#14291E] text-[#F4EFE6] text-xs font-medium rounded-lg hover:bg-[#1E3B2C] cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Book 1-on-1</span>
                    </button>
                  </div>
                </div>
              </div>
            </ThreeDTiltCard>
          );
        })}
      </div>
    </div>
  );
};
