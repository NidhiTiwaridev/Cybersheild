import { ChevronDown, Menu, Shield, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useEffect, useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import { PROTECTION_PROGRAMS } from '../data/programsData.ts';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function Navbar() {
  const { path, navigate } = useRouter();
  const { user } = useAuth();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const handleLink = (target: string) => {
    setDropdownOpen(false);
    setMobileOpen(false);
    navigate(target);
  };

  const primaryActionLabel = user
    ? user.role === 'admin'
      ? 'Admin Console'
      : user.role === 'analyst'
        ? 'Analyst Console'
        : 'My Dashboard'
    : 'Sign In';

  const primaryActionTarget = user
    ? user.role === 'admin'
      ? '/admin'
      : user.role === 'analyst'
        ? '/analyst'
        : '/dashboard'
    : '/login';

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-[#DCE4EC]">
      <div className="max-w-[1200px] mx-auto px-6 h-20 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleLink('/')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0D2438]"
        >
          <Shield className="w-5 h-5 text-[#0D2438]" strokeWidth={1.75} />
          <span className="font-serif text-[22px] font-semibold tracking-tight text-[#0D2438]">
            CyberShield
          </span>
        </button>

        <nav className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-[#4A5D6E]">
          <button
            type="button"
            onClick={() => handleLink('/about')}
            className={`hover:text-[#0D2438] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b ${
              path === '/about'
                ? 'text-[#0D2438] border-[#0D2438]'
                : 'border-transparent hover:border-[#0D2438]'
            }`}
          >
            About
          </button>

          <div className="relative" ref={dropdownRef}>
            <button
              type="button"
              onClick={() => setDropdownOpen((v) => !v)}
              aria-expanded={dropdownOpen}
              className={`flex items-center gap-1 hover:text-[#0D2438] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b ${
                path.startsWith('/protection') || path === '/analyzer' || path === '/learning'
                  ? 'text-[#0D2438] border-[#0D2438]'
                  : 'border-transparent hover:border-[#0D2438]'
              }`}
            >
              <span>Programs</span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform duration-150 ${dropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            <AnimatePresence>
              {dropdownOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.16, ease: EASE_OUT_EXPO }}
                  className="absolute left-0 top-full mt-3 w-72 bg-white border border-[#DCE4EC] shadow-lg py-2 z-50"
                >
                  <button
                    type="button"
                    onClick={() => handleLink('/analyzer')}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#F5F8FA] transition-colors cursor-pointer"
                  >
                    <div className="text-[13px] font-semibold text-[#0D2438]">
                      Live Threat Analyzer
                    </div>
                    <div className="text-[12px] text-[#526577]">
                      Inspect URLs, messages & files instantly
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleLink('/learning')}
                    className="w-full text-left px-4 py-2.5 hover:bg-[#F5F8FA] transition-colors cursor-pointer"
                  >
                    <div className="text-[13px] font-semibold text-[#0D2438]">
                      Learning Centre
                    </div>
                    <div className="text-[12px] text-[#526577]">
                      Interactive fraud defense drills & quizzes
                    </div>
                  </button>
                  <div className="my-1 border-t border-[#DCE4EC]" />
                  {PROTECTION_PROGRAMS.map((prog) => (
                    <button
                      key={prog.slug}
                      type="button"
                      onClick={() => handleLink(`/protection/${prog.slug}`)}
                      className="w-full text-left px-4 py-2 hover:bg-[#F5F8FA] transition-colors cursor-pointer"
                    >
                      <div className="text-[13px] font-medium text-[#0D2438]">{prog.title}</div>
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            type="button"
            onClick={() => handleLink('/scam-alerts')}
            className={`hover:text-[#0D2438] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b ${
              path === '/scam-alerts'
                ? 'text-[#0D2438] border-[#0D2438]'
                : 'border-transparent hover:border-[#0D2438]'
            }`}
          >
            Scam Alerts
          </button>

          <button
            type="button"
            onClick={() => handleLink('/awareness')}
            className={`hover:text-[#0D2438] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b ${
              path.startsWith('/awareness')
                ? 'text-[#0D2438] border-[#0D2438]'
                : 'border-transparent hover:border-[#0D2438]'
            }`}
          >
            Awareness
          </button>

          <button
            type="button"
            onClick={() => handleLink('/contact')}
            className={`hover:text-[#0D2438] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b ${
              path === '/contact'
                ? 'text-[#0D2438] border-[#0D2438]'
                : 'border-transparent hover:border-[#0D2438]'
            }`}
          >
            Contact
          </button>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleLink(primaryActionTarget)}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 text-[13px] font-medium bg-[#0D2438] text-white hover:bg-[#16334D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {primaryActionLabel}
          </button>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation menu"
            className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-[#0D2438] hover:bg-[#F5F8FA] transition-colors cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: EASE_OUT_EXPO }}
            className="lg:hidden bg-white border-t border-[#DCE4EC] px-6 py-5 space-y-3"
          >
            <button
              type="button"
              onClick={() => handleLink('/about')}
              className="block w-full text-left py-2 text-[15px] font-medium text-[#0D2438]"
            >
              About
            </button>
            <button
              type="button"
              onClick={() => handleLink('/analyzer')}
              className="block w-full text-left py-2 text-[15px] font-medium text-[#0D2438]"
            >
              Live Threat Analyzer
            </button>
            <button
              type="button"
              onClick={() => handleLink('/learning')}
              className="block w-full text-left py-2 text-[15px] font-medium text-[#0D2438]"
            >
              Learning Centre
            </button>
            <button
              type="button"
              onClick={() => handleLink('/scam-alerts')}
              className="block w-full text-left py-2 text-[15px] font-medium text-[#0D2438]"
            >
              Scam Alerts
            </button>
            <button
              type="button"
              onClick={() => handleLink('/awareness')}
              className="block w-full text-left py-2 text-[15px] font-medium text-[#0D2438]"
            >
              Awareness
            </button>
            <button
              type="button"
              onClick={() => handleLink('/contact')}
              className="block w-full text-left py-2 text-[15px] font-medium text-[#0D2438]"
            >
              Contact
            </button>
            <div className="pt-2 border-t border-[#DCE4EC]">
              <button
                type="button"
                onClick={() => handleLink(primaryActionTarget)}
                className="w-full py-3 text-[14px] font-medium bg-[#0D2438] text-white"
              >
                {primaryActionLabel}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
