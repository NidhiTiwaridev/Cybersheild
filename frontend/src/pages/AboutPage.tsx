import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';
import { useRouter } from '../context/RouterContext.tsx';
import { EDITORIAL_IMAGES } from '../data/programsData.ts';
import { PillarsSection } from '../sections/PillarsSection.tsx';
import { StayConnectedSection } from '../sections/StayConnectedSection.tsx';
import { TeamSection } from '../sections/TeamSection.tsx';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function AboutPage() {
  const { navigate } = useRouter();

  return (
    <div className="bg-white text-[#0D2438]">
      <section className="max-w-[1200px] mx-auto px-6 pt-14 pb-16 md:pt-20 md:pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-end mb-12">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
            className="lg:col-span-7 space-y-3"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
              About CyberShield
            </div>
            <h1 className="font-serif text-[38px] sm:text-[46px] lg:text-[52px] leading-[1.1] font-medium text-[#0D2438]">
              Clarity before action in an era of deceptive links and messages
            </h1>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 space-y-5"
          >
            <p className="text-[15px] leading-relaxed text-[#4A5D6E]">
              CyberShield combines transparent threat inspection, non-executing file triage, and
              community-driven scam reporting so everyday users can verify suspicious outreach with
              confidence.
            </p>
            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] transition-colors cursor-pointer"
            >
              <span>Launch Live Analyzer</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.16, ease: EASE_OUT_EXPO }}
            className="md:col-span-8 aspect-[16/9] bg-[#EEF3F7] border border-[#DCE4EC] overflow-hidden"
          >
            <img
              src={EDITORIAL_IMAGES.aboutBriefing}
              alt="CyberShield security specialists collaborating in threat briefing room"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.24, ease: EASE_OUT_EXPO }}
            className="md:col-span-4 bg-[#0D2438] text-white p-8 flex flex-col justify-between space-y-6"
          >
            <div className="space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                Core Safeguards
              </div>
              <h2 className="font-serif text-[26px] leading-snug font-medium">
                Zero blind risk scores
              </h2>
            </div>

            <ul className="space-y-3 text-[14px] text-slate-200">
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-white shrink-0 mt-0.5" />
                <span>Every risk point links directly to a clear human-readable reason.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Lock className="w-4 h-4 text-white shrink-0 mt-0.5" />
                <span>Files are triaged strictly in bounded memory without execution.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-white shrink-0 mt-0.5" />
                <span>Role-isolated workspaces for Users, Analysts, and Administrators.</span>
              </li>
            </ul>
          </motion.div>
        </div>
      </section>

      <PillarsSection />
      <TeamSection />
      <StayConnectedSection />
    </div>
  );
}
