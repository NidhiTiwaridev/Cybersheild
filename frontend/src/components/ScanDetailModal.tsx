import { Download, ShieldAlert, ShieldCheck, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React from 'react';
import type { ScanRecord } from '../types/index.ts';

interface ScanDetailModalProps {
  scan: ScanRecord | null;
  onClose: () => void;
}

export function ScanDetailModal({ scan, onClose }: ScanDetailModalProps) {
  const handleDownloadReport = () => {
    if (!scan) return;
    const reportPayload = {
      reportTitle: 'CyberShield Forensic Analysis Report',
      scanId: scan.id,
      generatedAt: new Date().toISOString(),
      inspectedAt: scan.createdAt,
      channel: scan.type,
      targetPreview: scan.targetPreview,
      verdict: scan.verdict,
      riskScore: scan.riskScore,
      summary: scan.summary,
      indicators: scan.indicators,
      metadata: scan.metadata
    };
    const blob = new Blob([JSON.stringify(reportPayload, null, 2)], {
      type: 'application/json'
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `CyberShield-Analysis-${scan.id.slice(0, 12)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <AnimatePresence>
      {scan && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
          className="fixed inset-0 z-50 bg-[#081826]/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={onClose}
        >
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.99 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.99 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="bg-white border border-[#DCE4EC] w-full max-w-2xl max-h-[85vh] overflow-y-auto p-6 md:p-8 space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#DCE4EC] pb-4">
              <div className="space-y-1">
                <div className="text-[12px] font-medium text-[#526577]">
                  {scan.type.toUpperCase()} ANALYSIS REPORT · {new Date(scan.createdAt).toLocaleString()}
                </div>
                <h3 className="font-serif text-[22px] font-semibold text-[#0D2438]">
                  {scan.verdict}
                </h3>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadReport}
                  className="inline-flex items-center gap-1.5 px-3 py-2 border border-[#DCE4EC] text-[12px] font-medium text-[#0D2438] hover:border-[#0D2438] cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export Report</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close scan inspection"
                  className="w-10 h-10 flex items-center justify-center text-[#526577] hover:text-[#0D2438] hover:bg-[#F5F8FA] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="p-4 bg-[#F5F8FA] border border-[#DCE4EC] flex items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="text-[11px] uppercase tracking-wider text-[#526577]">
                  Inspected Target
                </div>
                <div className="font-mono text-[13px] text-[#0D2438] break-all mt-1">
                  {scan.targetPreview}
                </div>
              </div>
              <div className="shrink-0 text-right">
                <div className="text-[11px] uppercase tracking-wider text-[#526577]">
                  Risk Score
                </div>
                <div className="font-mono text-[26px] font-semibold tabular-nums text-[#0D2438]">
                  {scan.riskScore}/100
                </div>
              </div>
            </div>

            <p className="text-[14px] text-[#4A5D6E]">{scan.summary}</p>

            <div className="space-y-3">
              <h4 className="text-[13px] font-semibold uppercase tracking-wider text-[#526577]">
                Explainable Indicators ({scan.indicators.length})
              </h4>
              <div className="space-y-2.5">
                {scan.indicators.map((ind) => (
                  <div key={ind.id} className="p-3.5 border border-[#DCE4EC] space-y-1">
                    <div className="flex items-center justify-between text-[12px] text-[#526577]">
                      <span>{ind.category}</span>
                      <span className="font-mono tabular-nums text-[#0D2438]">
                        {ind.severity} · +{ind.weight}
                      </span>
                    </div>
                    <div className="text-[14px] font-semibold text-[#0D2438] flex items-center gap-2">
                      {ind.weight === 0 ? (
                        <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-[#C2410C] shrink-0" />
                      )}
                      <span>{ind.label}</span>
                    </div>
                    <p className="text-[13px] text-[#4A5D6E]">{ind.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
