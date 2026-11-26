import React, { useState } from 'react';
import { Sparkles, X } from 'lucide-react';
import { CLUB_LOCATIONS } from '../data/clubData';

interface ProtocolResult {
  title: string;
  recommendedCoach: string;
  club: string;
  summary: string;
  weeklyBlocks: { day: string; focus: string; suite: string }[];
  recoveryGuidance: string;
}

interface AiConsultationModalProps {
  open: boolean;
  onClose: () => void;
  onBookCoach: (coachName: string) => void;
}

export const AiConsultationModal: React.FC<AiConsultationModalProps> = ({
  open,
  onClose,
  onBookCoach,
}) => {
  const [goal, setGoal] = useState('Athletic Longevity & Strength');
  const [frequency, setFrequency] = useState('3–4 sessions weekly');
  const [preferredClub, setPreferredClub] = useState(CLUB_LOCATIONS[0].name);
  const [focusArea, setFocusArea] = useState('Olympic Strength & Contrast Thermal');
  const [loading, setLoading] = useState(false);
  const [protocol, setProtocol] = useState<ProtocolResult | null>(null);

  if (!open) return null;

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/ai-consultation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ goal, frequency, preferredClub, focusArea }),
      });
      const data = (await res.json()) as { protocol?: ProtocolResult };
      if (data.protocol) {
        setProtocol(data.protocol);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Performance Plan Consultation"
      className="fixed inset-0 z-50 bg-[#101C15]/60 backdrop-blur-sm flex items-center justify-center p-4"
    >
      <div className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl relative">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close performance consultation"
          className="absolute top-4 right-4 p-2 rounded-lg text-[#6A655C] hover:text-[#14291E] hover:bg-[#EFE9DD] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <p className="text-[11px] uppercase tracking-[0.2em] text-[#6A655C] mb-1">
          Performance Intelligence
        </p>
        <h2 className="font-serif text-3xl text-[#14291E] mb-2">
          Personalized Performance Plan
        </h2>
        <p className="text-sm text-[#5C584F] mb-5">
          Calibrate a weekly training and thermal recovery cadence matched to one of our Master Coaches.
        </p>

        <form onSubmit={(e) => void handleGenerate(e)} className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 mb-6">
          <div>
            <label className="block text-xs font-medium text-[#5C584F] mb-1">Primary Objective</label>
            <select
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              className="w-full px-3 py-2 bg-[#F4EFE6] border border-[#D9D0C0] rounded-lg text-sm text-[#1A1D19]"
            >
              <option>Athletic Longevity & Strength</option>
              <option>Postural Biomechanics & Reformer</option>
              <option>VO2 Max & Metabolic Conditioning</option>
              <option>Executive Stress Reset & Recovery</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C584F] mb-1">Weekly Cadence</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full px-3 py-2 bg-[#F4EFE6] border border-[#D9D0C0] rounded-lg text-sm text-[#1A1D19]"
            >
              <option>2 sessions weekly</option>
              <option>3–4 sessions weekly</option>
              <option>5+ sessions weekly</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C584F] mb-1">Home Sanctuary</label>
            <select
              value={preferredClub}
              onChange={(e) => setPreferredClub(e.target.value)}
              className="w-full px-3 py-2 bg-[#F4EFE6] border border-[#D9D0C0] rounded-lg text-sm text-[#1A1D19]"
            >
              {CLUB_LOCATIONS.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-[#5C584F] mb-1">Focus Modality</label>
            <select
              value={focusArea}
              onChange={(e) => setFocusArea(e.target.value)}
              className="w-full px-3 py-2 bg-[#F4EFE6] border border-[#D9D0C0] rounded-lg text-sm text-[#1A1D19]"
            >
              <option>Olympic Strength & Contrast Thermal</option>
              <option>Reformer Pilates & Spinal Mobility</option>
              <option>Zone 2 Aerobic & Cedar Sauna</option>
            </select>
          </div>
          <div className="sm:col-span-2 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-5 bg-[#14291E] text-[#F4EFE6] text-xs font-medium tracking-wide rounded-lg hover:bg-[#1E3B2C] transition-colors flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{loading ? 'Composing Bespoke Protocol...' : 'Generate Performance Blueprint'}</span>
            </button>
          </div>
        </form>

        {protocol && (
          <div className="border-t border-[#E3DCCF] pt-5 space-y-4">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-serif text-2xl text-[#14291E]">{protocol.title}</h3>
              <span className="text-xs text-[#6A655C]">
                Lead Coach: <strong className="text-[#14291E]">{protocol.recommendedCoach}</strong>
              </span>
            </div>
            <p className="text-sm text-[#5C584F] leading-relaxed">{protocol.summary}</p>
            <div className="space-y-2">
              {protocol.weeklyBlocks.map((b, idx) => (
                <div
                  key={idx}
                  className="bg-[#F4EFE6] border border-[#E3DCCF] rounded-lg px-3.5 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1"
                >
                  <div>
                    <span className="text-[11px] font-mono text-[#6A655C] mr-2">{b.day}</span>
                    <span className="text-xs font-semibold text-[#1A1D19]">{b.focus}</span>
                  </div>
                  <span className="text-xs text-[#5C584F]">{b.suite}</span>
                </div>
              ))}
            </div>
            <p className="text-xs text-[#5C584F] bg-[#EFE9DD] rounded-lg px-3.5 py-2.5">
              <strong className="text-[#14291E]">Thermal Guidance:</strong> {protocol.recoveryGuidance}
            </p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onBookCoach(protocol.recommendedCoach);
                }}
                className="px-5 py-2.5 bg-[#14291E] text-[#F4EFE6] text-xs font-medium rounded-lg hover:bg-[#1E3B2C] cursor-pointer"
              >
                Book 1-on-1 with {protocol.recommendedCoach}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
