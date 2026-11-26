import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const AuthModal: React.FC = () => {
  const { authModalOpen, setAuthModalOpen, signInWithGoogle } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!authModalOpen) return null;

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
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Member Sign In"
      className="fixed inset-0 z-50 bg-[#101C15]/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl max-w-md w-full p-7 shadow-2xl relative">
        <button
          type="button"
          onClick={() => setAuthModalOpen(false)}
          aria-label="Close sign in dialog"
          className="absolute top-4 right-4 p-2 rounded-lg text-[#6A655C] hover:text-[#14291E] hover:bg-[#EFE9DD] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <p className="text-[11px] uppercase tracking-[0.2em] text-[#6A655C] mb-2">
          Member Sanctuary Access
        </p>
        <h2 className="font-serif text-3xl text-[#14291E] mb-2">
          Sign in to Aura Athletics
        </h2>
        <p className="text-sm text-[#5C584F] leading-relaxed mb-6">
          Access your private digital club pass, manage class reservations across New Delhi, and receive real-time push alerts.
        </p>

        {error && (
          <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-[#FDF2F0] border border-[#E5B9B1] text-xs text-[#7D2B1F]">
            {error}
          </div>
        )}

        <button
          type="button"
          disabled={loading}
          onClick={() => void handleSignIn()}
          className="w-full py-3 px-5 bg-[#14291E] text-[#F4EFE6] text-sm font-medium rounded-lg hover:bg-[#1E3B2C] transition-colors flex items-center justify-center gap-2.5 disabled:opacity-60 cursor-pointer"
        >
          <ShieldCheck className="w-4 h-4" />
          <span>{loading ? 'Connecting Sanctuary...' : 'Continue with Google'}</span>
        </button>

        <p className="mt-4 text-[11px] text-[#7A7469] text-center leading-relaxed">
          Authenticated sessions sync securely across desktop, tablet, and mobile devices.
        </p>
      </div>
    </div>
  );
};
