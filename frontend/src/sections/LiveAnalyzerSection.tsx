import { ArrowUpRight } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';
import { AnalyzerWorkbench } from '../components/AnalyzerWorkbench.tsx';
import { useRouter } from '../context/RouterContext.tsx';

export function LiveAnalyzerSection() {
  const { navigate } = useRouter();

  return (
    <section id="live-analyzer" className="py-20 bg-[#F5F8FA] border-y border-[#DCE4EC]">
      <div className="max-w-[1200px] mx-auto px-6 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-4"
        >
          <div className="space-y-2 max-w-xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
              Live Inspection Workbench
            </div>
            <h2 className="font-serif text-[32px] md:text-[36px] leading-[1.15] font-medium text-[#0D2438]">
              Verify a link, message, or file before trusting it
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('/analyzer')}
            className="inline-flex items-center gap-2 text-[13px] font-medium text-[#0D2438] border-b border-[#0D2438] pb-0.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>Full-Screen Analyzer</span>
            <ArrowUpRight className="w-4 h-4" />
          </button>
        </motion.div>

        <AnalyzerWorkbench />
      </div>
    </section>
  );
}
