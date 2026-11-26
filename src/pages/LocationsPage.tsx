import React, { useState } from 'react';
import { Clock, ExternalLink, MapPin, Navigation, Phone } from 'lucide-react';
import { CLUB_LOCATIONS, ClubId } from '../data/clubData';
import { useAuth } from '../context/AuthContext';
import { ThreeDTiltCard } from '../components/ThreeDTiltCard';
import { ClubGoogleMap } from '../components/ClubGoogleMap';

interface LocationsPageProps {
  onOpenBooking: (opts: {
    bookingType: 'class' | 'tour' | 'consultation';
    clubId?: ClubId;
    discipline?: string;
  }) => void;
}

export const LocationsPage: React.FC<LocationsPageProps> = ({ onOpenBooking }) => {
  const { occupancy } = useAuth();
  const [selectedId, setSelectedId] = useState<ClubId>('sarojini');
  const activeClub = CLUB_LOCATIONS.find((c) => c.id === selectedId) || CLUB_LOCATIONS[0];
  const activeOccupancy = occupancy[activeClub.id] || occupancy.sarojini;

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-12">
      <div className="max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-2">
          NEW DELHI SANCTUARIES
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#14291E] leading-tight mb-4">
          Sarojini Nagar Market Flagship & Delhi Houses
        </h1>
        <p className="text-sm sm:text-base text-[#5C584F] leading-relaxed">
          Anchored in Sarojini Nagar Market with sister houses at Khan Market and Connaught Place. Tap any address or pin to open the live location directly in Google Maps.
        </p>
      </div>

      {/* Club Selector Chips */}
      <div className="flex flex-wrap items-center gap-2">
        {CLUB_LOCATIONS.map((club) => (
          <button
            key={club.id}
            type="button"
            onClick={() => setSelectedId(club.id)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              club.id === selectedId
                ? 'bg-[#14291E] text-[#F4EFE6]'
                : 'bg-[#FAF8F4] border border-[#DDD5C5] text-[#5C584F] hover:text-[#14291E]'
            }`}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{club.name}</span>
          </button>
        ))}
      </div>

      {/* Interactive Google Map + Active Club Spotlight */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-7">
          <ClubGoogleMap
            selectedClubId={selectedId}
            onSelectClub={setSelectedId}
            heightClassName="h-[340px] sm:h-[420px]"
          />
        </div>

        <div className="lg:col-span-5 bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <p className="text-[11px] uppercase tracking-[0.18em] text-[#6A655C]">
                PIN {activeClub.postcode} · NEW DELHI
              </p>
              <span className="text-xs font-medium text-[#14291E] tabular-nums">
                {activeOccupancy.percentage}% occupied
              </span>
            </div>
            <h2 className="font-serif text-3xl text-[#14291E] mb-2">{activeClub.name}</h2>
            <p className="text-sm text-[#5C584F] leading-relaxed mb-5">
              {activeClub.description}
            </p>

            <div className="space-y-2.5 text-xs text-[#4A463E] border-t border-[#E6DFD2] pt-4">
              <a
                href={activeClub.googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 font-medium text-[#14291E] hover:underline underline-offset-2"
              >
                <MapPin className="w-4 h-4 text-[#14291E] shrink-0" />
                <span>{activeClub.address}, {activeClub.postcode}</span>
                <ExternalLink className="w-3.5 h-3.5 shrink-0" />
              </a>
              <p className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#14291E] shrink-0" />
                <span>{activeClub.hours}</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#14291E] shrink-0" />
                <span className="tabular-nums">{activeClub.phone}</span>
              </p>
            </div>
          </div>

          <div className="space-y-2.5">
            <a
              href={activeClub.googleMapsUri}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-2.5 px-4 bg-[#14291E] text-[#F4EFE6] text-xs font-medium rounded-lg hover:bg-[#1E3B2C] flex items-center justify-center gap-2 transition-colors"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span>Open Real Location in Google Maps</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() =>
                  onOpenBooking({
                    bookingType: 'tour',
                    clubId: activeClub.id,
                    discipline: 'Private Sanctuary Tour',
                  })
                }
                className="flex-1 py-2.5 px-4 border border-[#CFC7B7] bg-[#F4EFE6] text-[#14291E] text-xs font-medium rounded-lg hover:border-[#14291E] cursor-pointer"
              >
                Reserve Private Tour
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenBooking({
                    bookingType: 'class',
                    clubId: activeClub.id,
                  })
                }
                className="flex-1 py-2.5 px-4 border border-[#CFC7B7] bg-[#F4EFE6] text-[#14291E] text-xs font-medium rounded-lg hover:border-[#14291E] cursor-pointer"
              >
                Book Session Here
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* All 3 Club Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {CLUB_LOCATIONS.map((club) => (
          <ThreeDTiltCard key={club.id} intensity={3.5}>
            <div className="h-full bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl p-6 flex flex-col justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono text-[#7A7469] mb-1">{club.latLabel}</p>
                <h3 className="font-serif text-2xl text-[#14291E] mb-2">{club.name}</h3>
                <p className="text-xs text-[#5C584F] mb-4 leading-relaxed">{club.description}</p>
                <ul className="space-y-1.5 text-xs text-[#2B2E29]">
                  {club.highlights.map((h) => (
                    <li key={h}>· {h}</li>
                  ))}
                </ul>
              </div>
              <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#E6DFD2]">
                <button
                  type="button"
                  onClick={() => setSelectedId(club.id)}
                  className="text-left text-xs font-semibold text-[#14291E] underline underline-offset-4 cursor-pointer"
                >
                  Focus on Map
                </button>
                <a
                  href={club.googleMapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#14291E] hover:underline underline-offset-4"
                >
                  <span>Google Maps</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </ThreeDTiltCard>
        ))}
      </div>
    </div>
  );
};
