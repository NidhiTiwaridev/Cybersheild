import {
  BarChart3,
  Bell,
  BookOpen,
  Check,
  Eye,
  Flag,
  Lock,
  LogOut,
  Mail,
  Plus,
  Search,
  Shield,
  ShieldAlert,
  Trash2,
  UserPlus,
  Users
} from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { ScanDetailModal } from '../components/ScanDetailModal.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useRouter } from '../context/RouterContext.tsx';
import { api } from '../services/api.ts';
import type {
  AdminOverviewData,
  AdvisoryRecord,
  AuditLogRecord,
  AuthUser,
  ContactInquiryRecord,
  IncidentRecord,
  LearningModuleRecord,
  NotificationRecord,
  ReportStatus,
  ScamReportRecord,
  ScanRecord,
  UserRole
} from '../types/index.ts';

type AdminTab =
  | 'overview'
  | 'users'
  | 'reports'
  | 'scans'
  | 'cms'
  | 'audit'
  | 'comms';

export function AdminDashboardPage() {
  const { user, token, logout } = useAuth();
  const { navigate } = useRouter();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [reports, setReports] = useState<ScamReportRecord[]>([]);
  const [incidents, setIncidents] = useState<IncidentRecord[]>([]);
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [users, setUsers] = useState<AuthUser[]>([]);
  const [advisories, setAdvisories] = useState<AdvisoryRecord[]>([]);
  const [learningModules, setLearningModules] = useState<LearningModuleRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [contacts, setContacts] = useState<ContactInquiryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [scanTypeFilter, setScanTypeFilter] = useState<string>('all');
  const [scanQuery, setScanQuery] = useState<string>('');
  const [selectedScan, setSelectedScan] = useState<ScanRecord | null>(null);

  // Provision Staff / User form
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('analyst');
  const [staffError, setStaffError] = useState<string | null>(null);
  const [staffSuccess, setStaffSuccess] = useState<string | null>(null);

  // Advisory CMS form
  const [advTitle, setAdvTitle] = useState('');
  const [advCategory, setAdvCategory] = useState('Phishing Defense');
  const [advSummary, setAdvSummary] = useState('');
  const [advBody, setAdvBody] = useState('');
  const [advChecklist, setAdvChecklist] = useState('');
  const [advSubmitting, setAdvSubmitting] = useState(false);

  // Learning CMS form
  const [lrnTitle, setLrnTitle] = useState('');
  const [lrnTrack, setLrnTrack] = useState('Social Engineering');
  const [lrnLevel, setLrnLevel] = useState<'Foundation' | 'Intermediate' | 'Advanced'>('Foundation');
  const [lrnSummary, setLrnSummary] = useState('');
  const [lrnTakeaways, setLrnTakeaways] = useState('');
  const [lrnQuestion, setLrnQuestion] = useState('');
  const [lrnOptions, setLrnOptions] = useState('');
  const [lrnCorrectIdx, setLrnCorrectIdx] = useState(0);
  const [lrnExplanation, setLrnExplanation] = useState('');
  const [lrnSubmitting, setLrnSubmitting] = useState(false);

  // Broadcast notification form
  const [bcastTitle, setBcastTitle] = useState('');
  const [bcastMsg, setBcastMsg] = useState('');
  const [bcastCat, setBcastCat] = useState<NotificationRecord['category']>('threat_alert');
  const [bcastSent, setBcastSent] = useState(false);

  const loadAll = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    setError(null);
    try {
      const [ov, rep, inc, scn, usr, adv, lrn, aud, cnt] = await Promise.all([
        api.getAdminOverview(token),
        api.getAdminReports(token),
        api.getAnalystIncidents(token),
        api.getAdminScans({ type: 'all' }, token),
        api.getAdminUsers(token),
        api.getAdvisories(),
        api.getLearningModules(),
        api.getAdminAuditLogs(token),
        api.getAdminContacts(token)
      ]);
      setOverview(ov);
      setReports(rep.reports);
      setIncidents(inc.incidents);
      setScans(scn.scans);
      setUsers(usr.users);
      setAdvisories(adv.advisories);
      setLearningModules(lrn.modules);
      setAuditLogs(aud.logs);
      setContacts(cnt.contacts);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load admin console.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    if (!user || !token) {
      navigate('/login');
      return;
    }
    if (user.role !== 'admin') {
      navigate(user.role === 'analyst' ? '/analyst' : '/dashboard');
      return;
    }
    void loadAll();
  }, [user, token, navigate, loadAll]);

  if (!user || !token || user.role !== 'admin') return null;

  const handleReportUpdate = async (
    id: string,
    status: ReportStatus,
    publishedToFeed: boolean
  ) => {
    const res = await api.updateAdminReport(id, { status, publishedToFeed }, token);
    setReports((prev) => prev.map((r) => (r.id === id ? res.report : r)));
    const [ov, aud] = await Promise.all([api.getAdminOverview(token), api.getAdminAuditLogs(token)]);
    setOverview(ov);
    setAuditLogs(aud.logs);
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setStaffError(null);
    setStaffSuccess(null);
    try {
      const res = await api.createAdminUser(
        { name: newName, email: newEmail, password: newPassword, role: newRole },
        token
      );
      setUsers((prev) => [...prev, res.user]);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setStaffSuccess(`Provisioned ${res.user.role} account for ${res.user.email}.`);
      const aud = await api.getAdminAuditLogs(token);
      setAuditLogs(aud.logs);
    } catch (err) {
      setStaffError(err instanceof Error ? err.message : 'Unable to provision account.');
    }
  };

  const handleUserChangeRole = async (target: AuthUser, nextRole: UserRole) => {
    const res = await api.updateAdminUser(target.id, { role: nextRole }, token);
    setUsers((prev) => prev.map((u) => (u.id === target.id ? res.user : u)));
    const aud = await api.getAdminAuditLogs(token);
    setAuditLogs(aud.logs);
  };

  const handleUserToggleStatus = async (target: AuthUser) => {
    const nextStatus = target.status === 'suspended' ? 'active' : 'suspended';
    const res = await api.updateAdminUser(target.id, { status: nextStatus }, token);
    setUsers((prev) => prev.map((u) => (u.id === target.id ? res.user : u)));
    const aud = await api.getAdminAuditLogs(token);
    setAuditLogs(aud.logs);
  };

  const handleCreateAdvisory = async (e: React.FormEvent) => {
    e.preventDefault();
    setAdvSubmitting(true);
    try {
      const checklist = advChecklist
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const res = await api.createAdvisory(
        {
          title: advTitle,
          category: advCategory,
          summary: advSummary,
          body: advBody,
          checklist
        },
        token
      );
      setAdvisories((prev) => [res.advisory, ...prev]);
      setAdvTitle('');
      setAdvSummary('');
      setAdvBody('');
      setAdvChecklist('');
    } finally {
      setAdvSubmitting(false);
    }
  };

  const handleDeleteAdvisory = async (id: string) => {
    await api.deleteAdvisory(id, token);
    setAdvisories((prev) => prev.filter((a) => a.id !== id));
  };

  const handleCreateLearning = async (e: React.FormEvent) => {
    e.preventDefault();
    setLrnSubmitting(true);
    try {
      const res = await api.createLearningModule(
        {
          title: lrnTitle,
          track: lrnTrack,
          duration: '10 min',
          level: lrnLevel,
          summary: lrnSummary,
          keyTakeaways: lrnTakeaways
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          quizQuestion: lrnQuestion,
          quizOptions: lrnOptions
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean),
          correctOptionIndex: lrnCorrectIdx,
          explanation: lrnExplanation
        },
        token
      );
      setLearningModules((prev) => [res.module, ...prev]);
      setLrnTitle('');
      setLrnSummary('');
      setLrnTakeaways('');
      setLrnQuestion('');
      setLrnOptions('');
      setLrnExplanation('');
    } finally {
      setLrnSubmitting(false);
    }
  };

  const handleDeleteLearning = async (id: string) => {
    await api.deleteLearningModule(id, token);
    setLearningModules((prev) => prev.filter((m) => m.id !== id));
  };

  const handleBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    setBcastSent(false);
    await api.broadcastNotification(
      { title: bcastTitle, message: bcastMsg, category: bcastCat },
      token
    );
    setBcastTitle('');
    setBcastMsg('');
    setBcastSent(true);
    const aud = await api.getAdminAuditLogs(token);
    setAuditLogs(aud.logs);
  };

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

  const navItems: Array<{ id: AdminTab; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Control Centre', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'users', label: `Users & Roles (${users.length})`, icon: <Users className="w-4 h-4" /> },
    {
      id: 'reports',
      label: `Reports & Incidents (${reports.filter((r) => r.status === 'pending').length + incidents.filter((i) => i.status === 'open').length})`,
      icon: <Flag className="w-4 h-4" />
    },
    { id: 'scans', label: 'Analysis Reports', icon: <Search className="w-4 h-4" /> },
    { id: 'cms', label: 'Awareness & Learning', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'audit', label: `Audit & Security (${auditLogs.length})`, icon: <Lock className="w-4 h-4" /> },
    { id: 'comms', label: `Alerts & Inquiries (${contacts.length})`, icon: <Mail className="w-4 h-4" /> }
  ];

  return (
    <div className="bg-[#EEF3F7] min-h-[calc(100vh-80px)]">
      <div className="max-w-[1360px] mx-auto px-6 py-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <aside className="lg:col-span-3 bg-[#0D2438] text-white p-6 space-y-6">
          <div className="space-y-1 border-b border-white/15 pb-5">
            <div className="flex items-center gap-2 text-slate-300 text-[11px] uppercase tracking-[0.16em]">
              <Shield className="w-3.5 h-3.5" />
              <span>Main Control Centre</span>
            </div>
            <h1 className="font-serif text-[24px] font-medium">Admin Console</h1>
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
            <button
              type="button"
              onClick={() => navigate('/analyst')}
              className="w-full flex items-center gap-2 py-2 px-3.5 text-[12px] text-left text-slate-200 hover:text-white cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>Open Security Analyst Console</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="w-full py-2 px-3.5 text-[12px] text-left text-slate-300 hover:text-white cursor-pointer"
            >
              Switch to User Workspace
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
                      <div className="text-[12px] text-[#526577]">Total Platform Scans</div>
                      <div className="font-mono text-[30px] font-semibold tabular-nums text-[#0D2438]">
                        {overview.metrics.totalScans}
                      </div>
                    </div>
                    <div className="bg-white border border-[#DCE4EC] p-5 space-y-1">
                      <div className="text-[12px] text-[#526577]">Open Incidents</div>
                      <div className="font-mono text-[30px] font-semibold tabular-nums text-[#B91C1C]">
                        {overview.metrics.openIncidents}
                      </div>
                    </div>
                    <div className="bg-white border border-[#DCE4EC] p-5 space-y-1">
                      <div className="text-[12px] text-[#526577]">Security Analysts</div>
                      <div className="font-mono text-[30px] font-semibold tabular-nums text-[#0D2438]">
                        {overview.metrics.analystCount}
                      </div>
                    </div>
                    <div className="bg-white border border-[#DCE4EC] p-5 space-y-1">
                      <div className="text-[12px] text-[#526577]">Threat IOCs · Evidence</div>
                      <div className="font-mono text-[30px] font-semibold tabular-nums text-[#0D2438]">
                        {overview.metrics.threatIntelCount} · {overview.metrics.evidenceCount}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-white border border-[#DCE4EC] p-6 space-y-4">
                      <h2 className="font-serif text-[20px] font-medium text-[#0D2438]">
                        Inspections by Channel
                      </h2>
                      <div className="space-y-3 text-[13px]">
                        {[
                          { label: 'URL & Domain Scans', value: overview.byType.url },
                          { label: 'Phishing Message Scans', value: overview.byType.message },
                          { label: 'Safe File Intake Triage', value: overview.byType.file }
                        ].map((row) => {
                          const total = Math.max(1, overview.metrics.totalScans);
                          const pct = Math.round((row.value / total) * 100);
                          return (
                            <div key={row.label} className="space-y-1">
                              <div className="flex justify-between">
                                <span className="text-[#4A5D6E]">{row.label}</span>
                                <span className="font-mono tabular-nums font-semibold text-[#0D2438]">
                                  {row.value} ({pct}%)
                                </span>
                              </div>
                              <div className="h-2 bg-[#EEF3F7]">
                                <div className="h-full bg-[#0D2438]" style={{ width: `${pct}%` }} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    <div className="bg-white border border-[#DCE4EC] p-6 space-y-4">
                      <h2 className="font-serif text-[20px] font-medium text-[#0D2438]">
                        Verdict Risk Distribution
                      </h2>
                      <div className="grid grid-cols-2 gap-3 text-[13px]">
                        <div className="p-3.5 bg-[#F0FDF4] border border-[#BBF7D0]">
                          <div className="text-[#15803D]">Safe</div>
                          <div className="font-mono text-[22px] font-semibold tabular-nums text-[#0D2438]">
                            {overview.verdictDistribution.safe}
                          </div>
                        </div>
                        <div className="p-3.5 bg-[#FFFBEB] border border-[#FDE68A]">
                          <div className="text-[#B45309]">Caution</div>
                          <div className="font-mono text-[22px] font-semibold tabular-nums text-[#0D2438]">
                            {overview.verdictDistribution.caution}
                          </div>
                        </div>
                        <div className="p-3.5 bg-[#FFF7ED] border border-[#FED7AA]">
                          <div className="text-[#C2410C]">High Risk</div>
                          <div className="font-mono text-[22px] font-semibold tabular-nums text-[#0D2438]">
                            {overview.verdictDistribution.highRisk}
                          </div>
                        </div>
                        <div className="p-3.5 bg-[#FEF2F2] border border-[#FECACA]">
                          <div className="text-[#B91C1C]">Critical Threat</div>
                          <div className="font-mono text-[22px] font-semibold tabular-nums text-[#0D2438]">
                            {overview.verdictDistribution.critical}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'users' && (
                <div className="space-y-6">
                  <form
                    onSubmit={handleCreateUser}
                    className="bg-white border border-[#DCE4EC] p-6 space-y-4"
                  >
                    <h2 className="font-serif text-[22px] font-medium text-[#0D2438] flex items-center gap-2">
                      <UserPlus className="w-4 h-4" />
                      <span>Provision Security Analyst or User Account</span>
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <input
                        type="text"
                        required
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        placeholder="Full Name"
                        className="px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <input
                        type="email"
                        required
                        value={newEmail}
                        onChange={(e) => setNewEmail(e.target.value)}
                        placeholder="analyst@cybershield.org"
                        className="px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="Password (min 8 chars)"
                        className="px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <select
                        value={newRole}
                        onChange={(e) => setNewRole(e.target.value as UserRole)}
                        className="px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      >
                        <option value="analyst">Security Analyst</option>
                        <option value="user">Registered User</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </div>
                    {staffError && (
                      <div className="p-3 bg-[#FEF2F2] border border-[#FECACA] text-[#B91C1C] text-[12px]">
                        {staffError}
                      </div>
                    )}
                    {staffSuccess && (
                      <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[12px]">
                        {staffSuccess}
                      </div>
                    )}
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] cursor-pointer"
                    >
                      Provision Account
                    </button>
                  </form>

                  <div className="bg-white border border-[#DCE4EC] p-6 space-y-4">
                    <h2 className="font-serif text-[24px] font-medium text-[#0D2438]">
                      Account & 3-Role Governance
                    </h2>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#DCE4EC] bg-[#F5F8FA] text-[11px] uppercase tracking-wider text-[#526577]">
                            <th className="py-3 px-4">Name</th>
                            <th className="py-3 px-4">Email</th>
                            <th className="py-3 px-4">Role</th>
                            <th className="py-3 px-4">Status</th>
                            <th className="py-3 px-4 text-right">Controls</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DCE4EC] text-[13px]">
                          {users.map((u) => {
                            const isSelf = u.id === user.id;
                            return (
                              <tr key={u.id}>
                                <td className="py-3 px-4 font-medium text-[#0D2438]">{u.name}</td>
                                <td className="py-3 px-4 text-[#4A5D6E]">{u.email}</td>
                                <td className="py-3 px-4">
                                  {isSelf ? (
                                    <span className="font-mono uppercase text-[12px]">{u.role}</span>
                                  ) : (
                                    <select
                                      value={u.role}
                                      onChange={(e) =>
                                        void handleUserChangeRole(u, e.target.value as UserRole)
                                      }
                                      className="px-2 py-1 text-[12px] font-mono uppercase bg-[#F5F8FA] border border-[#DCE4EC]"
                                    >
                                      <option value="user">USER</option>
                                      <option value="analyst">ANALYST</option>
                                      <option value="admin">ADMIN</option>
                                    </select>
                                  )}
                                </td>
                                <td className="py-3 px-4 font-mono uppercase text-[12px]">
                                  {u.status}
                                </td>
                                <td className="py-3 px-4 text-right whitespace-nowrap">
                                  {!isSelf ? (
                                    <button
                                      type="button"
                                      onClick={() => void handleUserToggleStatus(u)}
                                      className="px-2.5 py-1 border border-[#DCE4EC] text-[12px] text-[#4A5D6E] hover:text-[#B91C1C] cursor-pointer"
                                    >
                                      {u.status === 'suspended' ? 'Restore' : 'Suspend'}
                                    </button>
                                  ) : (
                                    <span className="text-[12px] text-[#526577]">Active Session</span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'reports' && (
                <div className="space-y-6">
                  <div className="bg-white border border-[#DCE4EC] p-6 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-serif text-[24px] font-medium text-[#0D2438]">
                        Community Scam Reports
                      </h2>
                      <button
                        type="button"
                        onClick={() => navigate('/analyst')}
                        className="text-[12px] font-medium text-[#0D2438] underline underline-offset-4 cursor-pointer"
                      >
                        Open Full Analyst Triage Queue
                      </button>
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
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => void handleReportUpdate(rep.id, 'verified', true)}
                              className="px-3.5 py-1.5 bg-[#0D2438] text-white text-[12px] font-medium cursor-pointer inline-flex items-center gap-1.5"
                            >
                              <Check className="w-3.5 h-3.5" />
                              <span>Verify & Publish</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleReportUpdate(rep.id, 'dismissed', false)}
                              className="px-3.5 py-1.5 bg-white border border-[#DCE4EC] text-[#526577] text-[12px] hover:text-[#B91C1C] cursor-pointer"
                            >
                              Dismiss
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white border border-[#DCE4EC] p-6 space-y-4">
                    <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                      Active Incident Escalation Oversight ({incidents.length})
                    </h2>
                    {incidents.length === 0 ? (
                      <p className="text-[13px] text-[#526577]">No active security incidents logged.</p>
                    ) : (
                      <div className="divide-y divide-[#DCE4EC]">
                        {incidents.map((inc) => (
                          <div key={inc.id} className="py-3 flex flex-wrap items-center justify-between gap-2 text-[13px]">
                            <div>
                              <span className="font-mono text-[11px] uppercase text-[#526577] mr-2">
                                {inc.id}
                              </span>
                              <span className="font-medium text-[#0D2438]">{inc.title}</span>
                              <span className="text-[#526577] ml-2">({inc.reporterEmail})</span>
                            </div>
                            <span className="font-mono text-[12px] uppercase text-[#0D2438]">
                              {inc.status} {inc.assignedAnalyst ? `· ${inc.assignedAnalyst}` : ''}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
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
                          <th className="py-3 px-4 text-right">Action</th>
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

              {tab === 'cms' && (
                <div className="space-y-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <form
                      onSubmit={handleCreateAdvisory}
                      className="lg:col-span-5 bg-white border border-[#DCE4EC] p-6 space-y-4"
                    >
                      <h2 className="font-serif text-[22px] font-medium text-[#0D2438] flex items-center gap-2">
                        <Plus className="w-4 h-4" />
                        <span>Publish Awareness Advisory</span>
                      </h2>
                      <input
                        type="text"
                        required
                        value={advTitle}
                        onChange={(e) => setAdvTitle(e.target.value)}
                        placeholder="Advisory Title"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <input
                        type="text"
                        required
                        value={advCategory}
                        onChange={(e) => setAdvCategory(e.target.value)}
                        placeholder="Category"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <textarea
                        rows={2}
                        required
                        value={advSummary}
                        onChange={(e) => setAdvSummary(e.target.value)}
                        placeholder="Executive Summary"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <textarea
                        rows={3}
                        required
                        value={advBody}
                        onChange={(e) => setAdvBody(e.target.value)}
                        placeholder="Guidance Body"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <textarea
                        rows={2}
                        value={advChecklist}
                        onChange={(e) => setAdvChecklist(e.target.value)}
                        placeholder="Checklist items (one per line)"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <button
                        type="submit"
                        disabled={advSubmitting}
                        className="w-full py-2.5 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] cursor-pointer"
                      >
                        {advSubmitting ? 'Publishing...' : 'Publish Advisory'}
                      </button>
                    </form>

                    <div className="lg:col-span-7 bg-white border border-[#DCE4EC] p-6 space-y-4">
                      <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                        Awareness Centre Briefings ({advisories.length})
                      </h2>
                      <div className="divide-y divide-[#DCE4EC]">
                        {advisories.map((adv) => (
                          <div key={adv.id} className="py-3 flex items-start justify-between gap-4">
                            <div className="space-y-1">
                              <div className="text-[12px] text-[#526577]">
                                {adv.category} · {adv.dateLabel}
                              </div>
                              <button
                                type="button"
                                onClick={() => navigate(`/awareness/${adv.slug}`)}
                                className="font-serif text-[18px] text-[#0D2438] hover:underline text-left cursor-pointer"
                              >
                                {adv.title}
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleDeleteAdvisory(adv.id)}
                              aria-label="Delete advisory"
                              className="p-2 border border-[#DCE4EC] text-[#526577] hover:text-[#B91C1C] cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                    <form
                      onSubmit={handleCreateLearning}
                      className="lg:col-span-5 bg-white border border-[#DCE4EC] p-6 space-y-3"
                    >
                      <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                        Add Learning Centre Module
                      </h2>
                      <input
                        type="text"
                        required
                        value={lrnTitle}
                        onChange={(e) => setLrnTitle(e.target.value)}
                        placeholder="Module Title"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          value={lrnTrack}
                          onChange={(e) => setLrnTrack(e.target.value)}
                          placeholder="Track"
                          className="px-3 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                        />
                        <select
                          value={lrnLevel}
                          onChange={(e) =>
                            setLrnLevel(
                              e.target.value as 'Foundation' | 'Intermediate' | 'Advanced'
                            )
                          }
                          className="px-3 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                        >
                          <option value="Foundation">Foundation</option>
                          <option value="Intermediate">Intermediate</option>
                          <option value="Advanced">Advanced</option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        required
                        value={lrnSummary}
                        onChange={(e) => setLrnSummary(e.target.value)}
                        placeholder="Module Summary"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <textarea
                        rows={2}
                        required
                        value={lrnTakeaways}
                        onChange={(e) => setLrnTakeaways(e.target.value)}
                        placeholder="Key takeaways (one per line)"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <input
                        type="text"
                        required
                        value={lrnQuestion}
                        onChange={(e) => setLrnQuestion(e.target.value)}
                        placeholder="Drill quiz question"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <textarea
                        rows={2}
                        required
                        value={lrnOptions}
                        onChange={(e) => setLrnOptions(e.target.value)}
                        placeholder="Quiz options (one per line)"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <div className="grid grid-cols-3 gap-2 items-center">
                        <label className="text-[12px] text-[#526577]">Correct Option Index (0-based)</label>
                        <input
                          type="number"
                          min={0}
                          value={lrnCorrectIdx}
                          onChange={(e) => setLrnCorrectIdx(Number(e.target.value))}
                          className="px-3 py-2 text-[13px] font-mono bg-[#F5F8FA] border border-[#DCE4EC]"
                        />
                      </div>
                      <input
                        type="text"
                        value={lrnExplanation}
                        onChange={(e) => setLrnExplanation(e.target.value)}
                        placeholder="Quiz explanation"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                      <button
                        type="submit"
                        disabled={lrnSubmitting}
                        className="w-full py-2.5 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] cursor-pointer"
                      >
                        {lrnSubmitting ? 'Adding...' : 'Publish Learning Module'}
                      </button>
                    </form>

                    <div className="lg:col-span-7 bg-white border border-[#DCE4EC] p-6 space-y-4">
                      <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                        Learning Centre Modules ({learningModules.length})
                      </h2>
                      <div className="divide-y divide-[#DCE4EC]">
                        {learningModules.map((mod) => (
                          <div key={mod.id} className="py-3 flex items-start justify-between gap-4">
                            <div className="space-y-1">
                              <div className="text-[12px] text-[#526577]">
                                {mod.track} · {mod.level} · {mod.duration}
                              </div>
                              <div className="font-serif text-[18px] text-[#0D2438]">
                                {mod.title}
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => void handleDeleteLearning(mod.id)}
                              aria-label="Delete learning module"
                              className="p-2 border border-[#DCE4EC] text-[#526577] hover:text-[#B91C1C] cursor-pointer shrink-0"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {tab === 'audit' && (
                <div className="bg-white border border-[#DCE4EC] p-6 space-y-4">
                  <div>
                    <h2 className="font-serif text-[24px] font-medium text-[#0D2438]">
                      Immutable Audit & Security Trail
                    </h2>
                    <p className="text-[13px] text-[#526577]">
                      Chronological log of authentication attempts, role mutations, analyst triage
                      decisions, and system broadcasts.
                    </p>
                  </div>
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#DCE4EC] bg-[#F5F8FA] text-[11px] uppercase tracking-wider text-[#526577]">
                          <th className="py-3 px-4">Timestamp</th>
                          <th className="py-3 px-4">Actor</th>
                          <th className="py-3 px-4">Action</th>
                          <th className="py-3 px-4">Outcome</th>
                          <th className="py-3 px-4">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#DCE4EC] text-[12px]">
                        {auditLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-[#F5F8FA]">
                            <td className="py-3 px-4 font-mono tabular-nums text-[#526577] whitespace-nowrap">
                              {new Date(log.createdAt).toLocaleString()}
                            </td>
                            <td className="py-3 px-4 text-[#0D2438]">
                              {log.actorEmail}{' '}
                              <span className="font-mono text-[#526577]">({log.actorRole})</span>
                            </td>
                            <td className="py-3 px-4 font-mono font-semibold text-[#0D2438]">
                              {log.action}
                            </td>
                            <td
                              className={`py-3 px-4 font-mono uppercase ${
                                log.outcome === 'denied' ? 'text-[#B91C1C]' : 'text-[#15803D]'
                              }`}
                            >
                              {log.outcome}
                            </td>
                            <td className="py-3 px-4 text-[#4A5D6E]">{log.details}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {tab === 'comms' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <form
                    onSubmit={handleBroadcast}
                    className="lg:col-span-5 bg-white border border-[#DCE4EC] p-6 space-y-4"
                  >
                    <h2 className="font-serif text-[22px] font-medium text-[#0D2438] flex items-center gap-2">
                      <Bell className="w-4 h-4" />
                      <span>Broadcast System Notification</span>
                    </h2>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                        Category
                      </label>
                      <select
                        value={bcastCat}
                        onChange={(e) =>
                          setBcastCat(e.target.value as NotificationRecord['category'])
                        }
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      >
                        <option value="threat_alert">Active Threat Alert</option>
                        <option value="system">System Maintenance / Notice</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                        Title
                      </label>
                      <input
                        type="text"
                        required
                        value={bcastTitle}
                        onChange={(e) => setBcastTitle(e.target.value)}
                        placeholder="Urgent Phishing Wave Notice"
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#0D2438] mb-1">
                        Message
                      </label>
                      <textarea
                        rows={4}
                        required
                        value={bcastMsg}
                        onChange={(e) => setBcastMsg(e.target.value)}
                        placeholder="Guidance sent to all user and analyst notification panels..."
                        className="w-full px-3.5 py-2 text-[13px] bg-[#F5F8FA] border border-[#DCE4EC]"
                      />
                    </div>
                    {bcastSent && (
                      <div className="p-3 bg-[#F0FDF4] border border-[#BBF7D0] text-[#15803D] text-[12px]">
                        Broadcast published to all registered accounts.
                      </div>
                    )}
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#0D2438] text-white text-[13px] font-medium hover:bg-[#16334D] cursor-pointer"
                    >
                      Send Broadcast Alert
                    </button>
                  </form>

                  <div className="lg:col-span-7 bg-white border border-[#DCE4EC] p-6 space-y-4">
                    <h2 className="font-serif text-[22px] font-medium text-[#0D2438]">
                      Security Desk Contact Inquiries ({contacts.length})
                    </h2>
                    {contacts.length === 0 ? (
                      <p className="text-[14px] text-[#526577]">No contact inquiries submitted yet.</p>
                    ) : (
                      <div className="space-y-3">
                        {contacts.map((c) => (
                          <div key={c.id} className="p-4 border border-[#DCE4EC] bg-[#F5F8FA] space-y-1.5">
                            <div className="flex flex-wrap items-center justify-between text-[12px] text-[#526577]">
                              <span className="font-semibold text-[#0D2438]">
                                {c.name} · {c.email}
                              </span>
                              <span className="tabular-nums">
                                {new Date(c.createdAt).toLocaleString()}
                              </span>
                            </div>
                            <div className="text-[12px] font-medium text-[#0D2438]">{c.topic}</div>
                            <p className="text-[13px] text-[#4A5D6E]">{c.message}</p>
                          </div>
                        ))}
                      </div>
                    )}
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
