import { motion } from 'motion/react';
import React from 'react';
import { ANALYST_TEAM } from '../data/programsData.ts';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function TeamSection() {
  return (
    <section className="py-20 md:py-24 bg-white">
      <div className="max-w-[1200px] mx-auto px-6 space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
          className="text-center space-y-2"
        >
          <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
            Analysts
          </div>
          <h2 className="font-serif text-[32px] md:text-[38px] font-medium text-[#0D2438]">
            Meet our security team
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {ANALYST_TEAM.map((member, index) => (
            <motion.div
              key={member.name}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: index * 0.07, ease: EASE_OUT_EXPO }}
              whileHover={{ y: -4 }}
              className="group space-y-4"
            >
              <div className="aspect-[3/3.6] bg-[#EEF3F7] border border-[#DCE4EC] overflow-hidden relative">
                <img
                  src={member.avatar}
                  alt={`${member.name} — ${member.role}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-300"
                />
              </div>

              <div className="text-center space-y-1">
                <h3 className="font-serif text-[18px] font-semibold text-[#0D2438]">
                  {member.name}
                </h3>
                <div className="text-[12px] text-[#526577] flex items-center justify-center gap-2">
                  <span>{member.division}</span>
                  <span aria-hidden="true">|</span>
                  <span>{member.role}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
