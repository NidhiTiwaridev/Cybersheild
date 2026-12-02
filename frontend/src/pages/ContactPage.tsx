import { Check, Clock, Lock, Mail, Phone, Shield } from 'lucide-react';
import React, { useState } from 'react';
import { api } from '../services/api.ts';

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Phishing Incident Guidance');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      await api.submitContact({ name, email, topic, message });
      setSubmitted(true);
      setName('');
      setEmail('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#EEF3F7] min-h-[calc(100vh-80px)] py-14 md:py-20">
      <div className="max-w-[1200px] mx-auto px-6 space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-[#0D2438] text-white p-8 md:p-10 space-y-6">
              <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-300">
                Security Response Desk
              </div>
              <h1 className="font-serif text-[34px] leading-[1.15] font-medium">
                Reach the CyberShield Safety Team
              </h1>
              <p className="text-[14px] text-slate-300 leading-relaxed">
                Need help triaging a suspected fraud incident, requesting an organizational briefing,
                or reporting an impersonation campaign? Send our analysts a note directly.
              </p>

              <div className="pt-4 border-t border-white/15 space-y-3 text-[14px] text-slate-200">
                <div className="flex items-center gap-3">
                  <Phone className="w-4 h-4 text-slate-300 shrink-0" />
                  <span>+1 (800) 555-0142</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="w-4 h-4 text-slate-300 shrink-0" />
                  <span>security@cybershield.org</span>
                </div>
                <div className="flex items-center gap-3">
                  <Shield className="w-4 h-4 text-slate-300 shrink-0" />
                  <span>Threat Operations Center, Suite 400</span>
                </div>
              </div>
            </div>

            <div className="bg-white border border-[#DCE4EC] p-7 space-y-4">
              <div className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#526577]">
                Guidance & Triage Standards
              </div>
              <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                Safe Inquiry Guidelines
              </h2>
              <ul className="space-y-3 text-[13px] text-[#4A5D6E] leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#0D2438] shrink-0 mt-0.5" />
                  <span>Analyst desk hours operate Monday through Saturday with continuous alert review.</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <Lock className="w-4 h-4 text-[#0D2438] shrink-0 mt-0.5" />
                  <span>Never transmit private banking PINs, passwords, or one-time passcodes inside contact forms.</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-[#DCE4EC] p-8 md:p-10">
            <h2 className="font-serif text-[28px] font-medium text-[#0D2438] mb-2">
              Send an Inquiry
            </h2>
            <p className="text-[14px] text-[#526577] mb-8">
              Messages submitted here are stored securely and reviewed inside the CyberShield Admin
              Console.
            </p>

            {submitted ? (
              <div className="p-6 bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] space-y-3">
                <div className="flex items-center gap-2 font-semibold text-[15px]">
                  <Check className="w-5 h-5" />
                  <span>Inquiry received by CyberShield Security Desk</span>
                </div>
                <p className="text-[13px]">
                  Thank you for reaching out. Your note has been logged for analyst review.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-[13px] font-medium underline underline-offset-4 cursor-pointer"
                >
                  Submit another message
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="contact-name" className="block text-[13px] font-semibold text-[#0D2438] mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Alex Mercer"
                      className="w-full px-4 py-2.5 text-[14px] bg-[#F5F8FA] border border-[#DCE4EC] focus:outline-none focus:border-[#0D2438]"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-[13px] font-semibold text-[#0D2438] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@organization.org"
                      className="w-full px-4 py-2.5 text-[14px] bg-[#F5F8FA] border border-[#DCE4EC] focus:outline-none focus:border-[#0D2438]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-[13px] font-semibold text-[#0D2438] mb-1.5">
                    Inquiry Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-4 py-2.5 text-[14px] bg-[#F5F8FA] border border-[#DCE4EC] focus:outline-none focus:border-[#0D2438]"
                  >
                    <option value="Phishing Incident Guidance">Phishing Incident Guidance</option>
                    <option value="Community Scam Escalation">Community Scam Escalation</option>
                    <option value="Workshop & Awareness Briefing">Workshop & Awareness Briefing</option>
                    <option value="General Platform Support">General Platform Support</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-[13px] font-semibold text-[#0D2438] mb-1.5">
                    Details
                  </label>
                  <textarea
                    id="contact-message"
                    rows={5}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Describe the incident or question (avoid sharing private passwords or full card numbers)..."
                    className="w-full px-4 py-3 text-[14px] bg-[#F5F8FA] border border-[#DCE4EC] focus:outline-none focus:border-[#0D2438]"
                  />
                </div>

                {error && (
                  <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px]">
                    {error}
                  </div>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-7 py-3 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {submitting ? 'Sending...' : 'Submit Inquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
