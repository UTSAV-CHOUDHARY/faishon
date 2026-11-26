import React, { useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { JOURNAL_ARTICLES, JournalArticle } from '../data/clubData';
import { ThreeDTiltCard } from '../components/ThreeDTiltCard';

export const JournalPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [activeArticle, setActiveArticle] = useState<JournalArticle | null>(null);

  const categories = ['All', 'Training Philosophy', 'Recovery Science', 'Biomechanics', 'Longevity'];
  const filtered =
    selectedCategory === 'All'
      ? JOURNAL_ARTICLES
      : JOURNAL_ARTICLES.filter((a) => a.category === selectedCategory);

  if (activeArticle) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-6">
        <button
          type="button"
          onClick={() => setActiveArticle(null)}
          className="inline-flex items-center gap-2 text-xs font-medium text-[#14291E] hover:underline cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to The Journal</span>
        </button>

        <div className="space-y-3">
          <div className="flex items-center gap-2 text-xs text-[#6A655C]">
            <span>{activeArticle.category}</span>
            <span aria-hidden="true">·</span>
            <span>{activeArticle.date}</span>
            <span aria-hidden="true">·</span>
            <span>{activeArticle.readTime}</span>
          </div>
          <h1 className="font-serif text-4xl sm:text-5xl text-[#14291E] leading-tight">
            {activeArticle.title}
          </h1>
          <p className="text-xs font-medium text-[#5C584F]">{activeArticle.author}</p>
        </div>

        <div className="h-64 sm:h-80 rounded-2xl overflow-hidden border border-[#DFD7C8] bg-[#DDD5C5]">
          <img
            src={activeArticle.image}
            alt={activeArticle.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>

        <div className="space-y-5 text-[15px] text-[#2B2E29] leading-relaxed pt-2">
          {activeArticle.body.map((para, idx) => (
            <p key={idx}>{para}</p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-14 space-y-10">
      <div className="max-w-2xl">
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#6A655C] font-medium mb-2">
          THE AURA JOURNAL
        </p>
        <h1 className="font-serif text-4xl sm:text-5xl text-[#14291E] leading-tight mb-3">
          Notes on Strength, Architecture & Longevity
        </h1>
        <p className="text-sm sm:text-base text-[#5C584F] leading-relaxed">
          Research dispatches and practical training monographs authored by our New Delhi performance directors.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              selectedCategory === cat
                ? 'bg-[#14291E] text-[#F4EFE6]'
                : 'bg-[#FAF8F4] border border-[#DDD5C5] text-[#5C584F]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filtered.map((article) => (
          <ThreeDTiltCard key={article.id} intensity={3}>
            <button
              type="button"
              onClick={() => setActiveArticle(article)}
              className="w-full h-full text-left bg-[#FAF8F4] border border-[#DFD7C8] rounded-2xl overflow-hidden flex flex-col hover:border-[#14291E] transition-colors cursor-pointer"
            >
              <div className="h-56 overflow-hidden bg-[#DDD5C5]">
                <img
                  src={article.image}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#6A655C] mb-2">
                    <span>{article.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readTime}</span>
                  </div>
                  <h2 className="font-serif text-2xl sm:text-3xl text-[#14291E] mb-2">
                    {article.title}
                  </h2>
                  <p className="text-sm text-[#5C584F] leading-relaxed">{article.excerpt}</p>
                </div>

                <div className="flex items-center justify-between text-xs font-medium text-[#14291E] pt-2 border-t border-[#EAE3D5]">
                  <span>{article.author}</span>
                  <span className="inline-flex items-center gap-1">
                    Read Essay <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            </button>
          </ThreeDTiltCard>
        ))}
      </div>
    </div>
  );
};
