import {
  Archive,
  Bell,
  Check,
  CheckCircle2,
  Eye,
  Flag,
  LogOut,
  Search,
  Shield,
  ShieldAlert,
  Trash2
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { AnalyzerWorkbench } from '../components/AnalyzerWorkbench.tsx';
import { ScanDetailModal } from '../components/ScanDetailModal.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import { api } from '../services/api.ts';
import type {
  EvidenceItemRecord,
  IncidentRecord,
  NotificationRecord,
  ScamReportRecord,
  ScanRecord,
  ThreatSeverity
} from '../types/index.ts';

type UserTab = 'overview' | 'scanner' | 'incidents' | 'evidence' | 'reports' | 'notifications';

export function UserDashboardPage() {
  const { user, token, logout } = useAuth();
  const { navigate } = useRouter();

  const [activeTab, setActiveTab] = useState<UserTab>('overview');
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [reports, setReports] = useState<ScamReportRecord[]>([]);
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [evidence, setEvidence] = useState<EvidenceItemRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'url' | 'message' | 'file'>('all');
  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);

  // Scam Report form state
  const [repCategory, setRepCategory] = useState<ScamReportRecord['category']>('phishing_url');
  const [repIndicator, setRepIndicator] = useState('');
  const [repDescription, setRepDescription] = useState('');
  const [repSeverity, setRepSeverity] = useState<ThreatSeverity>('high');
  const [repSubmitting, setRepSubmitting] = useState(false);
  const [repSuccess, setRepSuccess] = useState(false);
  const [repError, setRepError] = useState<string | null>(null);

  // Incident form state
  const [incTitle, setIncTitle] = useState('');
  const [incChannel, setIncChannel] = useState<IncidentRecord['channel']>('web_url');
  const [incRef, setIncRef] = useState('');
  const [incSeverity, setIncSeverity] = useState<ThreatSeverity>('high');
  const [incDesc, setIncDesc] = useState('');
  const [incSubmitting, setIncSubmitting] = useState(false);
  const [incNoteDrafts, setIncNoteDrafts] = useState<Record<string, string>>({});

  // Evidence Vault form state
  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState<EvidenceItemRecord['evidenceType']>('url_snapshot');
  const [evValue, setEvValue] = useState('');
  const [evNotes, setEvNotes] = useState('');
  const [evLinkedIncident, setEvLinkedIncident] = useState('');
  const [evSubmitting, setEvSubmitting] = useState(false);

  const loadWorkspace = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [scanRes, repRes, incRes, evRes, ntfRes] = await Promise.all([
        api.getMyScans(token),
        api.getMyReports(token),
        api.getMyIncidents(token),
        api.getMyEvidence(token),
        api.getMyNotifications(token)
      ]);
      setScans(scanRes.scans);
      setReports(repRes.reports);
      setIncidents(incRes.incidents);
      setEvidence(evRes.evidence);
      setNotifications(ntfRes.notifications);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!user || !token) {
      navigate('/login');
      return;
    }
    void loadWorkspace();
  }, [user, token, navigate, loadWorkspace]);

  if (!user || !token) return null;

  const unreadCount = notifications.filter((n) => !n.isRead).length;
  const highRiskCount = scans.filter((s) => s.riskScore >= 45).length;

  const handleDeleteScan = async (id: string) => {
    await api.deleteScan(id, token);
    setScans((prev) => prev.filter((s) => s.id !== id));
  };

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setRepError(null);
    setRepSuccess(false);
    setRepSubmitting(true);
    try {
      const res = await api.submitReport(
        {
          category: repCategory,
          indicatorValue: repIndicator,
          description: repDescription,
          severity: repSeverity
        },
        token
      );
      setReports((prev) => [res.report, ...prev]);
      setRepIndicator('');
      setRepDescription('');
      setRepSuccess(true);
    } catch (err) {
      setRepError(err instanceof Error ? err.message : 'Unable to submit scam report.');
    } finally {
      setRepSubmitting(false);
    }
  };

  const handleCreateIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    setIncSubmitting(true);
    try {
      const res = await api.createIncident(
        {
          title: incTitle,
          channel: incChannel,
          indicatorRef: incRef,
          severity: incSeverity,
          description: incDesc
        },
        token
      );
      setIncidents((prev) => [res.incident, ...prev]);
      setIncTitle('');
      setIncRef('');
      setIncDesc('');
      const ntf = await api.getMyNotifications(token);
      setNotifications(ntf.notifications);
    } finally {
      setIncSubmitting(false);
    }
  };

  const handleAddIncidentNote = async (incidentId: string) => {
    const note = (incNoteDrafts[incidentId] || '').trim();
    if (!note) return;
    const res = await api.addIncidentNote(incidentId, note, token);
    setIncidents((prev) => prev.map((i) => (i.id === incidentId ? res.incident : i)));
    setIncNoteDrafts((prev) => ({ ...prev, [incidentId]: '' }));
  };

  const handleCreateEvidence = async (e: React.FormEvent) => {
    e.preventDefault();
    setEvSubmitting(true);
    try {
      const res = await api.createEvidence(
        {
          title: evTitle,
          evidenceType: evType,
          artifactValue: evValue,
          notes: evNotes,
          linkedIncidentId: evLinkedIncident || undefined
        },
        token
      );
      setEvidence((prev) => [res.evidence, ...prev]);
      setEvTitle('');
      setEvValue('');
      setEvNotes('');
      setEvLinkedIncident('');
    } finally {
      setEvSubmitting(false);
    }
  };

  const handleDeleteEvidence = async (id: string) => {
    await api.deleteEvidence(id, token);
    setEvidence((prev) => prev.filter((e) => e.id !== id));
  };

  const handleMarkNotificationRead = async (id: string) => {
    await api.markNotificationRead(id, token);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
    );
  };

  const handleMarkAllRead = async () => {
    await api.markAllNotificationsRead(token);
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
  };

  const filteredScans = scans.filter((s) => {
    if (typeFilter !== 'all' && s.type !== typeFilter) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.trim().toLowerCase();
      return (
        s.targetPreview.toLowerCase().includes(q) ||
        s.verdict.toLowerCase().includes(q) ||
        s.summary.toLowerCase().includes(q)
      );
    }
    return true;
  });

  return (
    <div className="bg-[#F5F8FA] min-h-[calc(100vh-80px)] py-10 md:py-14">
      <div className="max-w-[1200px] mx-auto px-6 space-y-8">
        <div className="bg-white border border-[#DCE4EC] p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <div className="text-[12px] text-[#526577] flex flex-wrap items-center gap-2">
              <span>User Security Workspace</span>
              <span aria-hidden="true">/</span>
              <span>{user.email}</span>
              <span aria-hidden="true">·</span>
              <span className="uppercase font-medium text-[#0D2438]">{user.role}</span>
            </div>
            <h1 className="font-serif text-[30px] md:text-[36px] font-medium text-[#0D2438]">
              Welcome back, {user.name}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('notifications')}
              className="px-4 py-2.5 bg-[#EEF3F7] border border-[#DCE4EC] text-[13px] font-medium text-[#0D2438] hover:border-[#0D2438] transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
            >
              <Bell className="w-4 h-4" />
              <span>Alerts ({unreadCount})</span>
            </button>
            {(user.role === 'analyst' || user.role === 'admin') && (
              <button
                type="button"
                onClick={() => navigate('/analyst')}
                className="px-4 py-2.5 bg-[#EEF3F7] border border-[#DCE4EC] text-[13px] font-medium text-[#0D2438] hover:border-[#0D2438] transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
              >
                <ShieldAlert className="w-4 h-4" />
                <span>Analyst Console</span>
              </button>
            )}
            {user.role === 'admin' && (
              <button
                type="button"
                onClick={() => navigate('/admin')}
                className="px-4 py-2.5 bg-[#0D2438] text-[13px] font-medium text-white hover:bg-[#16334D] transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
              >
                <Shield className="w-4 h-4" />
                <span>Admin Console</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/');
              }}
              className="px-4 py-2.5 border border-[#DCE4EC] text-[13px] font-medium text-[#4A5D6E] hover:text-[#0D2438] hover:border-[#0D2438] transition-colors whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-[#DCE4EC] p-5 space-y-1">
            <div className="text-[12px] text-[#526577]">Saved Scan Reports</div>
            <div className="font-mono text-[28px] font-semibold tabular-nums text-[#0D2438]">
              {scans.length}
            </div>
          </div>
          <div className="bg-white border border-[#DCE4EC] p-5 space-y-1">
            <div className="text-[12px] text-[#526577]">High-Risk Detections</div>
            <div className="font-mono text-[28px] font-semibold tabular-nums text-[#C2410C]">
              {highRiskCount}
            </div>
          </div>
          <div className="bg-white border border-[#DCE4EC] p-5 space-y-1">
            <div className="text-[12px] text-[#526577]">Incident Cases</div>
            <div className="font-mono text-[28px] font-semibold tabular-nums text-[#0D2438]">
              {incidents.length}
            </div>
          </div>
          <div className="bg-[#0D2438] text-white p-5 space-y-1">
            <div className="text-[12px] text-slate-300">Evidence Vault Items</div>
            <div className="font-mono text-[28px] font-semibold tabular-nums">
              {evidence.length}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: 'overview', label: `Analysis Reports (${scans.length})` },
            { id: 'scanner', label: 'Run New Scan' },
            { id: 'incidents', label: `Incidents (${incidents.length})` },
            { id: 'evidence', label: `Evidence Vault (${evidence.length})` },
            { id: 'reports', label: `Community Reports (${reports.length})` },
            { id: 'notifications', label: `Notifications (${unreadCount} unread)` }
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setActiveTab(item.id as UserTab)}
              className={`px-4 py-2.5 text-[13px] font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === item.id
                  ? 'bg-[#0D2438] text-white'
                  : 'bg-white border border-[#DCE4EC] text-[#4A5D6E] hover:text-[#0D2438]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="bg-white border border-[#DCE4EC]">
            <div className="p-4 border-b border-[#DCE4EC] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-2">
                {(['all', 'url', 'message', 'file'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTypeFilter(t)}
                    className={`px-3 py-1.5 text-[12px] font-medium cursor-pointer ${
                      typeFilter === t
                        ? 'bg-[#0D2438] text-white'
                        : 'bg-[#F5F8FA] text-[#4A5D6E] hover:text-[#0D2438]'
                    }`}
                  >
                    {t === 'all' ? 'All Types' : t.toUpperCase()}
                  </button>
                ))}
              </div>
              <div className="relative min-w-[240px]">
                <Search className="w-4 h-4 text-[#7D8E9E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search target or verdict..."
                  className="w-full pl-9 pr-4 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC] focus:outline-none focus:border-[#0D2438]"
                />
              </div>
            </div>

            {loading ? (
              <div className="p-8 space-y-3">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="h-12 bg-[#F5F8FA] animate-pulse" />
                ))}
              </div>
            ) : filteredScans.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <p className="font-serif text-[22px] text-[#0D2438]">No saved scan reports yet</p>
                <p className="text-[14px] text-[#526577]">
                  Inspect a URL, suspicious message, or file to log explainable threat telemetry.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('scanner')}
                  className="px-5 py-2.5 bg-[#0D2438] text-white text-[13px] font-medium cursor-pointer"
                >
                  Run First Scan
                </button>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#DCE4EC] bg-[#F5F8FA] text-[11px] uppercase tracking-wider text-[#526577]">
                      <th className="py-3 px-4 font-semibold">Type</th>
                      <th className="py-3 px-4 font-semibold">Target</th>
                      <th className="py-3 px-4 font-semibold">Verdict</th>
                      <th className="py-3 px-4 font-semibold text-right">Risk Score</th>
                      <th className="py-3 px-4 font-semibold">Date</th>
                      <th className="py-3 px-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DCE4EC] text-[13px]">
                    {filteredScans.map((scan) => (
                      <tr key={scan.id} className="hover:bg-[#F5F8FA] transition-colors">
                        <td className="py-3 px-4 font-mono uppercase text-[12px] text-[#526577]">
                          {scan.type}
                        </td>
                        <td className="py-3 px-4 font-mono text-[#0D2438] max-w-xs truncate">
                          {scan.targetPreview}
                        </td>
                        <td className="py-3 px-4 font-medium text-[#0D2438]">{scan.verdict}</td>
                        <td className="py-3 px-4 font-mono tabular-nums text-right font-semibold text-[#0D2438]">
                          {scan.riskScore}/100
                        </td>
                        <td className="py-3 px-4 text-[#526577] tabular-nums whitespace-nowrap">
                          {new Date(scan.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          <button
                            type="button"
                            onClick={() => setSelectedScan(scan)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#DCE4EC] bg-white text-[12px] text-[#0D2438] hover:border-[#0D2438] cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Inspect</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleDeleteScan(scan.id)}
                            aria-label="Delete scan"
                            className="inline-flex items-center justify-center p-1.5 border border-[#DCE4EC] bg-white text-[#526577] hover:text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {activeTab === 'scanner' && (
          <AnalyzerWorkbench
            onScanComplete={(newScan) => {
              setScans((prev) => [newScan, ...prev]);
            }}
          />
        )}

        {activeTab === 'incidents' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCreateIncident}
              className="lg:col-span-5 bg-white border border-[#DCE4EC] p-6 space-y-4"
            >
              <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                Open Security Incident
              </h2>
              <p className="text-[13px] text-[#526577]">
                Escalate an active scam attempt or suspected breach directly to the Security Analyst
                triage queue.
              </p>

              <div>
                <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                  Case Title
                </label>
                <input
                  type="text"
                  required
                  value={incTitle}
                  onChange={(e) => setIncTitle(e.target.value)}
                  placeholder="Received spoofed payroll wire request"
                  className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                    Vector Channel
                  </label>
                  <select
                    value={incChannel}
                    onChange={(e) => setIncChannel(e.target.value as IncidentRecord['channel'])}
                    className="w-full px-3 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                  >
                    <option value="web_url">Web URL</option>
                    <option value="email">Email</option>
                    <option value="sms">SMS / Text</option>
                    <option value="attachment">Attachment</option>
                    <option value="phone_call">Phone Call</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                    Severity
                  </label>
                  <select
                    value={incSeverity}
                    onChange={(e) => setIncSeverity(e.target.value as ThreatSeverity)}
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
                  Suspicious Indicator Reference
                </label>
                <input
                  type="text"
                  required
                  value={incRef}
                  onChange={(e) => setIncRef(e.target.value)}
                  placeholder="cfo-office@payroll-verify.xyz"
                  className="w-full px-3.5 py-2 text-[13px] font-mono bg-[#F5F8FA] border border-[#DCE4EC]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                  Incident Timeline Details
                </label>
                <textarea
                  rows={4}
                  required
                  value={incDesc}
                  onChange={(e) => setIncDesc(e.target.value)}
                  placeholder="Describe what occurred, any links clicked, or actions taken..."
                  className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                />
              </div>

              <button
                type="submit"
                disabled={incSubmitting}
                className="w-full py-2.5 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] cursor-pointer"
              >
                {incSubmitting ? 'Creating Case...' : 'Open Incident Case'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-[#DCE4EC] p-6 space-y-4">
              <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                My Incident Cases ({incidents.length})
              </h2>
              {incidents.length === 0 ? (
                <p className="text-[14px] text-[#526577] py-6">
                  No open security incidents recorded on your account.
                </p>
              ) : (
                <div className="space-y-4">
                  {incidents.map((inc) => (
                    <div key={inc.id} className="p-4 border border-[#DCE4EC] bg-[#F5F8FA] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#526577]">
                        <span className="font-mono font-semibold text-[#0D2438] uppercase">
                          {inc.id} · {inc.channel.replace('_', ' ')} · {inc.severity}
                        </span>
                        <span className="font-mono uppercase font-semibold text-[#0D2438]">
                          Status: {inc.status}
                          {inc.assignedAnalyst ? ` · Analyst: ${inc.assignedAnalyst}` : ''}
                        </span>
                      </div>
                      <h3 className="font-serif text-[19px] text-[#0D2438]">{inc.title}</h3>
                      <div className="font-mono text-[12px] bg-white border border-[#DCE4EC] px-3 py-1.5 text-[#0D2438] break-all">
                        {inc.indicatorRef}
                      </div>
                      <p className="text-[13px] text-[#4A5D6E]">{inc.description}</p>

                      <div className="pt-2 border-t border-[#DCE4EC] space-y-2">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-[#526577]">
                          Case Timeline
                        </div>
                        {inc.timeline.map((entry) => (
                          <div key={entry.id} className="text-[12px] text-[#4A5D6E] bg-white border border-[#DCE4EC] px-3 py-2">
                            <span className="font-semibold text-[#0D2438]">{entry.actorName}</span>{' '}
                            <span className="text-[#526577]">({entry.actorRole})</span>: {entry.note}
                          </div>
                        ))}
                        <div className="flex gap-2 pt-1">
                          <input
                            type="text"
                            value={incNoteDrafts[inc.id] || ''}
                            onChange={(e) =>
                              setIncNoteDrafts((prev) => ({ ...prev, [inc.id]: e.target.value }))
                            }
                            placeholder="Add follow-up context..."
                            className="flex-1 px-3 py-1.5 text-[12px] bg-white border border-[#DCE4EC]"
                          />
                          <button
                            type="button"
                            onClick={() => void handleAddIncidentNote(inc.id)}
                            className="px-3 py-1.5 bg-[#0D2438] text-white text-[12px] cursor-pointer"
                          >
                            Add Note
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'evidence' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleCreateEvidence}
              className="lg:col-span-5 bg-white border border-[#DCE4EC] p-6 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#0D2438]">
                <Archive className="w-4 h-4" />
                <h2 className="font-serif text-[22px] font-medium">Preserve Evidence Artifact</h2>
              </div>
              <p className="text-[13px] text-[#526577]">
                Store suspicious URLs, SMS transcripts, header logs, or file digests with an
                automatic SHA-256 chain-of-custody hash.
              </p>

              <div>
                <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                  Artifact Title
                </label>
                <input
                  type="text"
                  required
                  value={evTitle}
                  onChange={(e) => setEvTitle(e.target.value)}
                  placeholder="Phishing SMS from fake courier"
                  className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                  Artifact Type
                </label>
                <select
                  value={evType}
                  onChange={(e) => setEvType(e.target.value as EvidenceItemRecord['evidenceType'])}
                  className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                >
                  <option value="url_snapshot">Suspicious URL Snapshot</option>
                  <option value="message_transcript">SMS / Email Transcript</option>
                  <option value="file_hash">File SHA-256 / Metadata</option>
                  <option value="header_log">Email Routing Header Log</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                  Artifact Content / Hash
                </label>
                <textarea
                  rows={4}
                  required
                  value={evValue}
                  onChange={(e) => setEvValue(e.target.value)}
                  placeholder="Paste full suspicious URL, message body, or header block..."
                  className="w-full px-3.5 py-2 text-[13px] font-mono bg-[#F5F8FA] border border-[#DCE4EC]"
                />
              </div>

              {incidents.length > 0 && (
                <div>
                  <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                    Link to Incident (Optional)
                  </label>
                  <select
                    value={evLinkedIncident}
                    onChange={(e) => setEvLinkedIncident(e.target.value)}
                    className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                  >
                    <option value="">None</option>
                    {incidents.map((inc) => (
                      <option key={inc.id} value={inc.id}>
                        {inc.id} — {inc.title}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                  Investigator Notes
                </label>
                <input
                  type="text"
                  value={evNotes}
                  onChange={(e) => setEvNotes(e.target.value)}
                  placeholder="Timestamp or sender details..."
                  className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                />
              </div>

              <button
                type="submit"
                disabled={evSubmitting}
                className="w-full py-2.5 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] cursor-pointer"
              >
                {evSubmitting ? 'Hashing & Storing...' : 'Save to Evidence Vault'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-[#DCE4EC] p-6 space-y-4">
              <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                Preserved Evidence Vault ({evidence.length})
              </h2>
              {evidence.length === 0 ? (
                <p className="text-[14px] text-[#526577] py-6">
                  No evidence artifacts preserved yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {evidence.map((item) => (
                    <div key={item.id} className="p-4 border border-[#DCE4EC] bg-[#F5F8FA] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#526577]">
                        <span className="uppercase font-medium text-[#0D2438]">
                          {item.evidenceType.replace('_', ' ')}
                        </span>
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-[11px]">
                            {item.verifiedByAnalyst ? 'Analyst Custody Verified' : 'Awaiting Analyst Review'}
                          </span>
                          <button
                            type="button"
                            onClick={() => void handleDeleteEvidence(item.id)}
                            aria-label="Delete evidence"
                            className="text-[#526577] hover:text-[#B91C1C] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                      <h3 className="font-serif text-[18px] text-[#0D2438]">{item.title}</h3>
                      <div className="font-mono text-[12px] bg-white border border-[#DCE4EC] p-3 text-[#0D2438] break-all">
                        {item.artifactValue}
                      </div>
                      <div className="font-mono text-[11px] text-[#526577] break-all">
                        SHA-256: {item.sha256Digest}
                      </div>
                      {item.notes && <p className="text-[12px] text-[#4A5D6E]">{item.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'reports' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <form
              onSubmit={handleReportSubmit}
              className="lg:col-span-5 bg-white border border-[#DCE4EC] p-6 md:p-7 space-y-4"
            >
              <div className="flex items-center gap-2 text-[#0D2438]">
                <Flag className="w-4 h-4" />
                <h2 className="font-serif text-[22px] font-medium">Submit a Scam Report</h2>
              </div>
              <p className="text-[13px] text-[#526577]">
                Reports are triaged by Security Analysts and confirmed threats can be published to
                the public Scam Alerts feed.
              </p>

              <div>
                <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                  Fraud Category
                </label>
                <select
                  value={repCategory}
                  onChange={(e) => setRepCategory(e.target.value as ScamReportRecord['category'])}
                  className="w-full px-3.5 py-2.5 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                >
                  <option value="phishing_url">Phishing Website URL</option>
                  <option value="sms_smishing">SMS / Smishing Text</option>
                  <option value="impersonation">Brand or Executive Impersonation</option>
                  <option value="malware_file">Suspicious Attachment / Malware</option>
                  <option value="financial_fraud">Financial / Advance-Fee Fraud</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                  Suspicious URL, Phone, or Filename
                </label>
                <input
                  type="text"
                  required
                  value={repIndicator}
                  onChange={(e) => setRepIndicator(e.target.value)}
                  placeholder="https://fake-login-portal.xyz"
                  className="w-full px-3.5 py-2.5 text-[13px] font-mono bg-[#F5F8FA] border border-[#DCE4EC]"
                />
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                  Estimated Severity
                </label>
                <select
                  value={repSeverity}
                  onChange={(e) => setRepSeverity(e.target.value as ThreatSeverity)}
                  className="w-full px-3.5 py-2.5 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                  Incident Context
                </label>
                <textarea
                  rows={4}
                  required
                  value={repDescription}
                  onChange={(e) => setRepDescription(e.target.value)}
                  placeholder="Describe how this scam was delivered and what it requested..."
                  className="w-full px-3.5 py-2.5 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                />
              </div>

              {repError && (
                <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12px]">
                  {repError}
                </div>
              )}

              {repSuccess && (
                <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[12px] flex items-center gap-2">
                  <Check className="w-4 h-4" />
                  <span>Report submitted for analyst triage.</span>
                </div>
              )}

              <button
                type="submit"
                disabled={repSubmitting}
                className="w-full py-2.5 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] disabled:opacity-60 cursor-pointer"
              >
                {repSubmitting ? 'Submitting...' : 'Submit Scam Report'}
              </button>
            </form>

            <div className="lg:col-span-7 bg-white border border-[#DCE4EC] p-6 md:p-7 space-y-4">
              <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                My Submitted Reports
              </h2>
              {reports.length === 0 ? (
                <p className="text-[14px] text-[#526577] py-6">
                  You have not submitted any scam reports yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {reports.map((rep) => (
                    <div key={rep.id} className="p-4 border border-[#DCE4EC] bg-[#F5F8FA] space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#526577]">
                        <span className="uppercase font-medium text-[#0D2438]">
                          {rep.category.replace('_', ' ')} · {rep.severity}
                        </span>
                        <span className="font-mono uppercase">
                          Status: {rep.status}
                          {rep.publishedToFeed ? ' · Published' : ''}
                        </span>
                      </div>
                      <div className="font-mono text-[13px] text-[#0D2438] break-all">
                        {rep.indicatorValue}
                      </div>
                      <p className="text-[13px] text-[#4A5D6E]">{rep.description}</p>
                      {rep.adminNotes && (
                        <div className="text-[12px] text-[#0D2438] pt-1 border-t border-[#DCE4EC]">
                          Analyst Note: {rep.adminNotes}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'notifications' && (
          <div className="bg-white border border-[#DCE4EC] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#DCE4EC] pb-4">
              <div>
                <h2 className="font-serif text-[24px] font-medium text-[#0D2438]">
                  Notification Center
                </h2>
                <p className="text-[13px] text-[#526577]">
                  Case updates from Security Analysts and platform-wide threat alerts.
                </p>
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => void handleMarkAllRead()}
                  className="px-4 py-2 border border-[#DCE4EC] text-[12px] font-medium text-[#0D2438] hover:border-[#0D2438] cursor-pointer"
                >
                  Mark All Read
                </button>
              )}
            </div>

            {notifications.length === 0 ? (
              <p className="text-[14px] text-[#526577] py-6">No notifications yet.</p>
            ) : (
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
                        {ntf.category.replace('_', ' ')} · {new Date(ntf.createdAt).toLocaleString()}
                      </div>
                      <h3 className="text-[15px] font-semibold text-[#0D2438]">{ntf.title}</h3>
                      <p className="text-[13px] text-[#4A5D6E]">{ntf.message}</p>
                    </div>
                    {!ntf.isRead ? (
                      <button
                        type="button"
                        onClick={() => void handleMarkNotificationRead(ntf.id)}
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
            )}
          </div>
        )}
      </div>

      <ScanDetailModal scan={selectedScan} onClose={() => setSelectedScan(null)} />
    </div>
  );
}
