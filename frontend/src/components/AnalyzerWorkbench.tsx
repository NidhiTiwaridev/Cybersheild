import {
  AlertTriangle,
  ArrowRight,
  Check,
  FileCheck,
  Flag,
  Globe,
  Mail,
  ShieldAlert,
  ShieldCheck,
  Upload
} from 'lucide-react';
import { motion } from 'motion/react';
import React, { useRef, useState } from 'react';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import { api } from '../services/api.ts';
import type { ScanRecord, ThreatSeverity, VerdictLabel } from '../types/index.ts';

interface AnalyzerWorkbenchProps {
  initialTab?: 'url' | 'message' | 'file';
  onScanComplete?: (scan: ScanRecord) => void;
}

function verdictTone(verdict: VerdictLabel) {
  switch (verdict) {
    case 'Critical Threat':
      return {
        bg: 'bg-[#FEF2F2]',
        border: 'border-[#FECACA]',
        text: 'text-[#B91C1C]',
        bar: 'bg-[#DC2626]'
      };
    case 'High Risk':
      return {
        bg: 'bg-[#FFF7ED]',
        border: 'border-[#FED7AA]',
        text: 'text-[#C2410C]',
        bar: 'bg-[#EA580C]'
      };
    case 'Caution':
      return {
        bg: 'bg-[#FFFBEB]',
        border: 'border-[#FDE68A]',
        text: 'text-[#B45309]',
        bar: 'bg-[#D97706]'
      };
    default:
      return {
        bg: 'bg-[#F0FDF4]',
        border: 'border-[#BBF7D0]',
        text: 'text-[#15803D]',
        bar: 'bg-[#16A34A]'
      };
  }
}

function severityLabel(sev: ThreatSeverity): string {
  switch (sev) {
    case 'critical':
      return 'Critical';
    case 'high':
      return 'High';
    case 'medium':
      return 'Medium';
    default:
      return 'Low';
  }
}

