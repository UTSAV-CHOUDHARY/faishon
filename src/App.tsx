import React, { Suspense, lazy, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AppRoute, Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { AuthModal } from './components/AuthModal';
import { LoginGate } from './components/LoginGate';
import { BookingModal, BookingModalInitial } from './components/BookingModal';
import { AiConsultationModal } from './components/AiConsultationModal';
import { LiveToastStack } from './components/NotificationCenter';
import { HomePage } from './pages/HomePage';
import { ClubId } from './data/clubData';

const ClubPage = lazy(() => import('./pages/ClubPage').then((m) => ({ default: m.ClubPage })));
const LocationsPage = lazy(() =>
  import('./pages/LocationsPage').then((m) => ({ default: m.LocationsPage }))
);
const TrainingPage = lazy(() =>
  import('./pages/TrainingPage').then((m) => ({ default: m.TrainingPage }))
);
const MembershipsPage = lazy(() =>
  import('./pages/MembershipsPage').then((m) => ({ default: m.MembershipsPage }))
);
const JournalPage = lazy(() =>
  import('./pages/JournalPage').then((m) => ({ default: m.JournalPage }))
);
const ProfilePage = lazy(() =>
  import('./pages/ProfilePage').then((m) => ({ default: m.ProfilePage }))
);

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/club',
  '/locations',
  '/training',
  '/memberships',
  '/journal',
  '/profile',
];

function getInitialRoute(): AppRoute {
  if (typeof window === 'undefined') return '/';
  const hash = window.location.hash.replace(/^#/, '') as AppRoute;
  if (VALID_ROUTES.includes(hash)) return hash;
  const path = window.location.pathname as AppRoute;
  if (VALID_ROUTES.includes(path)) return path;
  return '/';
}

const PageLoader: React.FC = () => (
  <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-20 text-center">
    <p className="font-serif text-2xl text-[#14291E] animate-pulse">Entering Sanctuary...</p>
  </div>
);

const AppShell: React.FC = () => {
  const { user, authReady } = useAuth();
  const [currentRoute, setCurrentRoute] = useState<AppRoute>(getInitialRoute);
  const [selectedClubId, setSelectedClubId] = useState<ClubId>('sarojini');
  const [aiOpen, setAiOpen] = useState(false);
  const [quotaBanner, setQuotaBanner] = useState(false);
  const [bookingModal, setBookingModal] = useState<BookingModalInitial>({
    open: false,
    bookingType: 'class',
  });

  useEffect(() => {
    const onHashChange = () => {
      const next = window.location.hash.replace(/^#/, '') as AppRoute;
      if (VALID_ROUTES.includes(next)) {
        setCurrentRoute(next);
      } else if (!next) {
        setCurrentRoute('/');
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const handler = () => setQuotaBanner(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  const navigate = (route: AppRoute) => {
    setCurrentRoute(route);
    window.location.hash = route === '/' ? '' : route;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openBooking = (opts: Omit<BookingModalInitial, 'open'>) => {
    setBookingModal({ ...opts, open: true });
  };

  return (
    <>
      {quotaBanner && (
        <div
          role="alert"
          className="sticky top-0 z-50 flex items-center justify-between gap-4 bg-amber-50 border-b border-amber-300 px-4 py-2.5 text-sm text-amber-950"
        >
          <span>
            Google Maps Platform demo quota reached (hourly or daily limit). Requests will resume once the quota window resets, or you can{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-medium hover:text-amber-800"
            >
              switch to your own billing-enabled Cloud project key in Secrets
            </a>
            .
          </span>
          <button
            type="button"
            onClick={() => setQuotaBanner(false)}
            aria-label="Dismiss"
            className="text-amber-700 hover:text-amber-950 font-semibold cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {!authReady ? (
        <div className="min-h-screen bg-[#F4EFE6] text-[#14291E] flex flex-col items-center justify-center p-6 text-center">
          <p className="font-serif text-2xl tracking-[0.14em] uppercase font-semibold mb-2">
            AURA ATHLETICS
          </p>
          <p className="text-xs uppercase tracking-[0.2em] text-[#6A655C] animate-pulse">
            Verifying Sanctuary Membership...
          </p>
        </div>
      ) : !user ? (
        <LoginGate />
      ) : (
        <div className="min-h-screen flex flex-col bg-[#F4EFE6] text-[#1A1D19]">
          <Navbar
            currentRoute={currentRoute}
            onNavigate={navigate}
            onReserveTour={() =>
              openBooking({
                bookingType: 'tour',
                clubId: selectedClubId,
                discipline: 'Private Sanctuary Tour',
              })
            }
          />

          <div className="flex-1">
            <AnimatePresence mode="wait">
              <motion.main
                key={currentRoute}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {currentRoute === '/' && (
                  <HomePage
                    onNavigate={navigate}
                    onOpenBooking={openBooking}
                    onOpenAiConsultation={() => setAiOpen(true)}
                    selectedClubId={selectedClubId}
                    onSelectClub={setSelectedClubId}
                  />
                )}
                {currentRoute !== '/' && (
                  <Suspense fallback={<PageLoader />}>
                    {currentRoute === '/club' && <ClubPage onOpenBooking={openBooking} />}
                    {currentRoute === '/locations' && <LocationsPage onOpenBooking={openBooking} />}
                    {currentRoute === '/training' && (
                      <TrainingPage
                        onOpenBooking={openBooking}
                        onOpenAiConsultation={() => setAiOpen(true)}
                      />
                    )}
                    {currentRoute === '/memberships' && <MembershipsPage />}
                    {currentRoute === '/journal' && <JournalPage />}
                    {currentRoute === '/profile' && <ProfilePage />}
                  </Suspense>
                )}
              </motion.main>
            </AnimatePresence>
          </div>

          <Footer
            onNavigate={navigate}
            selectedClubId={selectedClubId}
            onSelectClub={setSelectedClubId}
          />

          <AuthModal />
          <BookingModal
            initial={bookingModal}
            onClose={() => setBookingModal((prev) => ({ ...prev, open: false }))}
          />
          <AiConsultationModal
            open={aiOpen}
            onClose={() => setAiOpen(false)}
            onBookCoach={(coachName) =>
              openBooking({
                bookingType: 'consultation',
                clubId: selectedClubId,
                discipline: 'Personalized Performance Consultation',
                coachName,
              })
            }
          />
          <LiveToastStack />
        </div>
      )}
    </>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ErrorBoundary>
  );
}
