import {
  Archive,
  BarChart3,
  Bell,
  Check,
  CheckCircle2,
  Eye,
  Flag,
  Globe,
  LogOut,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  Trash2
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { ScanDetailModal } from '../components/ScanDetailModal.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import { api } from '../services/api.ts';
import type {
  AnalystOverviewData,
  EvidenceItemRecord,
  IncidentRecord,
  IncidentStatus,
  NotificationRecord,
  ReportStatus,
  ScamReportRecord,
  ScanRecord,
  ThreatIntelRecord,
  ThreatSeverity
} from '../types/index.ts';

type AnalystTab =
  | 'overview'
  | 'incidents'
  | 'reports'
  | 'intel'
  | 'evidence'
  | 'scans'
  | 'notifications';

export function AnalystDashboardPage() {
  const { user, token, logout } = useAuth();
  const { navigate } = useRouter();

  const [tab, setTab] = useState<AnalystTab>('overview');
  const [overview, setOverview] = useState<AnalystOverviewData | null>(null);
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [reports, setReports] = useState<ScamReportRecord[]>([]);
  const [threatIntel, setThreatIntel] = useState<ThreatIntelRecord[]>([]);
  const [evidence, setEvidence] = useState<EvidenceItemRecord[]>([]);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);
  const [scanTypeFilter, setScanTypeFilter] = useState('all');
  const [scanQuery, setScanQuery] = useState('');
  const [incidentFilter, setIncidentFilter] = useState<'all' | IncidentStatus>('all');
  const [caseNotes, setCaseNotes] = useState<Record<string, string>>({});

  // Threat Intel IOC creation form
  const [iocType, setIocType] = useState<ThreatIntelRecord['iocType']>('domain');
  const [iocIndicator, setIocIndicator] = useState('');
  const [iocFamily, setIocFamily] = useState('');
  const [iocSeverity, setIocSeverity] = useState<ThreatSeverity>('high');
  const [iocConfidence, setIocConfidence] = useState(90);
  const [iocGuidance, setIocGuidance] = useState('');
  const [iocSubmitting, setIocSubmitting] = useState(false);

  const loadAnalystConsole = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [ov, inc, rep, ioc, ev, scn, ntf] = await Promise.all([
        api.getAnalystOverview(token),
        api.getAnalystIncidents(token),
        api.getAnalystReports(token),
        api.getAnalystThreatIntel(token),
        api.getAnalystEvidence(token),
        api.getAnalystAnalysisReports({ type: 'all' }, token),
        api.getMyNotifications(token)
      ]);
      setOverview(ov);
      setIncidents(inc.incidents);
      setReports(rep.reports);
      setThreatIntel(ioc.indicators);
      setEvidence(ev.evidence);
      setScans(scn.scans);
      setNotifications(ntf.notifications);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load Security Analyst console.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!user || !token) {
      navigate('/login');
      return;
    }
    if (user.role !== 'analyst' && user.role !== 'admin') {
      navigate('/dashboard');
      return;
    }
    void loadAnalystConsole();
  }, [user, token, navigate, loadAnalystConsole]);

  if (!user || !token || (user.role !== 'analyst' && user.role !== 'admin')) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const handleIncidentUpdate = async (
    id: string,
    status: IncidentStatus,
    assignToSelf: boolean
  ) => {
    const note = (caseNotes[id] || '').trim();
    const res = await api.updateAnalystIncident(id, { status, note, assignToSelf }, token);
    setIncidents((prev) => prev.map((i) => (i.id === id ? res.incident : i)));
    setCaseNotes((prev) => ({ ...prev, [id]: '' }));
    const ov = await api.getAnalystOverview(token);
    setOverview(ov);
  };

  const handleReportTriage = async (
    id: string,
    status: ReportStatus,
    publishedToFeed: boolean,
    promoteToThreatIntel: boolean
  ) => {
    const res = await api.triageAnalystReport(
      id,
      { status, publishedToFeed, promoteToThreatIntel },
      token
    );
    setReports((prev) => prev.map((r) => (r.id === id ? res.report : r)));
    if (promoteToThreatIntel) {
      const iocRes = await api.getAnalystThreatIntel(token);
      setThreatIntel(iocRes.indicators);
    }
    const ov = await api.getAnalystOverview(token);
    setOverview(ov);
  };

  const handleCreateIoc = async (e: React.FormEvent) => {
    e.preventDefault();
    setIocSubmitting(true);
    try {
      const res = await api.createAnalystThreatIntel(
        {
          iocType,
          indicator: iocIndicator,
          threatFamily: iocFamily,
          severity: iocSeverity,
          confidence: iocConfidence,
          guidance: iocGuidance
        },
        token
      );
      setThreatIntel((prev) => [res.indicator, ...prev]);
      setIocIndicator('');
      setIocFamily('');
      setIocGuidance('');
    } finally {
      setIocSubmitting(false);
    }
  };

  const handleDeleteIoc = async (id: string) => {
    await api.deleteAnalystThreatIntel(id, token);
    setThreatIntel((prev) => prev.filter((i) => i.id !== id));
  };

  const handleToggleVerifyEvidence = async (item: EvidenceItemRecord) => {
    const res = await api.verifyAnalystEvidence(item.id, !item.verifiedByAnalyst, token);
    setEvidence((prev) => prev.map((e) => (e.id === item.id ? res.evidence : e)));
  };

  const handleMarkRead = async (id: string) => {
    await api.markNotificationRead(id, token);
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const filteredIncidents = incidents.filter(
    (inc) => incidentFilter === 'all' || inc.status === incidentFilter
  );

  const filteredScans = scans.filter((s) => {
    if (scanTypeFilter !== 'all' && s.type !== scanTypeFilter) return false;
    if (scanQuery.trim()) {
      const q = scanQuery.trim().toLowerCase();
      return (
        s.targetPreview.toLowerCase().includes(q) ||
        (s.userEmail || '').toLowerCase().includes(q) ||
        s.verdict.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const navItems: Array<{ id: AnalystTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'SOC Overview', icon: <BarChart3 className="w-4 h-4" /> },
    {
      id: 'incidents',
      label: `Incident Queue (${incidents.filter((i) => i.status === 'open' || i.status === 'investigating').length})`,
      icon: <ShieldAlert className="w-4 h-4" />
    },
    {
      id: 'reports',
      label: `Report Triage (${reports.filter((r) => r.status === 'pending').length})`,
      icon: <Flag className="w-4 h-4" />
    },
    { id: 'intel', label: `Threat Intel (${threatIntel.length})`, icon: <Globe className="w-4 h-4" /> },
    { id: 'evidence', label: `Evidence Vault (${evidence.length})`, icon: <Archive className="w-4 h-4" /> },
    { id: 'scans', label: 'Analysis Reports', icon: <Search className="w-4 h-4" /> },
    { id: 'notifications', label: `Alerts (${unreadCount})`, icon: <Bell className="w-4 h-4" /> }
  ];

  return (
    <div className="bg-[#EEF3F7] min-h-[calc(100vh-80px)]">
      <div className="max-w-[1360px] mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 bg-[#0D2438] text-white p-6 space-y-6">
          <div className="space-y-1 border-b border-white/15 pb-5">
            <div className="flex items-center gap-2 text-slate-300 text-[11px] uppercase tracking-[0.16em]">
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Security Operations</span>
            </div>
            <h1 className="font-serif text-[24px] font-medium">Analyst Console</h1>
            <p className="text-[12px] text-slate-300 truncate">{user.email}</p>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-[13px] font-medium text-left transition-colors cursor-pointer ${
                  tab === item.id ? 'bg-white text-[#0D2438]' : 'text-slate-200 hover:bg-[#16334D]'
                }`}
              >
                {item.icon}
                <span className="truncate">{item.label}</span>
              </button>
            ))}
          </nav>

          <div className="pt-4 border-t border-white/15 space-y-2">
            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="w-full flex items-center gap-2 py-2 px-3.5 text-[12px] text-left text-slate-200 hover:text-white cursor-pointer"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Return to Admin Control Centre</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="w-full py-2 px-3.5 text-[12px] text-left text-slate-300 hover:text-white cursor-pointer"
            >
              Personal User Workspace
            </button>
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="w-full flex items-center gap-2 py-2 px-3.5 text-[12px] text-slate-300 hover:text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        <main className="lg:col-span-9 space-y-6">
          {error && (
            <div className="p-4 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[13px]">
              {error}
            </div>
          )}

          {loading ? (
            <div className="bg-white border border-[#DCE4EC] p-8 space-y-4">
              <div className="h-24 bg-[#F5F8FA] animate-pulse" />
              <div className="h-48 bg-[#F5F8FA] animate-pulse" />
            </div>
          ) : (
            <>
              {tab === 'overview' && overview && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-white border border-[#DCE4EC] p-5 space-y-1">
                      <div className="text-[12px] text-[#526577]">Active Incidents</div>
                      <div className="font-mono text-[30px] font-semibold tabular-nums text-[#B91C1C]">
                        {overview.metrics.openIncidents}
                      </div>
                    </div>
                    <div className="bg-white border border-[#DCE4EC] p-5 space-y-1">
                      <div className="text-[12px] text-[#526577]">Pending Reports</div>
                      <div className="font-mono text-[30px] font-semibold tabular-nums text-[#D97706]">
                        {overview.metrics.pendingReports}
                      </div>
                    </div>
                    <div className="bg-white border border-[#DCE4EC] p-5 space-y-1">
                      <div className="text-[12px] text-[#526577]">Active Threat IOCs</div>
                      <div className="font-mono text-[30px] font-semibold tabular-nums text-[#0D2438]">
                        {overview.metrics.activeIocs}
                      </div>
                    </div>
                    <div className="bg-white border border-[#DCE4EC] p-5 space-y-1">
                      <div className="text-[12px] text-[#526577]">Unverified Evidence</div>
                      <div className="font-mono text-[30px] font-semibold tabular-nums text-[#0D2438]">
                        {overview.metrics.unverifiedEvidence}
                      </div>
                    </div>
                  </div>

                  <div className="bg-white border border-[#DCE4EC] p-6 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="font-serif text-[20px] font-medium text-[#0D2438]">
                        Recent Incident Escalations
                      </h2>
                      <button
                        type="button"
                        onClick={() => setTab('incidents')}
                        className="text-[12px] font-medium text-[#0D2438] underline underline-offset-4 cursor-pointer"
                      >
                        Open Incident Queue
                      </button>
                    </div>
                    {overview.recentIncidents.length === 0 ? (
                      <p className="text-[13px] text-[#526577]">No user incidents submitted yet.</p>
                    ) : (
                      <div className="divide-y divide-[#DCE4EC]">
                        {overview.recentIncidents.map((inc) => (
                          <div
                            key={inc.id}
                            className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-[13px]"
                          >
                            <div className="min-w-0">
                              <span className="font-mono uppercase text-[11px] text-[#526577] mr-2">
                                [{inc.severity}]
                              </span>
                              <span className="font-medium text-[#0D2438]">{inc.title}</span>
                            </div>
                            <span className="font-mono text-[12px] uppercase text-[#0D2438] shrink-0">
                              {inc.status}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {tab === 'incidents' && (
                <div className="bg-white border border-[#DCE4EC] p-6 space-y-5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#DCE4EC] pb-4">
                    <div>
                      <h2 className="font-serif text-[24px] font-medium text-[#0D2438]">
                        Incident Response Queue
                      </h2>
                      <p className="text-[13px] text-[#526577]">
                        Assign cases, log forensic investigation notes, and update containment
                        status.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {(['all', 'open', 'investigating', 'contained', 'resolved'] as const).map(
                        (st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => setIncidentFilter(st)}
                            className={`px-3 py-1.5 text-[12px] font-medium capitalize cursor-pointer ${
                              incidentFilter === st
                                ? 'bg-[#0D2438] text-white'
                                : 'bg-[#F5F8FA] text-[#4A5D6E]'
                            }`}
                          >
                            {st}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  {filteredIncidents.length === 0 ? (
                    <p className="text-[14px] text-[#526577] py-6">
                      No incidents matching the selected filter.
                    </p>
                  ) : (
                    <div className="space-y-4">
                      {filteredIncidents.map((inc) => (
                        <div key={inc.id} className="p-5 border border-[#DCE4EC] bg-[#F5F8FA] space-y-3">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#526577]">
                            <span>
                              {inc.id.toUpperCase()} · {inc.reporterName} ({inc.reporterEmail}) ·{' '}
                              {inc.channel.replace('_', ' ')}
                            </span>
                            <span className="font-mono uppercase font-semibold text-[#0D2438]">
                              {inc.status} {inc.assignedAnalyst ? `· ${inc.assignedAnalyst}` : ''}
                            </span>
                          </div>
                          <h3 className="font-serif text-[20px] text-[#0D2438]">{inc.title}</h3>
                          <div className="font-mono text-[13px] bg-white border border-[#DCE4EC] px-3.5 py-2 text-[#0D2438] break-all">
                            {inc.indicatorRef}
                          </div>
                          <p className="text-[13px] text-[#4A5D6E]">{inc.description}</p>

                          <div className="space-y-1.5 pt-2 border-t border-[#DCE4EC]">
                            {inc.timeline.map((entry) => (
                              <div key={entry.id} className="text-[12px] text-[#4A5D6E] bg-white border border-[#DCE4EC] px-3 py-1.5">
                                <strong className="text-[#0D2438]">{entry.actorName}</strong> (
                                {entry.actorRole}): {entry.note}
                              </div>
                            ))}
                          </div>

                          <div className="pt-2 space-y-2">
                            <input
                              type="text"
                              value={caseNotes[inc.id] || ''}
                              onChange={(e) =>
                                setCaseNotes((prev) => ({ ...prev, [inc.id]: e.target.value }))
                              }
                              placeholder="Enter analyst triage note before changing status..."
                              className="w-full px-3.5 py-2 text-[13px] bg-white border border-[#DCE4EC]"
                            />
                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => void handleIncidentUpdate(inc.id, 'investigating', true)}
                                className="px-3.5 py-1.5 bg-[#0D2438] text-white text-[12px] font-medium cursor-pointer"
                              >
                                Assign Self & Investigate
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleIncidentUpdate(inc.id, 'contained', true)}
                                className="px-3.5 py-1.5 bg-white border border-[#DCE4EC] text-[#0D2438] text-[12px] font-medium hover:border-[#0D2438] cursor-pointer"
                              >
                                Mark Contained
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleIncidentUpdate(inc.id, 'resolved', true)}
                                className="px-3.5 py-1.5 bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[12px] font-medium cursor-pointer"
                              >
                                Mark Resolved
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'reports' && (
                <div className="bg-white border border-[#DCE4EC] p-6 space-y-5">
                  <div>
                    <h2 className="font-serif text-[24px] font-medium text-[#0D2438]">
                      Community Reports Triage
                    </h2>
                    <p className="text-[13px] text-[#526577]">
                      Verify user submissions, publish to public Scam Alerts, and optionally promote
                      directly into Threat Intelligence IOCs.
                    </p>
                  </div>

                  <div className="space-y-4">
                    {reports.map((rep) => (
                      <div key={rep.id} className="p-5 border border-[#DCE4EC] bg-[#F5F8FA] space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#526577]">
                          <span>
                            {rep.category.replace('_', ' ')} · {rep.reporterName} ({rep.reporterEmail})
                          </span>
                          <span className="font-mono uppercase font-semibold text-[#0D2438]">
                            {rep.status} {rep.publishedToFeed ? '· Public Feed' : ''}
                          </span>
                        </div>
                        <div className="font-mono text-[13px] bg-white border border-[#DCE4EC] px-3.5 py-2 text-[#0D2438] break-all">
                          {rep.indicatorValue}
                        </div>
                        <p className="text-[13px] text-[#4A5D6E]">{rep.description}</p>

                        <div className="flex flex-wrap gap-2 pt-2">
                          <button
                            type="button"
                            onClick={() => void handleReportTriage(rep.id, 'verified', true, true)}
                            className="px-3.5 py-1.5 bg-[#0D2438] text-white text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Verify, Publish & Promote IOC</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleReportTriage(rep.id, 'verified', true, false)}
                            className="px-3.5 py-1.5 bg-white border border-[#DCE4EC] text-[#0D2438] text-[12px] font-medium hover:border-[#0D2438] cursor-pointer"
                          >
                            Verify & Publish Only
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleReportTriage(rep.id, 'dismissed', false, false)}
                            className="px-3.5 py-1.5 bg-white border border-[#DCE4EC] text-[#526577] text-[12px] hover:text-[#B91C1C] cursor-pointer"
                          >
                            Dismiss
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'intel' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={handleCreateIoc}
                    className="lg:col-span-5 bg-white border border-[#DCE4EC] p-6 space-y-4"
                  >
                    <h2 className="font-serif text-[22px] font-medium text-[#0D2438] flex items-center gap-2">
                      <Plus className="w-4 h-4" />
                      <span>Publish Threat IOC</span>
                    </h2>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                          IOC Type
                        </label>
                        <select
                          value={iocType}
                          onChange={(e) => setIocType(e.target.value as ThreatIntelRecord['iocType'])}
                          className="w-full px-3 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                        >
                          <option value="domain">Domain</option>
                          <option value="url">Full URL</option>
                          <option value="sha256">SHA-256</option>
                          <option value="sender">Sender Email/ID</option>
                          <option value="pattern">Payload Pattern</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                          Severity
                        </label>
                        <select
                          value={iocSeverity}
                          onChange={(e) => setIocSeverity(e.target.value as ThreatSeverity)}
                          className="w-full px-3 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                        >
                          <option value="low">Low</option>
                          <option value="medium">Medium</option>
                          <option value="high">High</option>
                          <option value="critical">Critical</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                        Indicator Value
                      </label>
                      <input
                        type="text"
                        required
                        value={iocIndicator}
                        onChange={(e) => setIocIndicator(e.target.value)}
                        placeholder="kyc-update-alert.xyz"
                        className="w-full px-3.5 py-2 text-[13px] font-mono bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-3">
                      <div className="col-span-2">
                        <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                          Threat Family
                        </label>
                        <input
                          type="text"
                          required
                          value={iocFamily}
                          onChange={(e) => setIocFamily(e.target.value)}
                          placeholder="Credential Harvester"
                          className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                        />
                      </div>
                      <div>
                        <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                          Confidence %
                        </label>
                        <input
                          type="number"
                          min={10}
                          max={100}
                          value={iocConfidence}
                          onChange={(e) => setIocConfidence(Number(e.target.value))}
                          className="w-full px-3 py-2 text-[13px] font-mono bg-[#F5F8FA] border border-[#DCE4EC]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                        Mitigation Guidance
                      </label>
                      <textarea
                        rows={3}
                        required
                        value={iocGuidance}
                        onChange={(e) => setIocGuidance(e.target.value)}
                        placeholder="Block domain and alert users..."
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={iocSubmitting}
                      className="w-full py-2.5 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] cursor-pointer"
                    >
                      {iocSubmitting ? 'Publishing IOC...' : 'Add Threat Indicator'}
                    </button>
                  </form>

                  <div className="lg:col-span-7 bg-white border border-[#DCE4EC] p-6 space-y-4">
                    <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                      Active Threat Intelligence ({threatIntel.length})
                    </h2>
                    <div className="space-y-3">
                      {threatIntel.map((ioc) => (
                        <div key={ioc.id} className="p-4 border border-[#DCE4EC] bg-[#F5F8FA] space-y-2">
                          <div className="flex items-center justify-between text-[12px] text-[#526577]">
                            <span className="font-mono uppercase font-semibold text-[#0D2438]">
                              {ioc.iocType} · {ioc.threatFamily} · {ioc.confidence}%
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleDeleteIoc(ioc.id)}
                              aria-label="Remove threat indicator"
                              className="text-[#526577] hover:text-[#B91C1C] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="font-mono text-[13px] bg-white border border-[#DCE4EC] px-3 py-1.5 text-[#0D2438] break-all">
                            {ioc.indicator}
                          </div>
                          <p className="text-[13px] text-[#4A5D6E]">{ioc.guidance}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'evidence' && (
                <div className="bg-white border border-[#DCE4EC] p-6 space-y-4">
                  <h2 className="font-serif text-[24px] font-medium text-[#0D2438]">
                    Evidence Vault Custody Review
                  </h2>
                  {evidence.length === 0 ? (
                    <p className="text-[14px] text-[#526577] py-6">
                      No user-submitted evidence items yet.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {evidence.map((item) => (
                        <div key={item.id} className="p-4 border border-[#DCE4EC] bg-[#F5F8FA] space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#526577]">
                            <span>
                              {item.evidenceType.replace('_', ' ')} · Owner: {item.ownerEmail}
                            </span>
                            <button
                              type="button"
                              onClick={() => void handleToggleVerifyEvidence(item)}
                              className={`px-3 py-1 text-[12px] font-medium border cursor-pointer ${
                                item.verifiedByAnalyst
                                  ? 'bg-[#F0FDF4] border-[#BBF7D0] text-[#15803D]'
                                  : 'bg-white border-[#DCE4EC] text-[#0D2438] hover:border-[#0D2438]'
                              }`}
                            >
                              {item.verifiedByAnalyst ? 'Custody Verified' : 'Verify Custody'}
                            </button>
                          </div>
                          <h3 className="font-serif text-[18px] text-[#0D2438]">{item.title}</h3>
                          <div className="font-mono text-[12px] bg-white border border-[#DCE4EC] p-3 text-[#0D2438] break-all">
                            {item.artifactValue}
                          </div>
                          <div className="font-mono text-[11px] text-[#526577] break-all">
                            SHA-256: {item.sha256Digest}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'scans' && (
                <div className="bg-white border border-[#DCE4EC]">
                  <div className="p-5 border-b border-[#DCE4EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-2">
                      {(['all', 'url', 'message', 'file'] as const).map((t) => (
                        <button
                          key={t}
                          type="button"
                          onClick={() => setScanTypeFilter(t)}
                          className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer ${
                            scanTypeFilter === t
                              ? 'bg-[#0D2438] text-white'
                              : 'bg-[#F5F8FA] text-[#4A5D6E]'
                          }`}
                        >
                          {t === 'all' ? 'All' : t.toUpperCase()}
                        </button>
                      ))}
                    </div>
                    <input
                      type="text"
                      value={scanQuery}
                      onChange={(e) => setScanQuery(e.target.value)}
                      placeholder="Filter by target or user email..."
                      className="px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC] min-w-[240px]"
                    />
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#DCE4EC] bg-[#F5F8FA] text-[11px] uppercase tracking-wider text-[#526577]">
                          <th className="py-3 px-4">Type</th>
                          <th className="py-3 px-4">Target</th>
                          <th className="py-3 px-4">Account</th>
                          <th className="py-3 px-4">Verdict</th>
                          <th className="py-3 px-4 text-right">Score</th>
                          <th className="py-3 px-4 text-right">Report</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCE4EC] text-[13px]">
                        {filteredScans.map((scan) => (
                          <tr key={scan.id} className="hover:bg-[#F5F8FA]">
                            <td className="py-3 px-4 font-mono uppercase text-[12px] text-[#526577]">
                              {scan.type}
                            </td>
                            <td className="py-3 px-4 font-mono text-[#0D2438] max-w-xs truncate">
                              {scan.targetPreview}
                            </td>
                            <td className="py-3 px-4 text-[#526577]">
                              {scan.userEmail || 'Guest Session'}
                            </td>
                            <td className="py-3 px-4 font-medium text-[#0D2438]">{scan.verdict}</td>
                            <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold">
                              {scan.riskScore}/100
                            </td>
                            <td className="py-3 px-4 text-right">
                              <button
                                type="button"
                                onClick={() => setSelectedScan(scan)}
                                className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#DCE4EC] text-[12px] text-[#0D2438] hover:border-[#0D2438] cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Inspect</span>
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'notifications' && (
                <div className="bg-white border border-[#DCE4EC] p-6 space-y-4">
                  <h2 className="font-serif text-[24px] font-medium text-[#0D2438]">
                    SOC Analyst Notifications
                  </h2>
                  <div className="space-y-3">
                    {notifications.map((ntf) => (
                      <div
                        key={ntf.id}
                        className={`p-4 border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          ntf.isRead
                            ? 'bg-[#F5F8FA] border-[#DCE4EC]'
                            : 'bg-white border-[#0D2438]'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="text-[11px] font-mono uppercase text-[#526577]">
                            {ntf.category.replace('_', ' ')} ·{' '}
                            {new Date(ntf.createdAt).toLocaleString()}
                          </div>
                          <h3 className="text-[15px] font-semibold text-[#0D2438]">{ntf.title}</h3>
                          <p className="text-[13px] text-[#4A5D6E]">{ntf.message}</p>
                        </div>
                        {!ntf.isRead ? (
                          <button
                            type="button"
                            onClick={() => void handleMarkRead(ntf.id)}
                            className="px-3.5 py-1.5 bg-[#0D2438] text-white text-[12px] shrink-0 cursor-pointer"
                          >
                            Mark Read
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[12px] text-[#15803D] shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Read</span>
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </main>
      </div>

      <ScanDetailModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
    </div>
  );
}
