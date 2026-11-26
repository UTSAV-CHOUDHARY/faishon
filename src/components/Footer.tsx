import React, { useEffect, useState } from 'react';
import { Check, ExternalLink, MapPin } from 'lucide-react';
import { CLUB_LOCATIONS, ClubId } from '../data/clubData';
import { AppRoute } from './Navbar';
import { ClubGoogleMap } from './ClubGoogleMap';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
  selectedClubId?: ClubId;
  onSelectClub?: (id: ClubId) => void;
}

export const Footer: React.FC<FooterProps> = ({
  onNavigate,
  selectedClubId = 'sarojini',
  onSelectClub,
}) => {
  const [activeClub, setActiveClub] = useState<ClubId>(selectedClubId);
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setActiveClub(selectedClubId);
  }, [selectedClubId]);

  const currentClub = CLUB_LOCATIONS.find((c) => c.id === activeClub) || CLUB_LOCATIONS[0];

  const handlePinSelect = (id: ClubId) => {
    setActiveClub(id);
    onSelectClub?.(id);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setStatusMsg(null);
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
      const data = (await res.json()) as { message?: string; error?: string };
      if (!res.ok) {
        setErrorMsg(data.error || 'Subscription failed.');
      } else {
        setStatusMsg(data.message || 'Subscribed to private dispatches.');
        setEmail('');
      }
    } catch {
      setErrorMsg('Unable to reach concierge server. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="border-t border-[#E1D9CA] bg-[#EDE6D8] mt-16">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left: Real Interactive Google Map Centered on Sarojini Nagar Market, New Delhi */}
          <div className="lg:col-span-5 flex flex-col gap-2.5">
            <ClubGoogleMap
              selectedClubId={activeClub}
              onSelectClub={handlePinSelect}
              heightClassName="h-64 sm:h-72"
              compact
              onFooterNavigateLocations={() => onNavigate('/locations')}
            />
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <div className="flex flex-wrap items-center gap-1.5">
                {CLUB_LOCATIONS.map((club) => (
                  <button
                    key={club.id}
                    type="button"
                    onClick={() => handlePinSelect(club.id)}
                    className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-colors cursor-pointer ${
                      club.id === activeClub
                        ? 'bg-[#14291E] text-[#F4EFE6]'
                        : 'bg-[#FAF8F4] text-[#5C584F] border border-[#D4CCB9] hover:text-[#14291E]'
                    }`}
                  >
                    {club.shortName}
                  </button>
                ))}
              </div>
              <a
                href={currentClub.googleMapsUri}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[11px] font-medium text-[#14291E] hover:underline underline-offset-2"
              >
                <MapPin className="w-3 h-3" />
                <span>Directions</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* Right: Newsletter & Editorial Links */}
          <div className="lg:col-span-7 flex flex-col justify-between">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl text-[#14291E] mb-3">
                Stay informed on club events & private tours
              </h3>
              <form
                onSubmit={(e) => void handleSubscribe(e)}
                className="flex flex-col sm:flex-row gap-2.5 max-w-xl"
              >
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  aria-label="Email address for club events and private tours"
                  className="flex-1 px-4 py-2.5 bg-[#FAF8F4] border border-[#D4CCB9] rounded-lg text-sm text-[#1A1D19] placeholder:text-[#8E887C] focus:outline-none focus:border-[#14291E]"
                />
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2.5 bg-[#14291E] text-[#F4EFE6] text-xs font-medium tracking-wide rounded-lg hover:bg-[#1E3B2C] transition-colors whitespace-nowrap shrink-0 disabled:opacity-60 cursor-pointer"
                >
                  {submitting ? 'Subscribing...' : 'Subscribe'}
                </button>
              </form>
              {statusMsg && (
                <p className="mt-2 text-xs text-[#14291E] flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5" />
                  <span>{statusMsg}</span>
                </p>
              )}
              {errorMsg && <p className="mt-2 text-xs text-[#8C2D1F]">{errorMsg}</p>}
            </div>

            <div className="mt-8 pt-6 border-t border-[#DCD3C3] flex flex-wrap gap-x-6 gap-y-2.5 text-xs font-medium text-[#4A463E]">
              <button type="button" onClick={() => onNavigate('/club')} className="hover:text-[#14291E] cursor-pointer">
                The Club
              </button>
              <button type="button" onClick={() => onNavigate('/locations')} className="hover:text-[#14291E] cursor-pointer">
                Locations
              </button>
              <button type="button" onClick={() => onNavigate('/training')} className="hover:text-[#14291E] cursor-pointer">
                Private Training
              </button>
              <button type="button" onClick={() => onNavigate('/memberships')} className="hover:text-[#14291E] cursor-pointer">
                Memberships
              </button>
              <button type="button" onClick={() => onNavigate('/journal')} className="hover:text-[#14291E] cursor-pointer">
                The Journal
              </button>
              <button type="button" onClick={() => onNavigate('/profile')} className="hover:text-[#14291E] cursor-pointer">
                Member Sanctuary
              </button>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[11px] text-[#7A7469]">
              <div className="flex items-center gap-2">
                <span className="font-serif text-sm tracking-[0.12em] uppercase text-[#14291E] font-semibold">
                  AURA ATHLETICS
                </span>
                <span aria-hidden="true">·</span>
                <a
                  href={CLUB_LOCATIONS[0].googleMapsUri}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#14291E] underline underline-offset-2"
                >
                  Sarojini Nagar Market, New Delhi
                </a>
              </div>
              <p>© 2026 Aura Athletics. All rights reserved.</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
