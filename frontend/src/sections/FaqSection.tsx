import { Minus, Plus } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useState } from 'react';
import { useRouter } from '../context/RouterContext.tsx';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const FAQS = [
  {
    question: 'How does the CyberShield URL & Domain Analyzer inspect suspicious links?',
    answer:
      'Every submitted link is checked deterministically for lookalike brand spoofing, Punycode homographs, suspicious subdomains, URL shorteners, and DNS anomalies without executing external browser scripts or following unsafe redirects.'
  },
  {
    question: 'Are uploaded files ever executed on CyberShield servers?',
    answer:
      'No. Safe File Intake inspects attachments strictly in bounded memory (up to 5 MB), reading true magic-byte signatures, double-extension tricks, static PDF/macro tags, and computing a SHA-256 fingerprint without writing executable payloads to disk.'
  },
  {
    question: 'How can I contact the security team or escalate an active scam?',
    answer:
      'You can reach our Threat Operations Center directly through the Contact page or sign into your User Dashboard to open a tracked Incident Case, preserve SHA-256 evidence artifacts, and submit a report for Security Analyst triage.'
  },
  {
    question: 'What is the difference between User, Security Analyst, and Admin dashboards?',
    answer:
      'Registered Users receive a personal workspace for scan reports, evidence preservation, and incident filing. Security Analysts triage incoming incidents, manage Threat Intelligence IOCs, and verify community reports. Administrators govern roles, advisories, learning modules, and audit logs.'
  },
  {
    question: 'Is there a fee to verify links, messages, or read fraud briefings?',
    answer:
      'Core URL inspection, phishing message screening, public Scam Alerts, Awareness briefings, and interactive Learning Centre modules are openly accessible to help individuals and small teams stop fraud early.'
  }
];

export function FaqSection() {
  const { navigate } = useRouter();
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faqs" className="bg-white py-20 md:py-28 border-b border-[#DCE4EC]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.55, ease: EASE_OUT_EXPO }}
            className="lg:col-span-5 space-y-6"
          >
            <div className="space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
                FAQs
              </div>
              <h2 className="font-serif text-[32px] md:text-[40px] leading-[1.15] font-medium text-[#0D2438]">
                Answers to your questions
              </h2>
            </div>

            <p className="text-[15px] leading-relaxed text-[#4A5D6E] max-w-md">
              Everything you need to know about link safety checks, attachment intake boundaries,
              incident escalation, and community threat alerts.
            </p>

            <div>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="px-6 py-3 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] transition-colors cursor-pointer"
              >
                Ask a Question
              </button>
            </div>

            <div className="hidden lg:block w-40 h-28 opacity-45 motif-plus-grid pt-4" />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 28 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: EASE_OUT_EXPO }}
            className="lg:col-span-7 divide-y divide-[#DCE4EC] border-y border-[#DCE4EC]"
          >
            {FAQS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <div key={item.question} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between gap-6 text-left cursor-pointer py-1"
                  >
                    <span className="font-serif text-[19px] md:text-[21px] font-medium text-[#0D2438] leading-snug">
                      {item.question}
                    </span>
                    <span className="w-8 h-8 rounded-full border border-[#DCE4EC] flex items-center justify-center text-[#0D2438] shrink-0">
                      {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
                        className="overflow-hidden"
                      >
                        <p className="pt-3 pr-10 text-[14px] md:text-[15px] leading-[1.7] text-[#4A5D6E]">
                          {item.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
