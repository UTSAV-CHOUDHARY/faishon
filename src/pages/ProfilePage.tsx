import React, { useState } from 'react';
import { BellRing, Calendar, ExternalLink, LogOut, MapPin, ShieldCheck, Trash2 } from 'lucide-react';
import { CLUB_LOCATIONS, ClubId } from '../data/clubData';
import { useAuth } from '../context/AuthContext';
import { ThreeDTiltCard } from '../components/ThreeDTiltCard';

export const ProfilePage: React.FC = () => {
  const {
    user,
    profile,
    bookings,
    notifications,
    browserPushPermission,
    signOut,
    setAuthModalOpen,
    cancelBooking,
    updateProfilePreferences,
    requestBrowserPushPermission,
    pushLiveNotification,
  } = useAuth();

  const [displayNameInput, setDisplayNameInput] = useState(profile?.displayName || '');
  const [savingPrefs, setSavingPrefs] = useState(false);

  if (!user) {
    return (
      <div className="max-w-xl mx-auto px-4 sm:px-6 py-16 text-center">
        <div className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl p-8 sm:p-10 shadow-sm">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] mb-2">
            MEMBER SANCTUARY
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#14291E] mb-3">
            Sign in to Access Your Digital Pass
          </h1>
          <p className="text-sm text-[#5C584F] leading-relaxed mb-6">
            Authenticate securely with Google to manage your class bookings, membership privileges, and real-time push dispatches across all devices.
          </p>
          <button
            type="button"
            onClick={() => setAuthModalOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 bg-[#14291E] text-[#F4EFE6] text-xs font-medium rounded-lg hover:bg-[#1E3B2C] cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Sign In with Google</span>
          </button>
        </div>
      </div>
    );
  }

  const handleSavePrefs = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingPrefs(true);
    try {
      await updateProfilePreferences({
        displayName: displayNameInput || profile?.displayName || user.displayName || 'Aura Member',
      });
      await pushLiveNotification({
        title: 'Profile Updated',
        message: 'Your member preferences have been synced across devices.',
        category: 'system',
      });
    } finally {
      setSavingPrefs(false);
    }
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-1">
            MEMBER SANCTUARY
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#14291E]">
            Welcome, {profile?.displayName || user.displayName || 'Member'}
          </h1>
        </div>

        <button
          type="button"
          onClick={() => void signOut()}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#D4CCB9] bg-[#FAF8F4] text-xs font-medium text-[#1A1D19] rounded-lg hover:border-[#14291E] self-start sm:self-auto cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Sign Out</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: 3D Floated Digital Membership Card + Preferences */}
        <div className="lg:col-span-5 space-y-6">
          <ThreeDTiltCard intensity={5}>
            <div className="bg-[#14291E] text-[#F4EFE6] rounded-2xl p-6 sm:p-7 shadow-xl border border-[#274636] flex flex-col justify-between min-h-[210px]">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-serif text-lg tracking-[0.14em] uppercase">AURA ATHLETICS</p>
                  <p className="text-[11px] text-[#B8C4B9]">Private Digital Pass</p>
                </div>
                <span className="text-[11px] uppercase tracking-[0.16em] px-2.5 py-1 rounded bg-[#213D2E] text-[#E6DFD2]">
                  {profile?.membershipTier && profile.membershipTier !== 'none'
                    ? `${profile.membershipTier} tier`
                    : 'Guest / Drop-In'}
                </span>
              </div>

              <div className="pt-8">
                <p className="font-serif text-2xl text-white">
                  {profile?.displayName || user.displayName}
                </p>
                <p className="text-xs text-[#C5D0C6] mt-0.5 flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  <span>Home Sanctuary:</span>
                  <a
                    href={
                      CLUB_LOCATIONS.find((c) => c.id === (profile?.preferredClub || 'sarojini'))
                        ?.googleMapsUri || CLUB_LOCATIONS[0].googleMapsUri
                    }
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-2 hover:text-white inline-flex items-center gap-1"
                  >
                    <span>
                      {CLUB_LOCATIONS.find((c) => c.id === (profile?.preferredClub || 'sarojini'))?.name}
                    </span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </p>
              </div>
            </div>
          </ThreeDTiltCard>

          <form
            onSubmit={(e) => void handleSavePrefs(e)}
            className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl p-6 space-y-4"
          >
            <h2 className="font-serif text-2xl text-[#14291E]">Profile & Push Preferences</h2>
            <div>
              <label className="block text-xs font-medium text-[#5C584F] mb-1">Display Name</label>
              <input
                type="text"
                value={displayNameInput || profile?.displayName || ''}
                onChange={(e) => setDisplayNameInput(e.target.value)}
                maxLength={100}
                className="w-full px-3.5 py-2 bg-[#F4EFE6] border border-[#D9D0C0] rounded-lg text-sm text-[#1A1D19]"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C584F] mb-1">
                Home Sanctuary Club
              </label>
              <select
                value={profile?.preferredClub || 'sarojini'}
                onChange={(e) =>
                  void updateProfilePreferences({ preferredClub: e.target.value as ClubId })
                }
                className="w-full px-3.5 py-2 bg-[#F4EFE6] border border-[#D9D0C0] rounded-lg text-sm text-[#1A1D19]"
              >
                {CLUB_LOCATIONS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1">
              <label className="text-xs text-[#4A463E]">Real-time Push Alerts</label>
              <button
                type="button"
                onClick={() =>
                  void updateProfilePreferences({ pushEnabled: !(profile?.pushEnabled ?? true) })
                }
                className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer ${
                  profile?.pushEnabled ?? true
                    ? 'bg-[#14291E] text-[#F4EFE6]'
                    : 'bg-[#E6DFD2] text-[#5C584F]'
                }`}
              >
                {profile?.pushEnabled ?? true ? 'Enabled' : 'Paused'}
              </button>
            </div>
            {browserPushPermission !== 'granted' && (
              <button
                type="button"
                onClick={() => void requestBrowserPushPermission()}
                className="w-full py-2 px-3 rounded-lg border border-[#14291E] text-[#14291E] text-xs font-medium flex items-center justify-center gap-1.5 hover:bg-[#14291E] hover:text-[#F4EFE6] transition-colors cursor-pointer"
              >
                <BellRing className="w-3.5 h-3.5" />
                <span>Enable OS / Browser Push Notifications</span>
              </button>
            )}
            <button
              type="submit"
              disabled={savingPrefs}
              className="w-full py-2.5 px-4 bg-[#14291E] text-[#F4EFE6] text-xs font-medium rounded-lg hover:bg-[#1E3B2C] cursor-pointer"
            >
              {savingPrefs ? 'Saving...' : 'Save Preferences'}
            </button>
          </form>
        </div>

        {/* Right: Upcoming Bookings + Real-Time Notification History */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl p-6">
            <h2 className="font-serif text-2xl text-[#14291E] mb-4">
              Your Sanctuary Reservations ({bookings.length})
            </h2>
            {bookings.length === 0 ? (
              <p className="text-sm text-[#6A655C]">
                No upcoming classes, tours, or coach consultations booked yet.
              </p>
            ) : (
              <div className="space-y-3">
                {bookings.map((b) => {
                  const club = CLUB_LOCATIONS.find((c) => c.id === b.clubId);
                  return (
                    <div
                      key={b.id}
                      className="p-4 rounded-xl bg-[#F4EFE6] border border-[#E1D9CA] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-[11px] text-[#6A655C] uppercase tracking-wider mb-0.5">
                          <span>{b.bookingType}</span>
                          <span aria-hidden="true">·</span>
                          <span>{b.status}</span>
                        </div>
                        <p className="text-sm font-semibold text-[#14291E]">{b.discipline}</p>
                        <p className="text-xs text-[#5C584F] flex items-center gap-1.5 mt-0.5 tabular-nums">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>
                            {club?.name} · {b.dateStr} at {b.timeSlot}
                            {b.coachName ? ` · Coach ${b.coachName}` : ''}
                          </span>
                        </p>
                      </div>

                      {b.status === 'confirmed' && (
                        <button
                          type="button"
                          onClick={() => void cancelBooking(b.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#D4CCB9] bg-[#FAF8F4] text-xs text-[#7D2B1F] hover:border-[#7D2B1F] self-start sm:self-auto cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Cancel</span>
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl p-6">
            <h2 className="font-serif text-2xl text-[#14291E] mb-4">
              Recent Push Dispatches ({notifications.length})
            </h2>
            {notifications.length === 0 ? (
              <p className="text-sm text-[#6A655C]">No push alerts recorded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {notifications.slice(0, 8).map((n) => (
                  <div
                    key={n.id}
                    className="p-3.5 rounded-xl bg-[#F4EFE6] border border-[#E1D9CA] flex items-start justify-between gap-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#14291E]">{n.title}</p>
                      <p className="text-xs text-[#5C584F] mt-0.5">{n.message}</p>
                    </div>
                    <span className="text-[11px] font-mono text-[#7A7469] tabular-nums shrink-0">
                      {n.createdAtLabel}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
