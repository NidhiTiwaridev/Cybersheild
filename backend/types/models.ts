export type UserRole = 'user' | 'analyst' | 'admin';
export type UserStatus = 'active' | 'suspended';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  status: UserStatus;
  createdAt: string;
  lastLoginAt?: string;
}

export type ThreatSeverity = 'low' | 'medium' | 'high' | 'critical';
export type VerdictLabel = 'Safe' | 'Caution' | 'High Risk' | 'Critical Threat';
export type ScanType = 'url' | 'message' | 'file';

export interface ExplainableIndicator {
  id: string;
  category: string;
  label: string;
  severity: ThreatSeverity;
  weight: number;
  explanation: string;
}

export interface ScanRecord {
  id: string;
  userId: string | null;
  userEmail: string | null;
  type: ScanType;
  targetPreview: string;
  riskScore: number;
  verdict: VerdictLabel;
  summary: string;
  indicators: ExplainableIndicator[];
  metadata: Record<string, unknown>;
  createdAt: string;
}

export type ReportStatus = 'pending' | 'verified' | 'dismissed';

export interface ScamReportRecord {
  id: string;
  userId: string;
  reporterEmail: string;
  reporterName: string;
  category: 'phishing_url' | 'sms_smishing' | 'impersonation' | 'malware_file' | 'financial_fraud';
  indicatorValue: string;
  description: string;
  severity: ThreatSeverity;
  status: ReportStatus;
  adminNotes?: string;
  reviewedBy?: string;
  publishedToFeed: boolean;
  createdAt: string;
  updatedAt: string;
}

export type IncidentStatus = 'open' | 'investigating' | 'contained' | 'resolved';

export interface IncidentTimelineEntry {
  id: string;
  actorName: string;
  actorRole: UserRole | 'system';
  note: string;
  createdAt: string;
}

export interface IncidentRecord {
  id: string;
  userId: string;
  reporterName: string;
  reporterEmail: string;
  title: string;
  channel: 'web_url' | 'email' | 'sms' | 'attachment' | 'phone_call';
  indicatorRef: string;
  description: string;
  severity: ThreatSeverity;
  status: IncidentStatus;
  assignedAnalyst?: string;
  timeline: IncidentTimelineEntry[];
  createdAt: string;
  updatedAt: string;
}

export interface EvidenceItemRecord {
  id: string;
  userId: string;
  ownerEmail: string;
  title: string;
  evidenceType: 'url_snapshot' | 'message_transcript' | 'file_hash' | 'header_log';
  artifactValue: string;
  sha256Digest: string;
  notes: string;
  linkedIncidentId?: string;
  verifiedByAnalyst?: boolean;
  createdAt: string;
}

export interface ThreatIntelRecord {
  id: string;
  iocType: 'domain' | 'url' | 'sha256' | 'sender' | 'pattern';
  indicator: string;
  threatFamily: string;
  severity: ThreatSeverity;
  confidence: number;
  guidance: string;
  addedBy: string;
  createdAt: string;
}

export interface NotificationRecord {
  id: string;
  userId: string | 'all';
  title: string;
  message: string;
  category: 'incident' | 'report' | 'threat_alert' | 'system';
  readBy: string[];
  createdAt: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorEmail: string;
  actorRole: string;
  action: string;
  targetType: string;
  targetId: string;
  outcome: 'success' | 'denied';
  details: string;
  createdAt: string;
}

export interface LearningModuleRecord {
  id: string;
  slug: string;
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
  createdAt: string;
}

export interface AdvisoryRecord {
  id: string;
  slug: string;
  title: string;
  category: string;
  dateLabel: string;
  readTime: string;
  summary: string;
  sections: Array<{
    heading: string;
    body: string;
    checklist?: string[];
  }>;
  authorName: string;
  authorRole: string;
  featured: boolean;
  createdAt: string;
}

export interface ContactInquiryRecord {
  id: string;
  name: string;
  email: string;
  topic: string;
  message: string;
  createdAt: string;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  createdAt: string;
}

export interface DatabaseSchema {
  users: UserRecord[];
  scans: ScanRecord[];
  reports: ScamReportRecord[];
  incidents: IncidentRecord[];
  evidence: EvidenceItemRecord[];
  threatIntel: ThreatIntelRecord[];
  notifications: NotificationRecord[];
  auditLogs: AuditLogRecord[];
  learningModules: LearningModuleRecord[];
  advisories: AdvisoryRecord[];
  contacts: ContactInquiryRecord[];
  subscribers: SubscriberRecord[];
}