export function AnalyzerWorkbench({ initialTab = 'url', onScanComplete }: AnalyzerWorkbenchProps) {
  const { token, user } = useAuth();
  const { navigate } = useRouter();
  const [activeTab, setActiveTab] = useState<'url' | 'message' | 'file'>(initialTab);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ScanRecord | null>(null);

  const [urlInput, setUrlInput] = useState('');
  const [senderInput, setSenderInput] = useState('');
  const [messageInput, setMessageInput] = useState('');

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFileName, setSelectedFileName] = useState<string | null>(null);

  const runUrlScan = async (targetUrl?: string) => {
    const value = (targetUrl ?? urlInput).trim();
    if (!value) {
      setError('Enter a website URL or domain name to inspect.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.analyzeUrl(value, token);
      setResult(res.scan);
      onScanComplete?.(res.scan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete URL analysis.');
    } finally {
      setLoading(false);
    }
  };

  const runMessageScan = async () => {
    if (messageInput.trim().length < 10) {
      setError('Paste at least 10 characters of message text to analyze.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await api.analyzeMessage(messageInput, senderInput, token);
      setResult(res.scan);
      onScanComplete?.(res.scan);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to complete message inspection.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (file: File) => {
    if (file.size > 5 * 1024 * 1024) {
      setError('File exceeds the 5 MB safe intake size limit.');
      return;
    }
    setSelectedFileName(file.name);
    setError(null);
    setLoading(true);

    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Content = typeof reader.result === 'string' ? reader.result : '';
        const res = await api.analyzeFile(
          {
            fileName: file.name,
            mimeType: file.type || 'application/octet-stream',
            base64Content
          },
          token
        );
        setResult(res.scan);
        onScanComplete?.(res.scan);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'File triage failed.');
      } finally {
        setLoading(false);
      }
    };
    reader.onerror = () => {
      setLoading(false);
      setError('Could not read the selected file in browser memory.');
    };
    reader.readAsDataURL(file);
  };

  const handleSimulatedFileTest = async (kind: 'suspicious' | 'safe') => {
    setError(null);
    setLoading(true);
    try {
      if (kind === 'suspicious') {
        setSelectedFileName('Wire_Remittance_2026.pdf.exe');
        const fakePePayload = btoa('MZ\x90\x00This program cannot be run in DOS mode. powershell -enc aGVsbG8=');
        const res = await api.analyzeFile(
          {
            fileName: 'Wire_Remittance_2026.pdf.exe',
            mimeType: 'application/pdf',
            base64Content: fakePePayload
          },
          token
        );
        setResult(res.scan);
        onScanComplete?.(res.scan);
      } else {
        setSelectedFileName('Quarterly_Security_Summary.pdf');
        const cleanPdfPayload = btoa('%PDF-1.7\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF');
        const res = await api.analyzeFile(
          {
            fileName: 'Quarterly_Security_Summary.pdf',
            mimeType: 'application/pdf',
            base64Content: cleanPdfPayload
          },
          token
        );
        setResult(res.scan);
        onScanComplete?.(res.scan);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Sample triage failed.');
    } finally {
      setLoading(false);
    }
  };

  const tone = result ? verdictTone(result.verdict) : null;

  return (
    <div className="bg-white border border-[#DCE4EC]">
      <div className="border-b border-[#DCE4EC] bg-[#F5F8FA] p-3 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            setActiveTab('url');
            setError(null);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'url'
              ? 'bg-[#0D2438] text-white'
              : 'bg-white text-[#4A5D6E] border border-[#DCE4EC] hover:text-[#0D2438]'
          }`}
        >
          <Globe className="w-4 h-4" />
          <span>URL & Domain Analysis</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('message');
            setError(null);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'message'
              ? 'bg-[#0D2438] text-white'
              : 'bg-white text-[#4A5D6E] border border-[#DCE4EC] hover:text-[#0D2438]'
          }`}
        >
          <Mail className="w-4 h-4" />
          <span>Phishing Message Scanner</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setActiveTab('file');
            setError(null);
          }}
          className={`inline-flex items-center gap-2 px-4 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeTab === 'file'
              ? 'bg-[#0D2438] text-white'
              : 'bg-white text-[#4A5D6E] border border-[#DCE4EC] hover:text-[#0D2438]'
          }`}
        >
          <FileCheck className="w-4 h-4" />
          <span>Safe File Intake</span>
        </button>
      </div>

      <div className="p-6 md:p-8 space-y-6">
        {activeTab === 'url' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="url-analyzer-input" className="block text-[13px] font-semibold text-[#0D2438] mb-2">
                Website URL or Domain to Inspect
              </label>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  id="url-analyzer-input"
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void runUrlScan();
                  }}
                  placeholder="https://example.com/verify-account"
                  className="flex-1 px-4 py-3 text-[14px] font-mono bg-[#F5F8FA] border border-[#DCE4EC] text-[#0D2438] placeholder:text-[#7D8E9E] focus:outline-none focus:border-[#0D2438]"
                />
                <button
                  type="button"
                  disabled={loading}
                  onClick={() => void runUrlScan()}
                  className="px-6 py-3 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center justify-center gap-2"
                >
                  <span>{loading ? 'Analyzing...' : 'Inspect URL'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#526577]">
              <span className="font-medium text-[#0D2438]">Try sample:</span>
              <button
                type="button"
                onClick={() => {
                  const sample = 'http://paypa1-security-login.account-verify.xyz/signin';
                  setUrlInput(sample);
                  void runUrlScan(sample);
                }}
                className="underline underline-offset-4 hover:text-[#0D2438] cursor-pointer"
              >
                Phishing Lookalike Link
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => {
                  const sample = 'https://www.nist.gov/cyberframework';
                  setUrlInput(sample);
                  void runUrlScan(sample);
                }}
                className="underline underline-offset-4 hover:text-[#0D2438] cursor-pointer"
              >
                Verified Institutional Domain
              </button>
            </div>
          </div>
        )}

        {activeTab === 'message' && (
          <div className="space-y-4">
            <div>
              <label htmlFor="msg-sender" className="block text-[13px] font-semibold text-[#0D2438] mb-2">
                Sender Email or Phone Header (Optional)
              </label>
              <input
                id="msg-sender"
                type="text"
                value={senderInput}
                onChange={(e) => setSenderInput(e.target.value)}
                placeholder="support-alerts@gmail.com or +1-800-555-0199"
                className="w-full px-4 py-2.5 text-[14px] bg-[#F5F8FA] border border-[#DCE4EC] text-[#0D2438] placeholder:text-[#7D8E9E] focus:outline-none focus:border-[#0D2438]"
              />
            </div>

            <div>
              <label htmlFor="msg-body" className="block text-[13px] font-semibold text-[#0D2438] mb-2">
                Suspicious SMS, Email, or Chat Message Text
              </label>
              <textarea
                id="msg-body"
                rows={4}
                value={messageInput}
                onChange={(e) => setMessageInput(e.target.value)}
                placeholder="Paste the exact message content here to inspect urgency triggers, OTP requests, and embedded links..."
                className="w-full px-4 py-3 text-[14px] bg-[#F5F8FA] border border-[#DCE4EC] text-[#0D2438] placeholder:text-[#7D8E9E] focus:outline-none focus:border-[#0D2438]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#526577]">
                <span className="font-medium text-[#0D2438]">Try sample:</span>
                <button
                  type="button"
                  onClick={() => {
                    setSenderInput('security-notice@gmail.com');
                    setMessageInput(
                      'FINAL NOTICE: Your PayPal account will be suspended within 24 hours. Verify your password and OTP immediately at http://paypal-verify-login.click/kyc'
                    );
                  }}
                  className="underline underline-offset-4 hover:text-[#0D2438] cursor-pointer"
                >
                  Urgent Banking Phish
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => {
                    setSenderInput('calendar@company-team.com');
                    setMessageInput(
                      'Hi team, please review the updated Tuesday project agenda before our 2 PM design sync. Let me know if you need any slides adjusted.'
                    );
                  }}
                  className="underline underline-offset-4 hover:text-[#0D2438] cursor-pointer"
                >
                  Normal Team Message
                </button>
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={() => void runMessageScan()}
                className="px-6 py-3 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
              >
                <span>{loading ? 'Scanning...' : 'Analyze Message'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {activeTab === 'file' && (
          <div className="space-y-4">
            <div
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const file = e.dataTransfer.files?.[0];
                if (file) handleFileUpload(file);
              }}
              className="border border-dashed border-[#9DB0C2] bg-[#F5F8FA] hover:bg-[#EEF3F7] transition-colors p-8 text-center cursor-pointer"
            >
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
              <Upload className="w-7 h-7 text-[#0D2438] mx-auto mb-3" strokeWidth={1.6} />
              <p className="text-[15px] font-semibold text-[#0D2438]">
                {selectedFileName ? `Selected: ${selectedFileName}` : 'Select or drop a file for safe static triage'}
              </p>
              <p className="text-[13px] text-[#526577] mt-1">
                Inspected in isolated memory (max 5 MB). Files are never executed or written to disk.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[12px] text-[#526577]">
              <span className="font-medium text-[#0D2438]">Run safe sample triage:</span>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleSimulatedFileTest('suspicious')}
                className="underline underline-offset-4 hover:text-[#0D2438] cursor-pointer"
              >
                Spoofed Double-Extension (.pdf.exe)
              </button>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleSimulatedFileTest('safe')}
                className="underline underline-offset-4 hover:text-[#0D2438] cursor-pointer"
              >
                Clean PDF Header Sample
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="p-4 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px] flex items-center gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {result && tone && (
          <motion.div
            key={result.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="pt-6 border-t border-[#DCE4EC] space-y-6"
          >
            <div className={`p-6 border ${tone.border} ${tone.bg} flex flex-col md:flex-row md:items-center justify-between gap-6`}>
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 text-[12px] font-semibold uppercase tracking-wider text-[#526577]">
                  <span>{result.type.toUpperCase()} INSPECTION</span>
                  <span aria-hidden="true">·</span>
                  <span className={tone.text}>{result.verdict}</span>
                </div>
                <h3 className="font-serif text-[24px] font-semibold text-[#0D2438]">
                  {result.summary}
                </h3>
                <p className="text-[13px] font-mono text-[#4A5D6E] break-all">
                  Target: {result.targetPreview}
                </p>
              </div>

              <div className="shrink-0 bg-white border border-[#DCE4EC] px-6 py-4 min-w-[160px] text-center">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#526577]">
                  Risk Score
                </div>
                <div className={`text-[36px] font-mono font-semibold tabular-nums leading-tight mt-1 ${tone.text}`}>
                  {result.riskScore}
                  <span className="text-[16px] text-[#7D8E9E]">/100</span>
                </div>
                <div className="w-full h-1.5 bg-[#EEF3F7] mt-2 overflow-hidden">
                  <div
                    className={`h-full ${tone.bar} transition-all duration-300`}
                    style={{ width: `${Math.max(4, result.riskScore)}%` }}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-[14px] font-semibold text-[#0D2438]">
                  Explainable Security Indicators ({result.indicators.length})
                </h4>
                {!user && (
                  <button
                    type="button"
                    onClick={() => navigate('/login')}
                    className="text-[12px] font-medium text-[#0D2438] underline underline-offset-4 cursor-pointer"
                  >
                    Sign in to save scan history
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.indicators.map((ind) => (
                  <div
                    key={ind.id}
                    className="p-4 bg-[#F5F8FA] border border-[#DCE4EC] space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[12px] text-[#526577]">
                      <span>{ind.category}</span>
                      <span className="font-mono tabular-nums font-medium text-[#0D2438]">
                        {severityLabel(ind.severity)} · +{ind.weight} pts
                      </span>
                    </div>
                    <div className="text-[14px] font-semibold text-[#0D2438] flex items-start gap-2">
                      {ind.weight === 0 ? (
                        <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0 mt-0.5" />
                      ) : (
                        <ShieldAlert className="w-4 h-4 text-[#C2410C] shrink-0 mt-0.5" />
                      )}
                      <span>{ind.label}</span>
                    </div>
                    <p className="text-[13px] text-[#4A5D6E] leading-relaxed">{ind.explanation}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="p-5 border border-[#DCE4EC] bg-white space-y-3">
                <h4 className="text-[13px] font-semibold uppercase tracking-wider text-[#526577]">
                  Technical Diagnostics
                </h4>
                <dl className="grid grid-cols-2 gap-y-2.5 gap-x-4 text-[13px]">
                  {Object.entries(result.metadata)
                    .filter(([k]) => !['recommendations', 'handlingAdvice', 'extractedUrls', 'matchedPhrases'].includes(k))
                    .map(([key, val]) => (
                      <div key={key} className="col-span-2 sm:col-span-1">
                        <dt className="text-[11px] uppercase tracking-wider text-[#526577]">
                          {key.replace(/([A-Z])/g, ' $1')}
                        </dt>
                        <dd className="font-mono text-[#0D2438] break-all mt-0.5 tabular-nums">
                          {typeof val === 'boolean' ? (val ? 'Yes' : 'No') : String(val)}
                        </dd>
                      </div>
                    ))}
                </dl>
              </div>

              <div className="p-5 border border-[#DCE4EC] bg-[#0D2438] text-white space-y-3">
                <h4 className="text-[13px] font-semibold uppercase tracking-wider text-slate-300">
                  Recommended Safeguard Actions
                </h4>
                <ul className="space-y-2 text-[13px] text-slate-200">
                  {((result.metadata.recommendations as string[] | undefined) ||
                    (result.metadata.handlingAdvice as string[] | undefined) ||
                    []).map((tip, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-slate-300 shrink-0 mt-0.5" />
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
                {result.riskScore >= 45 && (
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => navigate(user ? '/dashboard' : '/login')}
                      className="inline-flex items-center gap-2 text-[12px] font-medium text-white underline underline-offset-4 hover:text-slate-200 cursor-pointer"
                    >
                      <Flag className="w-3.5 h-3.5" />
                      <span>{user ? 'Escalate in My Dashboard Report Form' : 'Sign in to report this threat'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
