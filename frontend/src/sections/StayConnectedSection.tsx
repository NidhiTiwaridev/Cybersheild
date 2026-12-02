import { ArrowRight, Bell, Check, Mail, ShieldCheck } from 'lucide-react';
import { motion } from 'motion/react';
import React, { useState } from 'react';
import { useRouter } from '../context/RouterContext.tsx';
import { api } from '../services/api.ts';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function StayConnectedSection() {
  const { navigate } = useRouter();
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    setSubmitting(true);
    try {
      const res = await api.subscribeNewsletter(email);
      setStatusMessage(
        res.alreadySubscribed
          ? 'This email is already subscribed to CyberShield advisories.'
          : 'Subscribed. You will receive verified weekly fraud advisories.'
      );
      setEmail('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to subscribe right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="stay-connected" className="bg-[#EEF3F7] py-20 md:py-24 border-b border-[#DCE4EC]">
      <div className="max-w-[1200px] mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.62, ease: EASE_OUT_EXPO }}
          className="bg-white border border-[#DCE4EC] grid grid-cols-1 lg:grid-cols-12"
        >
          <div className="lg:col-span-7 p-8 md:p-12 space-y-6 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
                Stay Connected
              </div>
              <h2 className="font-serif text-[32px] md:text-[40px] leading-[1.14] font-medium text-[#0D2438]">
                Receive verified scam advisories in your inbox
              </h2>
              <p className="text-[15px] leading-relaxed text-[#4A5D6E] max-w-xl">
                Join individuals, families, and security teams receiving plain-language briefings
                when new phishing campaigns, lookalike domains, or attachment lures emerge.
              </p>
            </div>

            <form onSubmit={handleSubscribe} className="space-y-3 max-w-lg">
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Mail className="w-4 h-4 text-[#7D8E9E] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email address"
                    className="w-full pl-10 pr-4 py-3 text-[14px] bg-[#F5F8FA] border border-[#DCE4EC] text-[#0D2438] placeholder:text-[#7D8E9E] focus:outline-none focus:border-[#0D2438]"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-3 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>{submitting ? 'Subscribing...' : 'Subscribe'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {error && <p className="text-[13px] text-[#B91C1C]">{error}</p>}
              {statusMessage && (
                <div className="text-[13px] text-[#15803D] flex items-center gap-2">
                  <Check className="w-4 h-4 shrink-0" />
                  <span>{statusMessage}</span>
                </div>
              )}
            </form>
          </div>

          <div className="lg:col-span-5 bg-[#0D2438] text-white p-8 md:p-12 flex flex-col justify-between space-y-8">
            <div className="space-y-4">
              <div className="w-10 h-10 rounded-full border border-white/25 flex items-center justify-center">
                <Bell className="w-4 h-4 text-white" />
              </div>
              <h3 className="font-serif text-[24px] leading-snug font-medium">
                Need immediate guidance on a suspicious link or message?
              </h3>
              <p className="text-[14px] text-slate-300 leading-relaxed">
                Explore our verified threat intelligence feed, interactive defense lessons, or reach
                our response desk directly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => navigate('/scam-alerts')}
                className="px-5 py-2.5 bg-white text-[#0D2438] text-[13px] font-medium hover:bg-slate-200 transition-colors cursor-pointer inline-flex items-center gap-2"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>View Scam Alerts</span>
              </button>
              <button
                type="button"
                onClick={() => navigate('/contact')}
                className="text-[13px] font-medium text-white border-b border-white/60 pb-0.5 hover:border-white transition-colors cursor-pointer"
              >
                Contact Support
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
