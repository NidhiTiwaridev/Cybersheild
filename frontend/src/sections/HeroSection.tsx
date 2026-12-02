import { motion } from 'motion/react';
import React from 'react';
import { useRouter } from '../context/RouterContext.tsx';
import { EDITORIAL_IMAGES } from '../data/programsData.ts';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroSection() {
  const { navigate } = useRouter();

  const headingLines = ['Protect Your Digital', 'Security Potential'];

  return (
    <section className="max-w-[1200px] mx-auto px-6 pt-14 pb-16 md:pt-20 md:pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
        <div className="lg:col-span-7">
          <h1 className="font-serif text-[40px] sm:text-[50px] lg:text-[56px] leading-[1.08] font-medium tracking-tight text-[#0D2438]">
            {headingLines.map((line, idx) => (
              <span key={line} className="block overflow-hidden pb-1">
                <motion.span
                  className="block"
                  initial={{ opacity: 0, y: 44 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.72,
                    delay: idx * 0.12,
                    ease: EASE_OUT_EXPO
                  }}
                >
                  {line}
                </motion.span>
              </span>
            ))}
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.22, ease: EASE_OUT_EXPO }}
          className="lg:col-span-5 space-y-5 lg:pb-1"
        >
          <p className="text-[15px] leading-relaxed text-[#4A5D6E] max-w-md">
            Our platform provides dynamic threat inspection tools and plain-language guidance that
            protect users against online scams.
          </p>
          <div>
            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="px-6 py-3 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore More
            </button>
          </div>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 28, scale: 0.988 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.75, delay: 0.28, ease: EASE_OUT_EXPO }}
        className="relative w-full aspect-[16/9] bg-[#EEF3F7] overflow-hidden border border-[#DCE4EC]"
      >
        <img
          src={EDITORIAL_IMAGES.heroTeam}
          alt="CyberShield security specialists walking together in a modern architectural courtyard"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </motion.div>
    </section>
  );
}
