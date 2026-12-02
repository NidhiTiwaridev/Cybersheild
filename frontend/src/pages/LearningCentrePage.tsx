import { BookOpen, CheckCircle2, ClipboardCheck, ShieldAlert } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { api } from '../services/api.ts';
import type { LearningModuleRecord } from '../types/index.ts';

export function LearningCentrePage() {
  const [modules, setModules] = useState<LearningModuleRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState<'All' | 'Foundation' | 'Intermediate' | 'Advanced'>('All');
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    api
      .getLearningModules()
      .then((res) => setModules(res.modules))
      .finally(() => setLoading(false));
  }, []);

  const filtered = modules.filter((m) => levelFilter === 'All' || m.level === levelFilter);

  const completedCorrectCount = modules.filter(
    (m) => selectedAnswers[m.id] === m.correctOptionIndex
  ).length;

  return (
    <div className="bg-[#F5F8FA] min-h-[calc(100vh-80px)] py-14 md:py-20">
      <div className="max-w-[1200px] mx-auto px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DCE4EC] pb-8">
          <div className="space-y-2 max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
              CyberShield Learning Centre
            </div>
            <h1 className="font-serif text-[36px] md:text-[44px] leading-[1.12] font-medium text-[#0D2438]">
              Interactive Fraud Defense Training
            </h1>
            <p className="text-[15px] text-[#4A5D6E] leading-relaxed">
              Structured training modules with verification drills to build lasting instinct against
              lookalike domains, social-engineered OTP requests, and malicious attachments.
            </p>
          </div>

          <div className="bg-[#0D2438] text-white px-6 py-4 shrink-0">
            <div className="text-[11px] uppercase tracking-wider text-slate-300">
              Drills Verified
            </div>
            <div className="font-mono text-[26px] font-semibold tabular-nums">
              {completedCorrectCount} / {modules.length}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['All', 'Foundation', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-4 py-2 text-[12px] font-medium transition-colors cursor-pointer ${
                levelFilter === lvl
                  ? 'bg-[#0D2438] text-white'
                  : 'bg-white border border-[#DCE4EC] text-[#4A5D6E] hover:text-[#0D2438]'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-6">
            {[1, 2].map((i) => (
              <div key={i} className="h-64 bg-white border border-[#DCE4EC] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-white border border-[#DCE4EC] p-12 text-center space-y-2">
            <BookOpen className="w-7 h-7 text-[#526577] mx-auto" />
            <h2 className="font-serif text-[22px] text-[#0D2438]">No modules in this tier yet</h2>
            <p className="text-[14px] text-[#526577]">
              Select another skill level or inspect awareness briefings.
            </p>
          </div>
        ) : (
          <div className="space-y-8">
            {filtered.map((mod) => {
              const chosen = selectedAnswers[mod.id];
              const hasAnswered = chosen !== undefined;
              const isCorrect = chosen === mod.correctOptionIndex;

              return (
                <article
                  key={mod.id}
                  className="bg-white border border-[#DCE4EC] grid grid-cols-1 lg:grid-cols-12"
                >
                  <div className="lg:col-span-7 p-6 md:p-8 space-y-5 border-b lg:border-b-0 lg:border-r border-[#DCE4EC]">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#526577]">
                      <span className="font-semibold text-[#0D2438] uppercase">{mod.track}</span>
                      <span aria-hidden="true">·</span>
                      <span>{mod.level}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{mod.duration}</span>
                    </div>

                    <h2 className="font-serif text-[26px] md:text-[30px] leading-[1.2] font-medium text-[#0D2438]">
                      {mod.title}
                    </h2>

                    <p className="text-[15px] text-[#4A5D6E] leading-relaxed">{mod.summary}</p>

                    <div className="space-y-2.5 pt-2">
                      <div className="text-[12px] font-semibold uppercase tracking-wider text-[#526577]">
                        Defensive Takeaways
                      </div>
                      <ul className="space-y-2">
                        {mod.keyTakeaways.map((point, idx) => (
                          <li key={idx} className="flex items-start gap-2.5 text-[14px] text-[#0D2438]">
                            <CheckCircle2 className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="lg:col-span-5 bg-[#F5F8FA] p-6 md:p-8 flex flex-col justify-between space-y-5">
                    <div className="space-y-4">
                      <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-[#0D2438]">
                        <ClipboardCheck className="w-4 h-4" />
                        <span>Knowledge Verification Drill</span>
                      </div>

                      <p className="text-[14px] font-medium text-[#0D2438] leading-relaxed">
                        {mod.quizQuestion}
                      </p>

                      <div className="space-y-2">
                        {mod.quizOptions.map((opt, idx) => {
                          const selected = chosen === idx;
                          const rightChoice = idx === mod.correctOptionIndex;

                          let btnStyle =
                            'bg-white border-[#DCE4EC] text-[#0D2438] hover:border-[#0D2438]';
                          if (hasAnswered) {
                            if (rightChoice) {
                              btnStyle = 'bg-[#F0FDF4] border-[#15803D] text-[#15803D] font-medium';
                            } else if (selected && !rightChoice) {
                              btnStyle = 'bg-[#FEF2F2] border-[#B91C1C] text-[#B91C1C]';
                            }
                          }

                          return (
                            <button
                              key={idx}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({ ...prev, [mod.id]: idx }))
                              }
                              className={`w-full text-left px-4 py-3 text-[13px] border transition-colors cursor-pointer ${btnStyle}`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {hasAnswered && (
                      <div
                        className={`p-4 border text-[13px] space-y-1 ${
                          isCorrect
                            ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]'
                            : 'bg-[#FFFBEB] border-[#FDE68A] text-[#92400E]'
                        }`}
                      >
                        <div className="font-semibold flex items-center gap-1.5">
                          {isCorrect ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Correct Assessment</span>
                            </>
                          ) : (
                            <>
                              <ShieldAlert className="w-4 h-4" />
                              <span>Review Indicator Logic</span>
                            </>
                          )}
                        </div>
                        <p>{mod.explanation}</p>
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
