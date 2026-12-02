import { ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useState } from 'react';
import { useRouter } from '../context/RouterContext.tsx';
import { PROTECTION_PROGRAMS } from '../data/programsData.ts';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function ProtectionProgramsSection() {
  const { navigate } = useRouter();
  const [activeProgIdx, setActiveProgIdx] = useState(0);
  const activeProgram = PROTECTION_PROGRAMS[activeProgIdx] ?? PROTECTION_PROGRAMS[0];

  return (
    <section className="py-20 md:py-28 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.48, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 space-y-8"
          >
            <div className="space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
                Programs
              </div>
              <h2 className="font-serif text-[32px] md:text-[38px] leading-[1.15] font-medium text-[#0D2438]">
                Protection tools you can launch right here
              </h2>
            </div>

            <div className="space-y-3">
              {PROTECTION_PROGRAMS.map((prog, idx) => {
                const isActive = idx === activeProgIdx;
                return (
                  <button
                    key={prog.slug}
                    type="button"
                    onClick={() => setActiveProgIdx(idx)}
                    className={`block w-full text-left font-serif text-[20px] transition-colors cursor-pointer py-1 ${
                      isActive
                        ? 'text-[#0D2438] font-semibold'
                        : 'text-[#94A3B8] hover:text-[#4A5D6E]'
                    }`}
                  >
                    {isActive ? `— ${prog.title}` : prog.title}
                  </button>
                );
              })}
            </div>

            <div className="hidden lg:block w-36 h-24 opacity-50 motif-plus-grid" />
          </motion.div>

          <div className="lg:col-span-7 relative">
            <div className="flex items-stretch gap-6">
              <div className="flex-1 relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeProgram.slug}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.28, ease: EASE_OUT_EXPO }}
                  >
                    <div className="aspect-[4/3] w-full max-w-[460px] bg-[#EEF3F7] border border-[#DCE4EC] overflow-hidden">
                      <img
                        src={activeProgram.imagePrimary}
                        alt={activeProgram.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="bg-[#0D2438] text-white p-7 md:p-8 max-w-sm lg:ml-auto lg:-mt-28 relative z-10 space-y-4 shadow-sm">
                      <p className="text-[14px] leading-relaxed text-slate-200">
                        {activeProgram.shortDesc}
                      </p>
                      <div className="flex flex-wrap items-center gap-4 pt-1">
                        <button
                          type="button"
                          onClick={() => navigate(`/protection/${activeProgram.slug}`)}
                          className="inline-flex items-center gap-2 text-[13px] font-medium text-white border-b border-white/60 pb-0.5 hover:border-white cursor-pointer"
                        >
                          <span>Explore Lab</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => navigate('/analyzer')}
                          className="text-[13px] font-medium text-slate-300 hover:text-white cursor-pointer"
                        >
                          Open Tool
                        </button>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="hidden sm:flex flex-col items-center justify-center gap-4 py-8">
                {PROTECTION_PROGRAMS.map((prog, idx) => (
                  <button
                    key={prog.slug}
                    type="button"
                    aria-label={`Select ${prog.title}`}
                    onClick={() => setActiveProgIdx(idx)}
                    className={`transition-all cursor-pointer ${
                      idx === activeProgIdx
                        ? 'w-5 h-5 rounded-full border border-[#0D2438] flex items-center justify-center'
                        : 'w-2 h-2 rounded-full bg-[#CBD5E1] hover:bg-[#64748B]'
                    }`}
                  >
                    {idx === activeProgIdx && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#0D2438]" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
