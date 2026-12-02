import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';
import { useRouter } from '../context/RouterContext.tsx';
import { EDITORIAL_IMAGES } from '../data/programsData.ts';
import type { AdvisoryRecord } from '../types/index.ts';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface BriefingsSectionProps {
  advisories: AdvisoryRecord[];
}

export function BriefingsSection({ advisories }: BriefingsSectionProps) {
  const { navigate } = useRouter();

  return (
    <section className="bg-[#0D2438] text-white py-20 md:py-24">
      <div className="max-w-[1200px] mx-auto px-6 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="flex flex-col sm:flex-row sm:items-end justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
              Briefings
            </div>
            <h2 className="font-serif text-[32px] md:text-[38px] font-medium">
              Fraud awareness briefings & advisories
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/awareness')}
            className="inline-flex items-center gap-2 text-[13px] font-medium text-white border-b border-white/60 pb-1 hover:border-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View All Guides</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {advisories.map((adv, idx) => (
            <motion.button
              key={adv.id}
              type="button"
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.48, delay: idx * 0.08, ease: EASE_OUT_EXPO }}
              whileHover={{ y: -3 }}
              onClick={() => navigate(`/awareness/${adv.slug}`)}
              className="group text-left bg-[#16334D] border border-white/10 hover:border-white/30 transition-colors overflow-hidden flex flex-col cursor-pointer"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#081826]">
                <img
                  src={
                    idx === 0
                      ? EDITORIAL_IMAGES.workshopSeminar
                      : idx === 1
                        ? EDITORIAL_IMAGES.forensicsTeam
                        : EDITORIAL_IMAGES.programLab
                  }
                  alt={adv.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                <div className="space-y-2">
                  <div className="text-[12px] text-slate-300 flex items-center gap-2">
                    <span>{adv.category}</span>
                    <span aria-hidden="true">·</span>
                    <span>{adv.readTime}</span>
                  </div>
                  <h3 className="font-serif text-[20px] leading-snug font-medium text-white">
                    {adv.title}
                  </h3>
                  <p className="text-[13px] text-slate-300 leading-relaxed line-clamp-2">
                    {adv.summary}
                  </p>
                </div>
                <div className="inline-flex items-center gap-2 text-[13px] font-medium text-white pt-2">
                  <span>Read Briefing</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </section>
  );
}
