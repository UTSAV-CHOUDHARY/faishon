import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, Clock, MapPin, X } from 'lucide-react';
import { CLUB_LOCATIONS, ClubId, DISCIPLINES, TIME_SLOTS } from '../data/clubData';
import { useAuth } from '../context/AuthContext';

export interface BookingModalInitial {
  open: boolean;
  bookingType: 'class' | 'tour' | 'consultation';
  clubId?: ClubId;
  discipline?: string;
  coachName?: string;
  dateStr?: string;
  timeSlot?: string;
}

interface BookingModalProps {
  initial: BookingModalInitial;
  onClose: () => void;
}

function getDefaultDateString() {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return d.toISOString().split('T')[0];
}

export const BookingModal: React.FC<BookingModalProps> = ({ initial, onClose }) => {
  const { user, createBooking, setAuthModalOpen } = useAuth();
  const [clubId, setClubId] = useState<ClubId>(initial.clubId || 'sarojini');
  const [discipline, setDiscipline] = useState<string>(initial.discipline || DISCIPLINES[0]);
  const [dateStr, setDateStr] = useState<string>(initial.dateStr || getDefaultDateString());
  const [timeSlot, setTimeSlot] = useState<string>(initial.timeSlot || TIME_SLOTS[0]);
  const [coachName, setCoachName] = useState<string>(initial.coachName || '');
  const [submitting, setSubmitting] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    if (initial.open) {
      setClubId(initial.clubId || 'sarojini');
      setDiscipline(
        initial.discipline ||
          (initial.bookingType === 'tour'
            ? 'Private Sanctuary Tour'
            : initial.bookingType === 'consultation'
            ? '1-on-1 Coach Consultation'
            : DISCIPLINES[0])
      );
      setDateStr(initial.dateStr || getDefaultDateString());
      setTimeSlot(initial.timeSlot || TIME_SLOTS[0]);
      setCoachName(initial.coachName || '');
      setConfirmed(false);
    }
  }, [initial]);

  if (!initial.open) return null;

  const heading =
    initial.bookingType === 'tour'
      ? 'Reserve a Private Tour'
      : initial.bookingType === 'consultation'
      ? 'Book Master Coach Consultation'
      : 'Confirm Class Reservation';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onClose();
      setAuthModalOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      const ok = await createBooking({
        clubId,
        discipline,
        dateStr,
        timeSlot,
        coachName: coachName || undefined,
        bookingType: initial.bookingType,
      });
      if (ok) {
        setConfirmed(true);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={heading}
      className="fixed inset-0 z-50 bg-[#101C15]/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl max-w-lg w-full p-6 sm:p-8 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close reservation dialog"
          className="absolute top-4 right-4 p-2 rounded-lg text-[#6A655C] hover:text-[#14291E] hover:bg-[#EFE9DD] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {confirmed ? (
          <div className="py-4 text-center">
            <CheckCircle2 className="w-11 h-11 text-[#14291E] mx-auto mb-3" />
            <p className="text-[11px] uppercase tracking-[0.2em] text-[#6A655C] mb-1">
              Confirmed
            </p>
            <h3 className="font-serif text-3xl text-[#14291E] mb-2">
              Your Sanctuary Time is Reserved
            </h3>
            <p className="text-sm text-[#5C584F] mb-6 leading-relaxed">
              {discipline}
              {coachName ? ` with ${coachName}` : ''} at{' '}
              {CLUB_LOCATIONS.find((c) => c.id === clubId)?.name} on {dateStr} at {timeSlot}.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2.5 bg-[#14291E] text-[#F4EFE6] text-xs font-medium rounded-lg hover:bg-[#1E3B2C] cursor-pointer"
            >
              Return to Sanctuary
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="space-y-4">
            <div>
              <p className="text-[11px] uppercase tracking-[0.2em] text-[#6A655C] mb-1">
                Aura Concierge
              </p>
              <h2 className="font-serif text-3xl text-[#14291E]">{heading}</h2>
              {coachName && (
                <p className="text-xs text-[#5C584F] mt-1">
                  Master Coach: <span className="font-semibold text-[#14291E]">{coachName}</span>
                </p>
              )}
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-medium text-[#5C584F] mb-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#14291E]" />
                <span>Club Sanctuary</span>
              </label>
              <select
                value={clubId}
                onChange={(e) => setClubId(e.target.value as ClubId)}
                className="w-full px-3.5 py-2.5 bg-[#F4EFE6] border border-[#D9D0C0] rounded-lg text-sm text-[#1A1D19] focus:outline-none focus:border-[#14291E]"
              >
                {CLUB_LOCATIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.postcode})
                  </option>
                ))}
              </select>
            </div>

            {initial.bookingType === 'class' && (
              <div>
                <label className="block text-xs font-medium text-[#5C584F] mb-1.5">
                  Discipline
                </label>
                <select
                  value={discipline}
                  onChange={(e) => setDiscipline(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F4EFE6] border border-[#D9D0C0] rounded-lg text-sm text-[#1A1D19] focus:outline-none focus:border-[#14291E]"
                >
                  {DISCIPLINES.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#5C584F] mb-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#14291E]" />
                  <span>Date</span>
                </label>
                <input
                  type="date"
                  value={dateStr}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => setDateStr(e.target.value)}
                  required
                  className="w-full px-3.5 py-2.5 bg-[#F4EFE6] border border-[#D9D0C0] rounded-lg text-sm text-[#1A1D19] tabular-nums focus:outline-none focus:border-[#14291E]"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-medium text-[#5C584F] mb-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#14291E]" />
                  <span>Preferred Time</span>
                </label>
                <select
                  value={timeSlot}
                  onChange={(e) => setTimeSlot(e.target.value)}
                  className="w-full px-3.5 py-2.5 bg-[#F4EFE6] border border-[#D9D0C0] rounded-lg text-sm text-[#1A1D19] tabular-nums focus:outline-none focus:border-[#14291E]"
                >
                  {TIME_SLOTS.map((slot) => (
                    <option key={slot} value={slot}>
                      {slot}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {!user && (
              <p className="text-xs text-[#6A655C] bg-[#F4EFE6] border border-[#E3DCCF] rounded-lg px-3 py-2">
                You will be prompted to sign in with Google to bind this reservation to your member profile.
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 px-5 bg-[#14291E] text-[#F4EFE6] text-xs font-medium tracking-wide rounded-lg hover:bg-[#1E3B2C] transition-colors disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Confirming Reservation...'
                : user
                ? 'Confirm Reservation'
                : 'Sign In & Confirm'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
