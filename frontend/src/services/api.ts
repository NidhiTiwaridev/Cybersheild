import type {
  AdminOverviewData,
  AdvisoryRecord,
  AnalystOverviewData,
  AuditLogRecord,
  AuthUser,
  ContactInquiryRecord,
  EvidenceItemRecord,
  IncidentRecord,
  IncidentStatus,
  LearningModuleRecord,
  NotificationRecord,
  PublicScamAlert,
  ReportStatus,
  ScamReportRecord,
  ScanRecord,
  ThreatIntelRecord,
  ThreatSeverity,
  UserRole,
  UserStatus
} from '../types/index.ts';

async function request<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {})
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(url, {
    ...options,
    headers
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || `Request failed with status ${res.status}`);
  }
  return data as T;
}

export const api = {
  getBootstrapStatus: () =>
    request<{ adminConfigured: boolean; usingEnvPasscode: boolean }>('/api/auth/bootstrap-status'),

  claimAdmin: (payload: { name: string; email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/claim-admin', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  register: (payload: { name: string; email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  login: (payload: { email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  getMe: (token: string) => request<{ user: AuthUser }>('/api/auth/me', {}, token),

  analyzeUrl: (url: string, token?: string | null) =>
    request<{ scan: ScanRecord }>(
      '/api/analyze/url',
      { method: 'POST', body: JSON.stringify({ url }) },
      token
    ),

  analyzeMessage: (text: string, sender: string, token?: string | null) =>
    request<{ scan: ScanRecord }>(
      '/api/analyze/message',
      { method: 'POST', body: JSON.stringify({ text, sender }) },
      token
    ),

  analyzeFile: (
    payload: { fileName: string; mimeType: string; base64Content: string },
    token?: string | null
  ) =>
    request<{ scan: ScanRecord }>(
      '/api/analyze/file',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  getMyScans: (token: string) => request<{ scans: ScanRecord[] }>('/api/scans/mine', {}, token),

  deleteScan: (id: string, token: string) =>
    request<{ deleted: boolean }>(`/api/scans/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  getAdvisories: () => request<{ advisories: AdvisoryRecord[] }>('/api/advisories'),

  getAdvisoryBySlug: (slug: string) =>
    request<{ advisory: AdvisoryRecord }>(`/api/advisories/${encodeURIComponent(slug)}`),

  getScamFeed: () => request<{ feed: PublicScamAlert[] }>('/api/scam-feed'),

  getLearningModules: () => request<{ modules: LearningModuleRecord[] }>('/api/learning'),

  getThreatIntelFeed: () => request<{ indicators: ThreatIntelRecord[] }>('/api/threat-intel'),

  submitReport: (
    payload: {
      category: ScamReportRecord['category'];
      indicatorValue: string;
      description: string;
      severity: ThreatSeverity;
    },
    token: string
  ) =>
    request<{ report: ScamReportRecord }>(
      '/api/reports',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  getMyReports: (token: string) =>
    request<{ reports: ScamReportRecord[] }>('/api/reports/mine', {}, token),

  submitContact: (payload: { name: string; email: string; topic: string; message: string }) =>
    request<{ inquiry: ContactInquiryRecord }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload)
    }),

  subscribeNewsletter: (email: string) =>
    request<{ subscriber: { id: string; email: string; createdAt: string }; alreadySubscribed: boolean }>(
      '/api/subscribe',
      {
        method: 'POST',
        body: JSON.stringify({ email })
      }
    ),

  // Evidence Vault (User scoped)
  getMyEvidence: (token: string) =>
    request<{ evidence: EvidenceItemRecord[] }>('/api/evidence', {}, token),

  createEvidence: (
    payload: {
      title: string;
      evidenceType: EvidenceItemRecord['evidenceType'];
      artifactValue: string;
      notes: string;
      linkedIncidentId?: string;
    },
    token: string
  ) =>
    request<{ evidence: EvidenceItemRecord }>(
      '/api/evidence',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  deleteEvidence: (id: string, token: string) =>
    request<{ deleted: boolean }>(`/api/evidence/${encodeURIComponent(id)}`, { method: 'DELETE' }, token),

  // Incidents (User scoped)
  getMyIncidents: (token: string) =>
    request<{ incidents: IncidentRecord[] }>('/api/incidents', {}, token),

  createIncident: (
    payload: {
      title: string;
      channel: IncidentRecord['channel'];
      indicatorRef: string;
      description: string;
      severity: ThreatSeverity;
    },
    token: string
  ) =>
    request<{ incident: IncidentRecord }>(
      '/api/incidents',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  addIncidentNote: (id: string, note: string, token: string) =>
    request<{ incident: IncidentRecord }>(
      `/api/incidents/${encodeURIComponent(id)}/notes`,
      { method: 'POST', body: JSON.stringify({ note }) },
      token
    ),

  // Notifications
  getMyNotifications: (token: string) =>
    request<{ notifications: NotificationRecord[] }>('/api/notifications', {}, token),

  markNotificationRead: (id: string, token: string) =>
    request<{ ok: boolean }>(`/api/notifications/${encodeURIComponent(id)}/read`, { method: 'PATCH' }, token),

  markAllNotificationsRead: (token: string) =>
    request<{ ok: boolean }>('/api/notifications/read-all', { method: 'PATCH' }, token),

  // Security Analyst Dashboard (/api/analyst/*)
  getAnalystOverview: (token: string) =>
    request<AnalystOverviewData>('/api/analyst/overview', {}, token),

  getAnalystIncidents: (token: string) =>
    request<{ incidents: IncidentRecord[] }>('/api/analyst/incidents', {}, token),

  updateAnalystIncident: (
    id: string,
    payload: { status?: IncidentStatus; note?: string; assignToSelf?: boolean },
    token: string
  ) =>
    request<{ incident: IncidentRecord }>(
      `/api/analyst/incidents/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  getAnalystReports: (token: string) =>
    request<{ reports: ScamReportRecord[] }>('/api/analyst/reports', {}, token),

  triageAnalystReport: (
    id: string,
    payload: {
      status?: ReportStatus;
      publishedToFeed?: boolean;
      adminNotes?: string;
      promoteToThreatIntel?: boolean;
    },
    token: string
  ) =>
    request<{ report: ScamReportRecord }>(
      `/api/analyst/reports/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  getAnalystEvidence: (token: string) =>
    request<{ evidence: EvidenceItemRecord[] }>('/api/analyst/evidence', {}, token),

  verifyAnalystEvidence: (id: string, verified: boolean, token: string) =>
    request<{ evidence: EvidenceItemRecord }>(
      `/api/analyst/evidence/${encodeURIComponent(id)}/verify`,
      { method: 'PATCH', body: JSON.stringify({ verified }) },
      token
    ),

  getAnalystThreatIntel: (token: string) =>
    request<{ indicators: ThreatIntelRecord[] }>('/api/analyst/threat-intel', {}, token),

  createAnalystThreatIntel: (
    payload: {
      iocType: ThreatIntelRecord['iocType'];
      indicator: string;
      threatFamily: string;
      severity: ThreatSeverity;
      confidence: number;
      guidance: string;
    },
    token: string
  ) =>
    request<{ indicator: ThreatIntelRecord }>(
      '/api/analyst/threat-intel',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  deleteAnalystThreatIntel: (id: string, token: string) =>
    request<{ deleted: boolean }>(
      `/api/analyst/threat-intel/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  getAnalystAnalysisReports: (
    params: { type?: string; minScore?: number; q?: string },
    token: string
  ) => {
    const qs = new URLSearchParams();
    if (params.type && params.type !== 'all') qs.set('type', params.type);
    if (params.minScore) qs.set('minScore', String(params.minScore));
    if (params.q) qs.set('q', params.q);
    return request<{ scans: ScanRecord[] }>(
      `/api/analyst/analysis-reports?${qs.toString()}`,
      {},
      token
    );
  },

  // Admin Dashboard (/api/admin/*)
  getAdminOverview: (token: string) =>
    request<AdminOverviewData>('/api/admin/overview', {}, token),

  getAdminScans: (params: { type?: string; minScore?: number; q?: string }, token: string) => {
    const qs = new URLSearchParams();
    if (params.type && params.type !== 'all') qs.set('type', params.type);
    if (params.minScore) qs.set('minScore', String(params.minScore));
    if (params.q) qs.set('q', params.q);
    return request<{ scans: ScanRecord[] }>(`/api/admin/scans?${qs.toString()}`, {}, token);
  },

  getAdminReports: (token: string) =>
    request<{ reports: ScamReportRecord[] }>('/api/admin/reports', {}, token),

  updateAdminReport: (
    id: string,
    payload: { status?: ReportStatus; publishedToFeed?: boolean; adminNotes?: string },
    token: string
  ) =>
    request<{ report: ScamReportRecord }>(
      `/api/admin/reports/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  getAdminUsers: (token: string) =>
    request<{ users: AuthUser[] }>('/api/admin/users', {}, token),

  createAdminUser: (
    payload: { name: string; email: string; password: string; role: UserRole },
    token: string
  ) =>
    request<{ user: AuthUser }>(
      '/api/admin/users',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  updateAdminUser: (
    id: string,
    payload: { role?: UserRole; status?: UserStatus },
    token: string
  ) =>
    request<{ user: AuthUser }>(
      `/api/admin/users/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(payload) },
      token
    ),

  createAdvisory: (
    payload: { title: string; category: string; summary: string; body: string; checklist: string[] },
    token: string
  ) =>
    request<{ advisory: AdvisoryRecord }>(
      '/api/admin/advisories',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  deleteAdvisory: (id: string, token: string) =>
    request<{ deleted: boolean }>(
      `/api/admin/advisories/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  createLearningModule: (
    payload: {
      title: string;
      track: string;
      duration: string;
      level: 'Foundation' | 'Intermediate' | 'Advanced';
      summary: string;
      keyTakeaways: string[];
      quizQuestion: string;
      quizOptions: string[];
      correctOptionIndex: number;
      explanation: string;
    },
    token: string
  ) =>
    request<{ module: LearningModuleRecord }>(
      '/api/admin/learning',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  deleteLearningModule: (id: string, token: string) =>
    request<{ deleted: boolean }>(
      `/api/admin/learning/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  getAdminAuditLogs: (token: string) =>
    request<{ logs: AuditLogRecord[] }>('/api/admin/audit-logs', {}, token),

  broadcastNotification: (
    payload: {
      title: string;
      message: string;
      category: NotificationRecord['category'];
    },
    token: string
  ) =>
    request<{ notification: NotificationRecord }>(
      '/api/admin/notifications/broadcast',
      { method: 'POST', body: JSON.stringify(payload) },
      token
    ),

  getAdminContacts: (token: string) =>
    request<{ contacts: ContactInquiryRecord[] }>('/api/admin/contacts', {}, token)
};
