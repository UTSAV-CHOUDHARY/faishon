import React, { useState } from 'react';
import { Bell, Menu, User as UserIcon, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NotificationCenter } from './NotificationCenter';

export type AppRoute =
  | '/'
  | '/club'
  | '/locations'
  | '/training'
  | '/memberships'
  | '/journal'
  | '/profile';

interface NavbarProps {
  currentRoute: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onReserveTour: () => void;
}

const NAV_ITEMS: { label: string; route: AppRoute }[] = [
  { label: 'The Club', route: '/club' },
  { label: 'Locations', route: '/locations' },
  { label: 'Private Training', route: '/training' },
  { label: 'Memberships', route: '/memberships' },
  { label: 'The Journal', route: '/journal' },
];

export const Navbar: React.FC<NavbarProps> = ({
  currentRoute,
  onNavigate,
  onReserveTour,
}) => {
  const { user, profile, unreadCount, setAuthModalOpen } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const handleLinkClick = (route: AppRoute) => {
    setMobileMenuOpen(false);
    onNavigate(route);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F4EFE6]/92 backdrop-blur-md border-b border-[#E3DCCF]">
      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand Wordmark (Single Element) */}
        <button
          type="button"
          onClick={() => handleLinkClick('/')}
          className="font-serif text-lg sm:text-xl tracking-[0.14em] uppercase font-semibold text-[#14291E] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#14291E] rounded"
        >
          AURA ATHLETICS
        </button>

        {/* Zone 2: Primary Navigation Links (Desktop) */}
        <nav aria-label="Primary" className="hidden lg:flex items-center gap-7">
          {NAV_ITEMS.map((item) => {
            const active = currentRoute === item.route;
            return (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`text-[13px] font-medium tracking-wide whitespace-nowrap shrink-0 py-1 border-b transition-colors cursor-pointer ${
                  active
                    ? 'text-[#14291E] border-[#14291E]'
                    : 'text-[#5C584F] border-transparent hover:text-[#14291E] hover:border-[#C5BBA8]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action + Real-Time Notifications & Account */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onReserveTour}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 bg-[#14291E] text-[#F4EFE6] text-xs font-medium tracking-wide rounded-lg hover:bg-[#1E3B2C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Reserve a Tour
          </button>

          {/* Real-Time Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((prev) => !prev)}
              aria-label="Real-time club notifications"
              className="relative w-10 h-10 rounded-lg border border-[#DCD4C6] bg-[#FAF8F4] text-[#1A1D19] flex items-center justify-center hover:border-[#14291E] transition-colors cursor-pointer"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#14291E] text-[#F4EFE6] text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
            {notifOpen && <NotificationCenter onClose={() => setNotifOpen(false)} />}
          </div>

          {/* Member Profile / Sign In */}
          {user ? (
            <button
              type="button"
              onClick={() => handleLinkClick('/profile')}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#DCD4C6] bg-[#FAF8F4] hover:border-[#14291E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              aria-label="Open member sanctuary profile"
            >
              {profile?.photoURL || user.photoURL ? (
                <img
                  src={profile?.photoURL || user.photoURL || ''}
                  alt={profile?.displayName || 'Member'}
                  referrerPolicy="no-referrer"
                  className="w-6 h-6 rounded-full object-cover"
                />
              ) : (
                <UserIcon className="w-4 h-4 text-[#14291E]" />
              )}
              <span className="hidden md:inline text-xs font-medium text-[#1A1D19] max-w-[110px] truncate">
                {profile?.displayName?.split(' ')[0] || 'Member'}
              </span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCD4C6] bg-[#FAF8F4] text-xs font-medium text-[#1A1D19] hover:border-[#14291E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <UserIcon className="w-3.5 h-3.5 text-[#14291E]" />
              <span>Member Login</span>
            </button>
          )}

          {/* Mobile Drawer Trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden w-10 h-10 rounded-lg border border-[#DCD4C6] bg-[#FAF8F4] text-[#1A1D19] flex items-center justify-center cursor-pointer"
          >
            {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Responsive Mobile & Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#FAF8F4] border-t border-[#E3DCCF] px-4 py-4 space-y-2 shadow-lg">
          <div className="grid grid-cols-1 gap-1">
            <button
              type="button"
              onClick={() => handleLinkClick('/')}
              className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                currentRoute === '/' ? 'bg-[#14291E] text-[#F4EFE6]' : 'text-[#1A1D19] hover:bg-[#EFE9DD]'
              }`}
            >
              Sanctuary Overview
            </button>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => handleLinkClick(item.route)}
                className={`text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  currentRoute === item.route
                    ? 'bg-[#14291E] text-[#F4EFE6]'
                    : 'text-[#1A1D19] hover:bg-[#EFE9DD]'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <div className="pt-3 border-t border-[#E3DCCF] flex flex-col sm:flex-row gap-2">
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onReserveTour();
              }}
              className="w-full py-2.5 px-4 bg-[#14291E] text-[#F4EFE6] text-xs font-medium rounded-lg text-center"
            >
              Reserve a Tour
            </button>
            {!user ? (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setAuthModalOpen(true);
                }}
                className="w-full py-2.5 px-4 border border-[#D4CCB9] bg-[#F4EFE6] text-[#1A1D19] text-xs font-medium rounded-lg text-center"
              >
                Member Login
              </button>
            ) : (
              <button
                type="button"
                onClick={() => handleLinkClick('/profile')}
                className="w-full py-2.5 px-4 border border-[#D4CCB9] bg-[#F4EFE6] text-[#1A1D19] text-xs font-medium rounded-lg text-center"
              >
                Member Sanctuary
              </button>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
