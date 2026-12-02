import { ArrowRight, BookOpen } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { useRouter } from '../context/RouterContext.tsx';
import { EDITORIAL_IMAGES } from '../data/programsData.ts';
import { api } from '../services/api.ts';
import type { AdvisoryRecord } from '../types/index.ts';

export function AwarenessPage() {
  const { navigate } = useRouter();
  const [advisories, setAdvisories] = useState<AdvisoryRecord[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getAdvisories()
      .then((res) => setAdvisories(res.advisories))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['All', ...Array.from(new Set(advisories.map((a) => a.category)))];
  const visible =
    categoryFilter === 'All'
      ? advisories
      : advisories.filter((a) => a.category === categoryFilter);

  return (
    <div className="bg-white min-h-[calc(100vh-80px)] py-14 md:py-20">
      <div className="max-w-[1200px] mx-auto px-6 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end border-b border-[#DCE4EC] pb-10">
          <div className="lg:col-span-7 space-y-3">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
              Fraud Awareness Library
            </div>
            <h1 className="font-serif text-[38px] md:text-[46px] leading-[1.1] font-medium text-[#0D2438]">
              Practical Field Guides to Stop Everyday Scams
            </h1>
          </div>
          <div className="lg:col-span-5">
            <p className="text-[15px] text-[#4A5D6E] leading-relaxed">
              Structured briefings written by security analysts to help individuals, families, and
              finance teams spot impersonation tactics before money or credentials leave your hand.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategoryFilter(cat)}
              className={`px-4 py-2 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                categoryFilter === cat
                  ? 'bg-[#0D2438] text-white'
                  : 'bg-[#F5F8FA] text-[#4A5D6E] border border-[#DCE4EC] hover:text-[#0D2438]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[1, 2].map((i) => (
              <div key={i} className="h-72 bg-[#F5F8FA] border border-[#DCE4EC] animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {visible.map((adv, idx) => (
              <motion.article
                key={adv.id}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: idx * 0.05, ease: [0.16, 1, 0.3, 1] }}
                onClick={() => navigate(`/awareness/${adv.slug}`)}
                className="group border border-[#DCE4EC] bg-white hover:border-[#0D2438] transition-colors cursor-pointer flex flex-col"
              >
                <div className="aspect-[16/9] bg-[#EEF3F7] overflow-hidden">
                  <img
                    src={
                      idx % 3 === 0
                        ? EDITORIAL_IMAGES.workshopSeminar
                        : idx % 3 === 1
                          ? EDITORIAL_IMAGES.forensicsTeam
                          : EDITORIAL_IMAGES.aboutBriefing
                    }
                    alt={adv.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </div>
                <div className="p-7 flex-1 flex flex-col justify-between space-y-5">
                  <div className="space-y-3">
                    <div className="text-[12px] text-[#526577] flex items-center gap-2">
                      <span>{adv.category}</span>
                      <span aria-hidden="true">·</span>
                      <span>{adv.dateLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span>{adv.readTime}</span>
                    </div>
                    <h2 className="font-serif text-[24px] leading-snug font-medium text-[#0D2438]">
                      {adv.title}
                    </h2>
                    <p className="text-[14px] text-[#4A5D6E] leading-relaxed">{adv.summary}</p>
                  </div>
                  <div className="flex items-center justify-between pt-4 border-t border-[#DCE4EC] text-[13px]">
                    <span className="text-[#526577]">
                      By {adv.authorName} · {adv.authorRole}
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-[#0D2438]">
                      <BookOpen className="w-4 h-4" />
                      <span>Read</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
