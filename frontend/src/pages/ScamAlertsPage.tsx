import { AlertTriangle, Flag, Globe, Search, ShieldAlert } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import { api } from '../services/api.ts';
import type { PublicScamAlert, ThreatIntelRecord } from '../types/index.ts';

const CATEGORY_LABELS: Record<PublicScamAlert['category'], string> = {
  phishing_url: 'Phishing URL',
  sms_smishing: 'SMS / Smishing',
  impersonation: 'Impersonation',
  malware_file: 'Malware Attachment',
  financial_fraud: 'Financial Fraud'
};

export function ScamAlertsPage() {
  const { navigate } = useRouter();
  const { user } = useAuth();
  const [viewMode, setViewMode] = useState<'alerts' | 'intel'>('alerts');
  const [feed, setFeed] = useState<PublicScamAlert[]>([]);
  const [intel, setIntel] = useState<ThreatIntelRecord[]>([]);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getScamFeed(), api.getThreatIntelFeed()])
      .then(([feedRes, intelRes]) => {
        setFeed(feedRes.feed);
        setIntel(intelRes.indicators);
      })
      .finally(() => setLoading(false));
  }, []);

  const filteredAlerts = feed.filter((item) => {
    if (filterCat !== 'all' && item.category !== filterCat) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      return (
        item.indicatorValue.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const filteredIntel = intel.filter((item) => {
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      return (
        item.indicator.toLowerCase().includes(q) ||
        item.threatFamily.toLowerCase().includes(q) ||
        item.guidance.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const submitTarget = user
    ? user.role === 'analyst'
      ? '/analyst'
      : user.role === 'admin'
        ? '/admin'
        : '/dashboard'
    : '/login';

  return (
    <div className="bg-[#F5F8FA] min-h-[calc(100vh-80px)] py-14 md:py-20">
      <div className="max-w-[1200px] mx-auto px-6 space-y-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#DCE4EC] pb-8">
          <div className="space-y-2 max-w-2xl">
            <div className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#526577]">
              Community Threat Feed & IOCs
            </div>
            <h1 className="font-serif text-[36px] md:text-[44px] leading-[1.12] font-medium text-[#0D2438]">
              Verified Scam Alerts & Threat Intelligence
            </h1>
            <p className="text-[15px] text-[#4A5D6E] leading-relaxed">
              Public scam warnings and analyst-curated Indicators of Compromise (IOCs) tracked by
              the CyberShield Security Operations team.
            </p>
          </div>

          <button
            type="button"
            onClick={() => navigate(submitTarget)}
            className="inline-flex items-center gap-2 px-5 py-3 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Flag className="w-4 h-4" />
            <span>Submit Scam Report</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode('alerts')}
            className={`px-5 py-2.5 text-[13px] font-medium transition-colors cursor-pointer ${
              viewMode === 'alerts'
                ? 'bg-[#0D2438] text-white'
                : 'bg-white border border-[#DCE4EC] text-[#4A5D6E] hover:text-[#0D2438]'
            }`}
          >
            Community Scam Alerts ({feed.length})
          </button>
          <button
            type="button"
            onClick={() => setViewMode('intel')}
            className={`px-5 py-2.5 text-[13px] font-medium transition-colors cursor-pointer ${
              viewMode === 'intel'
                ? 'bg-[#0D2438] text-white'
                : 'bg-white border border-[#DCE4EC] text-[#4A5D6E] hover:text-[#0D2438]'
            }`}
          >
            Threat Intelligence IOCs ({intel.length})
          </button>
        </div>

        <div className="bg-white border border-[#DCE4EC] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {viewMode === 'alerts' ? (
            <div className="flex flex-wrap items-center gap-2">
              {(
                ['all', 'phishing_url', 'sms_smishing', 'malware_file', 'impersonation', 'financial_fraud'] as const
              ).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setFilterCat(cat)}
                  className={`px-3.5 py-2 text-[12px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    filterCat === cat
                      ? 'bg-[#0D2438] text-white'
                      : 'bg-[#F5F8FA] text-[#4A5D6E] hover:text-[#0D2438]'
                  }`}
                >
                  {cat === 'all' ? 'All Threats' : CATEGORY_LABELS[cat]}
                </button>
              ))}
            </div>
          ) : (
            <div className="text-[13px] text-[#526577] flex items-center gap-2">
              <Globe className="w-4 h-4 text-[#0D2438]" />
              <span>Active domains, URLs, senders, and payload patterns verified by SOC Analysts</span>
            </div>
          )}

          <div className="relative min-w-[240px]">
            <Search className="w-4 h-4 text-[#7D8E9E] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Filter indicators or domains..."
              className="w-full pl-9 pr-4 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC] text-[#0D2438] focus:outline-none focus:border-[#0D2438]"
            />
          </div>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-white border border-[#DCE4EC] animate-pulse" />
            ))}
          </div>
        ) : viewMode === 'alerts' ? (
          filteredAlerts.length === 0 ? (
            <div className="bg-white border border-[#DCE4EC] p-12 text-center space-y-3">
              <AlertTriangle className="w-7 h-7 text-[#526577] mx-auto" />
              <h3 className="font-serif text-[22px] text-[#0D2438]">No matching scam alerts</h3>
              <p className="text-[14px] text-[#526577]">
                Adjust your search filter or inspect a suspicious link directly in the Analyzer.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredAlerts.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-[#DCE4EC] p-6 flex flex-col md:flex-row md:items-start justify-between gap-6"
                >
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 text-[12px] text-[#526577]">
                      <span>{CATEGORY_LABELS[item.category]}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium uppercase text-[#B91C1C]">
                        {item.severity} severity
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        Verified {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="font-mono text-[14px] font-medium text-[#0D2438] bg-[#F5F8FA] border border-[#DCE4EC] px-3.5 py-2 break-all">
                      {item.indicatorValue}
                    </div>

                    <p className="text-[14px] text-[#4A5D6E] leading-relaxed">{item.description}</p>
                  </div>

                  <div className="shrink-0 flex items-center gap-2 text-[12px] font-semibold text-[#B91C1C]">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Confirmed Threat</span>
                  </div>
                </div>
              ))}
            </div>
          )
        ) : filteredIntel.length === 0 ? (
          <div className="bg-white border border-[#DCE4EC] p-12 text-center space-y-3">
            <AlertTriangle className="w-7 h-7 text-[#526577] mx-auto" />
            <h3 className="font-serif text-[22px] text-[#0D2438]">No matching IOC indicators</h3>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredIntel.map((ioc) => (
              <div key={ioc.id} className="bg-white border border-[#DCE4EC] p-6 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#526577]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono uppercase font-semibold text-[#0D2438]">
                      {ioc.iocType}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{ioc.threatFamily}</span>
                  </div>
                  <div className="font-mono tabular-nums text-[#0D2438]">
                    {ioc.severity.toUpperCase()} · Confidence {ioc.confidence}%
                  </div>
                </div>

                <div className="font-mono text-[14px] text-[#0D2438] bg-[#F5F8FA] border border-[#DCE4EC] px-3.5 py-2 break-all">
                  {ioc.indicator}
                </div>

                <p className="text-[14px] text-[#4A5D6E] leading-relaxed">
                  <strong className="text-[#0D2438]">Defense Guidance:</strong> {ioc.guidance}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
