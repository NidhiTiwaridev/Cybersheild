import { ArrowLeft, Check } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { useRouter } from '../context/RouterContext.tsx';
import { EDITORIAL_IMAGES } from '../data/programsData.ts';
import { api } from '../services/api.ts';
import type { AdvisoryRecord } from '../types/index.ts';

interface AdvisoryDetailPageProps {
  slug: string;
}

export function AdvisoryDetailPage({ slug }: AdvisoryDetailPageProps) {
  const { navigate } = useRouter();
  const [advisory, setAdvisory] = useState<AdvisoryRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setLoading(true);
    api
      .getAdvisoryBySlug(slug)
      .then((res) => setAdvisory(res.advisory))
      .catch((err) => setError(err instanceof Error ? err.message : 'Briefing not found.'))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-[900px] mx-auto px-6 py-20 space-y-6">
        <div className="h-48 bg-[#EEF3F7] animate-pulse" />
        <div className="h-64 bg-[#F5F8FA] animate-pulse" />
      </div>
    );
  }

  if (error || !advisory) {
    return (
      <div className="max-w-[800px] mx-auto px-6 py-24 text-center space-y-4">
        <h1 className="font-serif text-[32px] text-[#0D2438]">Briefing Not Found</h1>
        <p className="text-[15px] text-[#526577]">{error}</p>
        <button
          type="button"
          onClick={() => navigate('/awareness')}
          className="px-6 py-2.5 bg-[#0D2438] text-white text-[13px] font-medium cursor-pointer"
        >
          Back to Awareness Library
        </button>
      </div>
    );
  }

  return (
    <article className="bg-white pb-24">
      <div className="max-w-[920px] mx-auto px-6 pt-10">
        <button
          type="button"
          onClick={() => navigate('/awareness')}
          className="inline-flex items-center gap-2 text-[13px] font-medium text-[#526577] hover:text-[#0D2438] mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Awareness Guides</span>
        </button>

        <div className="relative">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="bg-[#0D2438] text-white px-8 py-10 md:px-14 md:py-12 max-w-2xl mx-auto text-center relative z-10 shadow-sm"
          >
            <div className="text-[11px] font-semibold uppercase tracking-[0.2em] text-slate-300 mb-3">
              {advisory.category}
            </div>
            <h1 className="font-serif text-[28px] md:text-[38px] leading-[1.18] font-medium">
              {advisory.title}
            </h1>
            <div className="mt-4 text-[12px] text-slate-300 flex items-center justify-center gap-2">
              <span>{advisory.authorName}</span>
              <span aria-hidden="true">·</span>
              <span>{advisory.dateLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{advisory.readTime}</span>
            </div>
          </motion.div>

          <div className="-mt-12 md:-mt-16 aspect-[16/9] bg-[#EEF3F7] border border-[#DCE4EC] overflow-hidden">
            <img
              src={EDITORIAL_IMAGES.workshopSeminar}
              alt={advisory.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        <div className="max-w-[740px] mx-auto pt-12 space-y-10">
          <p className="text-[17px] leading-[1.75] text-[#0D2438] font-medium">
            {advisory.summary}
          </p>

          {advisory.sections.map((section, idx) => (
            <React.Fragment key={idx}>
              <section className="space-y-4 pt-6 border-t border-[#DCE4EC]">
                <h2 className="font-serif text-[26px] font-medium text-[#0D2438]">
                  {section.heading}
                </h2>
                <p className="text-[15px] leading-[1.8] text-[#4A5D6E]">{section.body}</p>

                {section.checklist && section.checklist.length > 0 && (
                  <div className="bg-[#F5F8FA] border border-[#DCE4EC] p-6 space-y-3 mt-4">
                    <div className="text-[12px] font-semibold uppercase tracking-wider text-[#0D2438]">
                      Verification Checklist
                    </div>
                    <ul className="space-y-2.5 text-[14px] text-[#4A5D6E]">
                      {section.checklist.map((item, cIdx) => (
                        <li key={cIdx} className="flex items-start gap-2.5">
                          <Check className="w-4 h-4 text-[#0D2438] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </section>

              {idx === 0 && (
                <div className="aspect-[16/9] bg-[#EEF3F7] border border-[#DCE4EC] overflow-hidden">
                  <img
                    src={EDITORIAL_IMAGES.aboutBriefing}
                    alt="Security analysts reviewing practical verification steps"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
            </React.Fragment>
          ))}

          <div className="p-7 bg-[#0D2438] text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="font-serif text-[20px]">Received a suspicious link or message?</div>
              <div className="text-[13px] text-slate-300 mt-1">
                Inspect it safely with explainable indicators before clicking.
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/analyzer')}
              className="px-5 py-2.5 bg-white text-[#0D2438] text-[13px] font-medium hover:bg-slate-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Analyzer
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
