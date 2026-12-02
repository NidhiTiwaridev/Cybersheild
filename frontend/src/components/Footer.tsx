import { Mail, MapPin, Phone, Shield } from 'lucide-react';
import React from 'react';
import { useRouter } from '../context/RouterContext.tsx';

export function Footer() {
  const { navigate } = useRouter();

  return (
    <footer className="bg-[#081826] text-white">
      <div className="max-w-[1200px] mx-auto px-6 py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/10">
          <div className="md:col-span-4 space-y-5">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 text-left cursor-pointer"
            >
              <Shield className="w-5 h-5 text-white" strokeWidth={1.75} />
              <span className="font-serif text-[22px] font-semibold tracking-tight">CyberShield</span>
            </button>
            <p className="text-[14px] leading-relaxed text-slate-300 max-w-sm">
              Dedicated to protecting individuals and organizations from digital fraud through
              explainable link verification, message screening, safe file intake, and public
              awareness briefings.
            </p>
          </div>

          <div className="md:col-span-2 space-y-3">
            <h3 className="text-[12px] font-semibold tracking-[0.12em] uppercase text-slate-400">
              Main Pages
            </h3>
            <ul className="space-y-2.5 text-[14px] text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  About Us
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/analyzer')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Threat Analyzer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/scam-alerts')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Scam Alerts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/awareness')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Awareness
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/learning')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Learning Centre
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-[12px] font-semibold tracking-[0.12em] uppercase text-slate-400">
              Protection Labs
            </h3>
            <ul className="space-y-2.5 text-[14px] text-slate-300">
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/protection/url-scanner')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  URL & Domain Analyzer
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/protection/phishing-check')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Phishing Message Scanner
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/protection/file-intake')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Safe File Intake
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('/protection/fraud-academy')}
                  className="hover:text-white transition-colors cursor-pointer"
                >
                  Fraud Awareness Academy
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-3">
            <h3 className="text-[12px] font-semibold tracking-[0.12em] uppercase text-slate-400">
              Contact
            </h3>
            <ul className="space-y-3 text-[14px] text-slate-300">
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-slate-400 shrink-0" />
                <span>+1 (800) 555-0142</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-slate-400 shrink-0" />
                <span>security@cybershield.org</span>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                <span>Threat Operations Center, Suite 400</span>
              </li>
              <li className="pt-1">
                <button
                  type="button"
                  onClick={() => navigate('/contact')}
                  className="text-[13px] font-medium text-white border-b border-white/50 pb-0.5 hover:border-white transition-colors cursor-pointer"
                >
                  Contact Security Desk
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-slate-400">
          <p>© {new Date().getFullYear()} CyberShield Digital Trust Initiative. All rights reserved.</p>
          <p>Digital Fraud Awareness & Explainable Threat Inspection</p>
        </div>
      </div>
    </footer>
  );
}
