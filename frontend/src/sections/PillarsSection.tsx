import { FileCheck, ShieldCheck, Users } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const PILLARS = [
  {
    icon: ShieldCheck,
    title: 'Verified Threat Detection',
    body: 'Deterministic domain, message, and file inspection engines catch impersonation and spoofing with explainable risk scoring.'
  },
  {
    icon: FileCheck,
    title: 'Safe Non-Executing Intake',
    body: 'Suspicious attachments are fingerprinted and inspected for hidden executable headers strictly in isolated memory.'
  },
  {
    icon: Users,
    title: 'Supportive Security Community',
    body: 'Verified scam submissions flow through analyst triage into public advisories that help everyone stay ahead of active threats.'
  }
];

export function PillarsSection() {
  return (
    <section className="bg-[#E5ECF2] border-y border-[#DCE4EC] py-16 md:py-20 overflow-hidden">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10 lg:gap-12">
          {PILLARS.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 60 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.68, delay: idx * 0.14, ease: EASE_OUT_EXPO }}
                whileHover={{ y: -4 }}
                className="group space-y-4 pt-2"
              >
                <div className="w-11 h-11 rounded-full border border-[#B8C6D4] bg-white flex items-center justify-center text-[#0D2438] group-hover:bg-[#0D2438] group-hover:text-white group-hover:border-[#0D2438] transition-colors duration-200">
                  <Icon className="w-5 h-5" strokeWidth={1.6} />
                </div>
                <h3 className="font-serif text-[20px] font-semibold text-[#0D2438]">
                  {pillar.title}
                </h3>
                <p className="text-[14px] leading-relaxed text-[#526577]">{pillar.body}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
