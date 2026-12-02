import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';
import { useRouter } from '../context/RouterContext.tsx';
import { EDITORIAL_IMAGES } from '../data/programsData.ts';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function AboutMissionSection() {
  const { navigate } = useRouter();

  return (
    <section id="about" className="bg-[#EEF3F7] pt-20 pb-16 md:pt-28 md:pb-20 overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-7 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.52, ease: EASE_OUT_EXPO }}
              className="relative z-20 bg-[#0D2438] text-white p-8 md:p-10 max-w-md lg:mb-[-56px] shadow-sm"
            >
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300 text-right mb-3">
                About
              </div>
              <h2 className="font-serif text-[28px] md:text-[34px] leading-[1.18] font-medium">
                Defend digital possibilities with us
              </h2>
            </motion.div>

            <div className="grid grid-cols-12 gap-5 items-end pt-6 lg:pt-8 lg:pl-8">
              <motion.div
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.5, delay: 0.08, ease: EASE_OUT_EXPO }}
                className="col-span-6 aspect-[4/3] bg-white border border-[#DCE4EC] overflow-hidden"
              >
                <img
                  src={EDITORIAL_IMAGES.aboutBriefing}
                  alt="Security analysts reviewing threat indicators together"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.55, delay: 0.14, ease: EASE_OUT_EXPO }}
                className="col-span-6 aspect-[3/4] bg-white border border-[#DCE4EC] overflow-hidden"
              >
                <img
                  src={EDITORIAL_IMAGES.aboutPortrait}
                  alt="Digital security advisor holding diagnostic tablet"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </motion.div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.5, delay: 0.12, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 space-y-8 lg:pl-6"
          >
            <div className="hidden lg:grid grid-cols-4 gap-0 w-48 h-36 ml-auto opacity-60 motif-plus-grid" />
            <div className="space-y-5">
              <p className="text-[15px] leading-[1.7] text-[#4A5D6E]">
                Protecting individuals and small teams starts with transparent evidence. Instead of
                opaque warnings, CyberShield breaks down every suspicious link, message, and
                attachment into clear human-readable risk signals so you know exactly why a threat
                was flagged.
              </p>
              <button
                type="button"
                onClick={() => navigate('/about')}
                className="inline-flex items-center gap-2 text-[14px] font-medium text-[#0D2438] border-b border-[#0D2438] pb-1 hover:text-[#234766] transition-colors cursor-pointer"
              >
                <span>Learn More</span>
                <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
