import React, { useState } from 'react';
import { ExternalLink, Lock, MapPin, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { CLUB_LOCATIONS, IMAGES } from '../data/clubData';
import { ThreeDTiltCard } from './ThreeDTiltCard';

export const LoginGate: React.FC = () => {
  const { signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const flagship = CLUB_LOCATIONS[0]; // Sarojini Nagar Market Flagship

  const handleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to complete sign-in. Please allow popups and try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4EFE6] text-[#1A1D19] flex flex-col justify-between">
      {/* Top Minimal Header */}
      <header className="border-b border-[#E3DCCF] bg-[#F4EFE6]/92 backdrop-blur-md">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 h-16 sm:h-[72px] flex items-center justify-between gap-4">
          <span className="font-serif text-lg sm:text-xl tracking-[0.14em] uppercase font-semibold text-[#14291E]">
            AURA ATHLETICS
          </span>
          <a
            href={flagship.googleMapsUri}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#14291E] hover:underline underline-offset-4"
          >
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>Sarojini Nagar Market, New Delhi</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
        </div>
      </header>

      {/* Main Centered Login Sanctuary */}
      <main className="flex-1 flex items-center">
        <div className="max-w-[1280px] w-full mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left: Mandatory Sign-In Card */}
            <div className="lg:col-span-6 space-y-6">
              <div>
                <p className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-3">
                  <Lock className="w-3.5 h-3.5 text-[#14291E]" />
                  <span>PRIVATE MEMBERS GATE · NEW DELHI</span>
                </p>
                <h1
                  className="font-serif text-[#14291E] font-medium leading-[1.05] tracking-[-0.015em] mb-4"
                  style={{ fontSize: 'clamp(2.25rem, 4vw, 3.5rem)', textWrap: 'balance' }}
                >
                  Sign In to Enter the Aura Sanctuary.
                </h1>
                <p className="text-sm sm:text-[15px] text-[#5C584F] leading-relaxed max-w-lg">
                  Aura Athletics is a private performance sanctuary in Sarojini Nagar Market, New Delhi. Please authenticate with your member account to unlock live studio bookings, coach consultations, and club intelligence.
                </p>
              </div>

              <ThreeDTiltCard intensity={3}>
                <div className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl p-6 sm:p-7 shadow-md space-y-5 max-w-lg">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.18em] text-[#6A655C] mb-1">
                      AUTHENTICATION REQUIRED
                    </p>
                    <h2 className="font-serif text-2xl text-[#14291E]">
                      Member Sanctuary Login
                    </h2>
                  </div>

                  {error && (
                    <div className="px-3.5 py-2.5 rounded-lg bg-[#FDF2F0] border border-[#E5B9B1] text-xs text-[#7D2B1F]">
                      {error}
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void handleSignIn()}
                    className="w-full py-3.5 px-5 bg-[#14291E] text-[#F4EFE6] text-sm font-medium rounded-xl hover:bg-[#1E3B2C] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer shadow-sm"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{loading ? 'Verifying Member Pass...' : 'Continue with Google to Enter'}</span>
                  </button>

                  <div className="pt-3 border-t border-[#EAE3D5] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#5C584F]">
                    <a
                      href={flagship.googleMapsUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-medium text-[#14291E] hover:underline underline-offset-4"
                    >
                      <MapPin className="w-3.5 h-3.5 shrink-0" />
                      <span>Tap for Sarojini Nagar Market Map</span>
                      <ExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                    <span className="text-[11px] text-[#7A7469]">Instant Multi-Device Sync</span>
                  </div>
                </div>
              </ThreeDTiltCard>
            </div>

            {/* Right: 3D Floated Architectural Preview */}
            <div className="lg:col-span-6">
              <ThreeDTiltCard intensity={4} floatSlow>
                <div className="relative h-[320px] sm:h-[420px] lg:h-[460px] rounded-2xl overflow-hidden border border-[#DCD4C6] bg-[#DDD5C5] shadow-lg">
                  <img
                    src={IMAGES.hero}
                    alt="Aura Athletics Sarojini Nagar Market New Delhi athletic sanctuary"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#101D16]/65 via-transparent to-transparent" />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-[#FAF8F4]">
                    <div>
                      <p className="text-[10px] uppercase tracking-[0.2em] text-[#E3DCCF]">
                        FLAGSHIP SANCTUARY · NEW DELHI
                      </p>
                      <p className="font-serif text-2xl sm:text-3xl">
                        Sarojini Nagar Market
                      </p>
                    </div>
                    <a
                      href={flagship.googleMapsUri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#FAF8F4]/95 text-[#14291E] text-xs font-medium hover:bg-white transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
                    >
                      <MapPin className="w-3.5 h-3.5" />
                      <span>Open in Google Maps</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>
                </div>
              </ThreeDTiltCard>
            </div>
          </div>
        </div>
      </main>

      {/* Minimal Footer */}
      <footer className="border-t border-[#E3DCCF] py-4 px-4 sm:px-6 lg:px-10 text-center text-[11px] text-[#7A7469]">
        © 2026 Aura Athletics · Sarojini Nagar Market, New Delhi 110023 · Private Members Sanctuary
      </footer>
    </div>
  );
};
