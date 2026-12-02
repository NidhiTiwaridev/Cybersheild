import { ArrowRight } from 'lucide-react';
import { motion } from 'motion/react';
import React from 'react';
import { AnalyzerWorkbench } from '../components/AnalyzerWorkbench.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';

export function AnalyzerPage() {
  const { navigate, search } = useRouter();
  const { user } = useAuth();
  const params = new URLSearchParams(search);
  const tabParam = params.get('tab');
  const initialTab: 'url' | 'message' | 'file' =
    tabParam === 'message' || tabParam === 'file' ? tabParam : 'url';

  return (
    <div className="bg-[#F5F8FA] min-h-[calc(100vh-80px)] py-14 md:py-20">
      <div className="max-w-[1200px] mx-auto px-6 space-y-10">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DCE4EC] pb-8"
        >
          <div className="space-y-2 max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
              Explainable Threat Verification
            </div>
            <h1 className="font-serif text-[36px] md:text-[44px] leading-[1.12] font-medium text-[#0D2438]">
              CyberShield Security Analyzer
            </h1>
            <p className="text-[15px] text-[#4A5D6E] leading-relaxed">
              Evaluate unfamiliar web links, suspicious messages, and email attachments in real time.
              Every verdict includes weighted risk indicators and practical safeguard steps.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate(user ? '/dashboard' : '/login')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white border border-[#DCE4EC] text-[13px] font-medium text-[#0D2438] hover:border-[#0D2438] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{user ? 'Open Scan History' : 'Sign In to Save Scans'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </motion.div>

        <AnalyzerWorkbench initialTab={initialTab} />
      </div>
    </div>
  );
}
