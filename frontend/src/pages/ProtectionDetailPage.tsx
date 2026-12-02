import { ArrowRight, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';
import { AnalyzerWorkbench } from '../components/AnalyzerWorkbench.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import { PROTECTION_PROGRAMS } from '../data/programsData.ts';

interface ProtectionDetailPageProps {
  slug: string;
}

export function ProtectionDetailPage({ slug }: ProtectionDetailPageProps) {
  const { navigate } = useRouter();
  const program =
    PROTECTION_PROGRAMS.find((p) => p.slug === slug) ?? PROTECTION_PROGRAMS[0];

  return (
    <div className="bg-white text-[#0D2438]">
      <section className="max-w-[1200px] mx-auto px-6 pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 aspect-[4/3.6] bg-[#EEF3F7] border border-[#DCE4EC] overflow-hidden"
          >
            <img
              src={program.imagePrimary}
              alt={program.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6 lg:pt-4"
          >
            <div className="space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
                {program.kicker}
              </div>
              <h1 className="font-serif text-[36px] md:text-[44px] leading-[1.12] font-medium text-[#0D2438]">
                {program.title}
              </h1>
              <button
                type="button"
                onClick={() => navigate('#module-workbench')}
                className="px-6 py-2.5 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] transition-colors cursor-pointer"
              >
                Launch Module
              </button>
            </div>

            <div className="aspect-[16/9] bg-[#EEF3F7] border border-[#DCE4EC] overflow-hidden">
              <img
                src={program.imageSecondary}
                alt={`${program.title} operations`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </motion.div>
        </div>
      </section>

      <section className="bg-[#EEF3F7] py-16">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-8 space-y-10">
              <p className="text-[15px] leading-[1.75] text-[#4A5D6E] max-w-2xl">
                {program.overview}
              </p>

              <div className="space-y-5">
                <h2 className="font-serif text-[28px] font-medium text-[#0D2438]">
                  Detection Benchmarks
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {program.achievements.map((item, idx) => (
                    <div
                      key={idx}
                      className="bg-white border border-[#DCE4EC] p-5 space-y-1"
                    >
                      <div className="text-[12px] font-mono text-[#526577] tabular-nums">
                        {item.year}
                      </div>
                      <div className="text-[17px] font-semibold text-[#0D2438]">
                        {item.metric}
                      </div>
                      <div className="text-[13px] text-[#526577]">{item.detail}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 space-y-6">
              <div className="bg-white border-t-2 border-t-[#0D2438] border-x border-b border-[#DCE4EC] p-7 space-y-5">
                <h3 className="font-serif text-[22px] font-medium text-[#0D2438]">
                  Our Capabilities
                </h3>
                <ul className="space-y-3 text-[14px] text-[#4A5D6E]">
                  {program.activities.map((act) => (
                    <li key={act} className="flex items-center gap-2.5">
                      <Plus className="w-3.5 h-3.5 text-[#0D2438] shrink-0" />
                      <span>{act}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="bg-[#0D2438] text-white p-7 space-y-4 relative">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-serif text-[22px] font-medium">Contact</h3>
                  <button
                    type="button"
                    aria-label="Go to Contact Page"
                    onClick={() => navigate('/contact')}
                    className="w-10 h-10 rounded-full bg-white text-[#0D2438] flex items-center justify-center hover:bg-slate-200 transition-colors cursor-pointer shrink-0"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
                <div className="text-[13px] text-slate-300 space-y-1.5 leading-relaxed">
                  <p>{program.contactPhone}</p>
                  <p>{program.contactEmail}</p>
                  <p>{program.contactLocation}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section id="module-workbench" className="py-16 bg-white">
        <div className="max-w-[1200px] mx-auto px-6 space-y-6">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
              Interactive Verification
            </div>
            <h2 className="font-serif text-[28px] font-medium text-[#0D2438]">
              Test {program.title} directly
            </h2>
          </div>
          <AnalyzerWorkbench initialTab={program.analyzerTab} />
        </div>
      </section>
    </div>
  );
}
