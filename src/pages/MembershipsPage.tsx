import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { MEMBERSHIP_TIERS, MembershipTierId } from '../data/clubData';
import { useAuth } from '../context/AuthContext';
import { ThreeDTiltCard } from '../components/ThreeDTiltCard';

export const MembershipsPage: React.FC = () => {
  const { profile, updateMembershipTier } = useAuth();
  const [annualBilling, setAnnualBilling] = useState(false);

  const handleSelect = (id: Exclude<MembershipTierId, 'none'>) => {
    void updateMembershipTier(id);
  };

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-2">
            PRIVILEGES & RESIDENCY
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#14291E] leading-tight mb-3">
            Memberships Designed Around Your Life
          </h1>
          <p className="text-sm sm:text-base text-[#5C584F] leading-relaxed">
            Every tier preserves our strict floor capacity cap and grants access to bespoke recovery suites.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#EAE3D5] rounded-lg self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setAnnualBilling(false)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              !annualBilling ? 'bg-[#FAF8F4] text-[#14291E] shadow-xs' : 'text-[#5C584F]'
            }`}
          >
            Monthly
          </button>
          <button
            type="button"
            onClick={() => setAnnualBilling(true)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer ${
              annualBilling ? 'bg-[#FAF8F4] text-[#14291E] shadow-xs' : 'text-[#5C584F]'
            }`}
          >
            Annual (-15%)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {MEMBERSHIP_TIERS.map((tier) => {
          const price = annualBilling ? tier.annualMonthlyPrice : tier.monthlyPrice;
          const isCurrent = profile?.membershipTier === tier.id;
          return (
            <ThreeDTiltCard key={tier.id} intensity={3.5} className="h-full">
              <div
                className={`relative h-full rounded-2xl p-6 sm:p-7 flex flex-col justify-between ${
                  tier.featured
                    ? 'bg-[#FAF8F4] border-2 border-[#14291E] shadow-md'
                    : 'bg-[#FAF8F4] border border-[#DFD7C8]'
                }`}
              >
                {tier.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3.5 py-1 rounded-md bg-[#14291E] text-[#F4EFE6] text-[10px] font-semibold uppercase tracking-[0.16em] whitespace-nowrap">
                    {tier.badge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <p className="text-[11px] uppercase tracking-[0.2em] text-[#6A655C] font-semibold">
                      {tier.name}
                    </p>
                    {isCurrent && (
                      <span className="text-[11px] font-medium text-[#14291E]">Current Plan</span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-1.5 mb-2">
                    <span className="font-serif text-4xl text-[#14291E] tabular-nums">₹{price}</span>
                    <span className="text-xs text-[#6A655C]">/ mo</span>
                  </div>
                  <p className="text-xs text-[#5C584F] mb-5">{tier.tagline}</p>

                  <ul className="space-y-2.5 mb-6 border-t border-[#EAE3D5] pt-5">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-xs text-[#2B2E29]">
                        <Check className="w-3.5 h-3.5 text-[#14291E] shrink-0 mt-0.5" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  onClick={() => handleSelect(tier.id)}
                  className={`w-full py-2.5 px-4 rounded-lg text-xs font-medium tracking-wide transition-colors cursor-pointer ${
                    tier.featured
                      ? 'bg-[#14291E] text-[#F4EFE6] hover:bg-[#1E3B2C]'
                      : 'border border-[#CFC7B7] bg-[#F4EFE6] text-[#14291E] hover:border-[#14291E]'
                  }`}
                >
                  {isCurrent ? 'Active Membership' : tier.ctaLabel}
                </button>
              </div>
            </ThreeDTiltCard>
          );
        })}
      </div>

      {/* Comparison Matrix */}
      <div className="bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl p-6 sm:p-8 overflow-x-auto">
        <h2 className="font-serif text-2xl sm:text-3xl text-[#14291E] mb-5">
          Sanctuary Privilege Comparison
        </h2>
        <table className="w-full min-w-[540px] text-left text-xs">
          <thead>
            <tr className="border-b border-[#E1D9CA] text-[#6A655C] uppercase tracking-wider">
              <th className="py-3 pr-4 font-medium">Privilege</th>
              <th className="py-3 px-4 font-medium">Atelier</th>
              <th className="py-3 px-4 font-medium text-[#14291E]">Bespoke</th>
              <th className="py-3 pl-4 font-medium">Residency</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EDE7DA] text-[#2B2E29]">
            <tr>
              <td className="py-3.5 pr-4 font-medium">New Delhi Club Access</td>
              <td className="py-3.5 px-4">1 Home Club</td>
              <td className="py-3.5 px-4">All 3 Clubs</td>
              <td className="py-3.5 pl-4">All 3 + Private Suites</td>
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-medium">1-on-1 Master Coaching</td>
              <td className="py-3.5 px-4">Preferred Rate</td>
              <td className="py-3.5 px-4 tabular-nums">2 / month</td>
              <td className="py-3.5 pl-4 tabular-nums">6 / month</td>
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-medium">Thermal & Plunge Suites</td>
              <td className="py-3.5 px-4">Included</td>
              <td className="py-3.5 px-4">Priority Access</td>
              <td className="py-3.5 pl-4">Private Reserve</td>
            </tr>
            <tr>
              <td className="py-3.5 pr-4 font-medium">Dedicated Cedar Locker & Valet</td>
              <td className="py-3.5 px-4">Day Use</td>
              <td className="py-3.5 px-4">Dedicated Locker</td>
              <td className="py-3.5 pl-4">Locker + Kit Laundering</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
};
