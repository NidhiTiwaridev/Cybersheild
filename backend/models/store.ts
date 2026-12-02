import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import type {
  AdvisoryRecord,
  AuditLogRecord,
  ContactInquiryRecord,
  DatabaseSchema,
  EvidenceItemRecord,
  IncidentRecord,
  LearningModuleRecord,
  NotificationRecord,
  ScamReportRecord,
  ScanRecord,
  SubscriberRecord,
  ThreatIntelRecord,
  UserRecord
} from '../types/models.ts';

const DATA_DIR = path.resolve(process.cwd(), 'backend', 'data');
const DB_FILE = path.join(DATA_DIR, 'cybershield-db.json');

const SEED_ADVISORIES: AdvisoryRecord[] = [
  {
    id: 'adv-01',
    slug: 'banking-otp-social-engineering-defense',
    title: 'Recognizing Urgent Banking & OTP Impersonation Scams',
    category: 'Phishing Defense',
    dateLabel: 'December 2026',
    readTime: '5 min read',
    summary:
      'How fraud rings mimic bank security desks using spoofed caller IDs, urgent KYC deadlines, and lookalike login portals—and the three checks that neutralize them.',
    authorName: 'Claire Bennett',
    authorRole: 'Lead Threat Analyst',
    featured: true,
    createdAt: '2026-11-28T09:00:00.000Z',
    sections: [
      {
        heading: 'Establish a Verification Pause',
        body: 'Social engineering relies on manufactured panic. Phrases demanding verification within 2 hours, threatening immediate account suspension, or requesting one-time passcodes over phone or messaging apps never originate from legitimate banking security teams.',
        checklist: [
          'Never open login links received inside SMS, WhatsApp, or unsolicited emails.',
          'Navigate directly by typing your bank domain manually or using your official mobile application.',
          'Inspect domain spelling carefully for subtle character swaps such as rn instead of m or extra hyphens.'
        ]
      },
      {
        heading: 'Inspect Domain Structure Before Signing In',
        body: 'Attack campaigns frequently register lookalike domains on low-cost TLDs or place a trusted brand name inside a subdomain such as chase-verify.account-update.xyz. The actual owning domain always sits immediately before the first single slash.',
        checklist: [
          'Paste unfamiliar links into the CyberShield URL Analyzer prior to clicking.',
          'Verify whether the domain uses Punycode (xn--) or unexpected country-code extensions.',
          'Enable hardware passkeys or app-based authenticators instead of SMS codes wherever available.'
        ]
      }
    ]
  },
  {
    id: 'adv-02',
    slug: 'invoice-attachment-macro-triage',
    title: 'Safe Handling for Unexpected Invoice & Courier Attachments',
    category: 'Malware Intake',
    dateLabel: 'November 2026',
    readTime: '4 min read',
    summary:
      'Double-extension payloads, HTML smuggling wrappers, and macro-laced PDFs remain the primary delivery mechanism for credential stealers targeting small teams.',
    authorName: 'David Morales',
    authorRole: 'Malware Intake Specialist',
    featured: true,
    createdAt: '2026-11-18T11:30:00.000Z',
    sections: [
      {
        heading: 'Verify File Signatures Beyond the Icon',
        body: 'Operating systems often hide known file extensions by default. A file appearing as Quarter4_Invoice.pdf may actually be Quarter4_Invoice.pdf.exe or an HTML redirect wrapper designed to harvest corporate credentials offline.',
        checklist: [
          'Run unverified attachments through CyberShield Safe File Intake before opening locally.',
          'Enable "File name extensions" visibility inside Windows Explorer and macOS Finder.',
          'Treat password-protected ZIP archives from unknown senders as high-risk evasion attempts.'
        ]
      },
      {
        heading: 'Disable Automatic Document Scripting',
        body: 'Both PDF viewers and Office suites support embedded scripting and external launch actions. Keeping macros disabled by default blocks the vast majority of automated payload droppers.',
        checklist: [
          'Never click "Enable Content" on downloaded spreadsheets or documents.',
          'Confirm unexpected payment or courier invoices via a known phone number from past correspondence.'
        ]
      }
    ]
  },
  {
    id: 'adv-03',
    slug: 'executive-gift-card-wire-fraud',
    title: 'Preventing Executive Impersonation & Payment Redirection',
    category: 'Identity Protection',
    dateLabel: 'November 2026',
    readTime: '6 min read',
    summary:
      'Attackers study public LinkedIn updates to spoof executives and vendors right before quarter-end closes. Learn how dual-channel verification prevents wire losses.',
    authorName: 'Sophia Lin',
    authorRole: 'Fraud Awareness Director',
    featured: true,
    createdAt: '2026-11-09T14:15:00.000Z',
    sections: [
      {
        heading: 'Audit Reply-To Headers and Display Names',
        body: 'Display names can be set to any executive name while the underlying sender address uses a newly registered lookalike domain or free webmail provider. Always expand the full sender address before responding.',
        checklist: [
          'Inspect both the From address and Reply-To header for external domain mismatches.',
          'Require voice callback confirmation on a pre-recorded number for any bank routing change.'
        ]
      }
    ]
  }
];

const SEED_REPORTS: ScamReportRecord[] = [
  {
    id: 'rep-seed-01',
    userId: 'system-intel',
    reporterEmail: 'intel@cybershield.org',
    reporterName: 'CyberShield Threat Desk',
    category: 'phishing_url',
    indicatorValue: 'https://secure-verify-chase.account-update.xyz/login',
    description: 'Credential-harvesting portal mimicking retail banking login with urgent KYC suspension warning.',
    severity: 'critical',
    status: 'verified',
    adminNotes: 'Confirmed brand impersonation on newly observed .xyz domain.',
    reviewedBy: 'Claire Bennett',
    publishedToFeed: true,
    createdAt: '2026-11-29T16:20:00.000Z',
    updatedAt: '2026-11-29T17:00:00.000Z'
  },
  {
    id: 'rep-seed-02',
    userId: 'system-intel',
    reporterEmail: 'intel@cybershield.org',
    reporterName: 'CyberShield Threat Desk',
    category: 'sms_smishing',
    indicatorValue: 'USPS: Package held at hub due to incomplete address. Confirm $0.35 fee at bit.ly/parcel-hold-92',
    description: 'High-volume smishing campaign harvesting debit card numbers and billing addresses.',
    severity: 'high',
    status: 'verified',
    adminNotes: 'Active carrier smishing wave verified across multiple regions.',
    reviewedBy: 'James Robinson',
    publishedToFeed: true,
    createdAt: '2026-11-27T12:10:00.000Z',
    updatedAt: '2026-11-27T13:45:00.000Z'
  },
  {
    id: 'rep-seed-03',
    userId: 'system-intel',
    reporterEmail: 'intel@cybershield.org',
    reporterName: 'CyberShield Threat Desk',
    category: 'malware_file',
    indicatorValue: 'Remittance_Advice_2026.pdf.exe',
    description: 'Double-extension Windows executable disguised as an accounts payable PDF statement.',
    severity: 'critical',
    status: 'verified',
    adminNotes: 'PE executable magic header detected behind .pdf decoy filename.',
    reviewedBy: 'David Morales',
    publishedToFeed: true,
    createdAt: '2026-11-22T08:40:00.000Z',
    updatedAt: '2026-11-22T09:15:00.000Z'
  }
];

const SEED_THREAT_INTEL: ThreatIntelRecord[] = [
  {
    id: 'ioc-01',
    iocType: 'domain',
    indicator: 'account-update.xyz',
    threatFamily: 'Retail Banking Credential Harvester',
    severity: 'critical',
    confidence: 98,
    guidance: 'Block outbound resolution at DNS firewall and warn users against KYC-themed SMS lures.',
    addedBy: 'Claire Bennett',
    createdAt: '2026-11-29T17:05:00.000Z'
  },
  {
    id: 'ioc-02',
    iocType: 'pattern',
    indicator: '*.pdf.exe / *.docx.scr',
    threatFamily: 'Double-Extension Invoice Loader',
    severity: 'high',
    confidence: 95,
    guidance: 'Quarantine inbound attachments matching double extensions with PE/script headers.',
    addedBy: 'David Morales',
    createdAt: '2026-11-25T10:15:00.000Z'
  },
  {
    id: 'ioc-03',
    iocType: 'sender',
    indicator: 'security-notice@gmail.com',
    threatFamily: 'Webmail Brand Spoofing',
    severity: 'high',
    confidence: 92,
    guidance: 'Flag emails claiming banking or payment authority from consumer webmail providers.',
    addedBy: 'Sophia Lin',
    createdAt: '2026-11-20T14:40:00.000Z'
  }
];

const SEED_LEARNING_MODULES: LearningModuleRecord[] = [
  {
    id: 'lrn-01',
    slug: 'spotting-lookalike-domains',
    title: 'Anatomy of a Lookalike Phishing URL',
    track: 'Link Verification',
    duration: '8 min',
    level: 'Foundation',
    summary:
      'Learn how to read a URL from right to left to find the true owning domain before clicking.',
    keyTakeaways: [
      'The true registered domain always sits immediately to the left of the first single slash.',
      'Subdomains like "paypal.com.verify-account.xyz" belong to verify-account.xyz, not PayPal.',
      'Check for Punycode (xn--) or character substitutions such as 1 for l or rn for m.'
    ],
    quizQuestion: 'Which part of "https://chase.login-security.account-verify.top/kyc" actually controls the server?',
    quizOptions: [
      'chase',
      'login-security',
      'account-verify.top',
      '/kyc'
    ],
    correctOptionIndex: 2,
    explanation: 'Everything before "account-verify.top" is a subdomain created by the attacker who owns account-verify.top.',
    createdAt: '2026-11-15T09:00:00.000Z'
  },
  {
    id: 'lrn-02',
    slug: 'defeating-otp-urgency',
    title: 'Neutralizing Urgent OTP & Bank Desk Calls',
    track: 'Social Engineering',
    duration: '10 min',
    level: 'Foundation',
    summary:
      'Understand why scammers manufacture 30-minute deadlines and how out-of-band callbacks protect your accounts.',
    keyTakeaways: [
      'Legitimate fraud desks never ask you to read back an SMS one-time passcode.',
      'Caller ID numbers can be spoofed to display your bank’s official support line.',
      'Hang up and call the number printed on the back of your physical bank card.'
    ],
    quizQuestion: 'A caller claiming to be your bank’s fraud team asks for your 6-digit SMS code to "cancel a transfer." What should you do?',
    quizOptions: [
      'Share the code quickly before the transfer clears',
      'Hang up immediately and call the number on the back of your card',
      'Reply STOP to the SMS message only',
      'Click the verification link they text during the call'
    ],
    correctOptionIndex: 1,
    explanation: 'That 6-digit code is actually authorizing the attacker’s transfer or login. Ending the call and dialing a trusted number breaks the attack.',
    createdAt: '2026-11-12T11:00:00.000Z'
  },
  {
    id: 'lrn-03',
    slug: 'safe-attachment-triage',
    title: 'Inspecting Unexpected Invoices & Archive Files',
    track: 'Attachment Safety',
    duration: '12 min',
    level: 'Intermediate',
    summary:
      'Recognize double-extension executables, HTML smuggling attachments, and malicious macro prompts.',
    keyTakeaways: [
      'Always enable visible file extensions in Windows Explorer and macOS Finder.',
      'Files ending in .html, .iso, .lnk, .vbs, or .pdf.exe can run scripts or harvest credentials.',
      'Use CyberShield Safe File Intake to verify magic bytes and SHA-256 hashes before opening.'
    ],
    quizQuestion: 'Why is an attachment named "Supplier_Invoice.pdf.exe" dangerous even if it shows a PDF icon?',
    quizOptions: [
      'PDF files cannot contain invoices',
      'Windows treats the final extension (.exe) as an executable program',
      'It is simply a compressed PDF archive',
      'Double extensions only affect mobile phones'
    ],
    correctOptionIndex: 1,
    explanation: 'The operating system executes based on the final extension (.exe), while attackers embed a PDF icon to fool quick visual checks.',
    createdAt: '2026-11-05T15:00:00.000Z'
  }
];

const SEED_NOTIFICATIONS: NotificationRecord[] = [
  {
    id: 'ntf-seed-01',
    userId: 'all',
    title: 'Active Smishing Campaign Advisory',
    message: 'Analysts verified a surge in fake parcel redelivery SMS links targeting .xyz and shortened URLs. Inspect unknown links before tapping.',
    category: 'threat_alert',
    readBy: [],
    createdAt: '2026-11-29T17:10:00.000Z'
  }
];

function ensureInitialized(): DatabaseSchema {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_FILE)) {
    const initial: DatabaseSchema = {
      users: [],
      scans: [],
      reports: SEED_REPORTS,
      incidents: [],
      evidence: [],
      threatIntel: SEED_THREAT_INTEL,
      notifications: SEED_NOTIFICATIONS,
      auditLogs: [],
      learningModules: SEED_LEARNING_MODULES,
      advisories: SEED_ADVISORIES,
      contacts: [],
      subscribers: []
    };
    writeDb(initial);
    return initial;
  }
  try {
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<DatabaseSchema>;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      scans: Array.isArray(parsed.scans) ? parsed.scans : [],
      reports: Array.isArray(parsed.reports) ? parsed.reports : SEED_REPORTS,
      incidents: Array.isArray(parsed.incidents) ? parsed.incidents : [],
      evidence: Array.isArray(parsed.evidence) ? parsed.evidence : [],
      threatIntel: Array.isArray(parsed.threatIntel) && parsed.threatIntel.length > 0 ? parsed.threatIntel : SEED_THREAT_INTEL,
      notifications: Array.isArray(parsed.notifications) && parsed.notifications.length > 0 ? parsed.notifications : SEED_NOTIFICATIONS,
      auditLogs: Array.isArray(parsed.auditLogs) ? parsed.auditLogs : [],
      learningModules: Array.isArray(parsed.learningModules) && parsed.learningModules.length > 0 ? parsed.learningModules : SEED_LEARNING_MODULES,
      advisories: Array.isArray(parsed.advisories) ? parsed.advisories : SEED_ADVISORIES,
      contacts: Array.isArray(parsed.contacts) ? parsed.contacts : [],
      subscribers: Array.isArray(parsed.subscribers) ? parsed.subscribers : []
    };
  } catch {
    const fallback: DatabaseSchema = {
      users: [],
      scans: [],
      reports: SEED_REPORTS,
      incidents: [],
      evidence: [],
      threatIntel: SEED_THREAT_INTEL,
      notifications: SEED_NOTIFICATIONS,
      auditLogs: [],
      learningModules: SEED_LEARNING_MODULES,
      advisories: SEED_ADVISORIES,
      contacts: [],
      subscribers: []
    };
    writeDb(fallback);
    return fallback;
  }
}

export function readDb(): DatabaseSchema {
  return ensureInitialized();
}

export function writeDb(data: DatabaseSchema): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = path.join(DATA_DIR, `.cybershield-db.${crypto.randomUUID()}.tmp`);
  fs.writeFileSync(tmpFile, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
}

export function updateDb<T>(mutator: (db: DatabaseSchema) => T): T {
  const db = readDb();
  const result = mutator(db);
  writeDb(db);
  return result;
}

export const UserModel = {
  findAll: (): UserRecord[] => readDb().users,
  findById: (id: string): UserRecord | undefined => readDb().users.find((u) => u.id === id),
  findByEmail: (email: string): UserRecord | undefined =>
    readDb().users.find((u) => u.email === email.toLowerCase()),
  hasAdmin: (): boolean => readDb().users.some((u) => u.role === 'admin'),
  create: (user: UserRecord): UserRecord =>
    updateDb((db) => {
      db.users.push(user);
      return user;
    }),
  updateById: (id: string, patch: Partial<UserRecord>): UserRecord | null =>
    updateDb((db) => {
      const target = db.users.find((u) => u.id === id);
      if (!target) return null;
      Object.assign(target, patch);
      return target;
    })
};

export const ScanModel = {
  findAll: (): ScanRecord[] => readDb().scans,
  findByUserId: (userId: string): ScanRecord[] =>
    readDb().scans.filter((s) => s.userId === userId),
  create: (record: ScanRecord): ScanRecord =>
    updateDb((db) => {
      db.scans.unshift(record);
      if (db.scans.length > 500) db.scans.length = 500;
      return record;
    }),
  deleteWithAuth: (id: string, actorId: string, isAdmin: boolean): 'deleted' | 'not_found' | 'forbidden' =>
    updateDb((db) => {
      const idx = db.scans.findIndex((s) => s.id === id);
      if (idx === -1) return 'not_found';
      if (db.scans[idx].userId !== actorId && !isAdmin) return 'forbidden';
      db.scans.splice(idx, 1);
      return 'deleted';
    })
};

export const ReportModel = {
  findAll: (): ScamReportRecord[] => readDb().reports,
  findByUserId: (userId: string): ScamReportRecord[] =>
    readDb().reports.filter((r) => r.userId === userId),
  findPublishedFeed: (): ScamReportRecord[] =>
    readDb().reports.filter((r) => r.publishedToFeed && r.status === 'verified'),
  create: (report: ScamReportRecord): ScamReportRecord =>
    updateDb((db) => {
      db.reports.unshift(report);
      return report;
    }),
  updateById: (id: string, patch: Partial<ScamReportRecord>): ScamReportRecord | null =>
    updateDb((db) => {
      const target = db.reports.find((r) => r.id === id);
      if (!target) return null;
      Object.assign(target, patch);
      if (target.status !== 'verified') {
        target.publishedToFeed = false;
      }
      target.updatedAt = new Date().toISOString();
      return target;
    })
};

export const IncidentModel = {
  findAll: (): IncidentRecord[] => readDb().incidents,
  findByUserId: (userId: string): IncidentRecord[] =>
    readDb().incidents.filter((i) => i.userId === userId),
  findById: (id: string): IncidentRecord | undefined =>
    readDb().incidents.find((i) => i.id === id),
  create: (inc: IncidentRecord): IncidentRecord =>
    updateDb((db) => {
      db.incidents.unshift(inc);
      return inc;
    }),
  updateById: (id: string, mutator: (inc: IncidentRecord) => void): IncidentRecord | null =>
    updateDb((db) => {
      const target = db.incidents.find((i) => i.id === id);
      if (!target) return null;
      mutator(target);
      target.updatedAt = new Date().toISOString();
      return target;
    })
};

export const EvidenceModel = {
  findAll: (): EvidenceItemRecord[] => readDb().evidence,
  findByUserId: (userId: string): EvidenceItemRecord[] =>
    readDb().evidence.filter((e) => e.userId === userId),
  create: (item: EvidenceItemRecord): EvidenceItemRecord =>
    updateDb((db) => {
      db.evidence.unshift(item);
      return item;
    }),
  toggleVerify: (id: string, verified: boolean): EvidenceItemRecord | null =>
    updateDb((db) => {
      const target = db.evidence.find((e) => e.id === id);
      if (!target) return null;
      target.verifiedByAnalyst = verified;
      return target;
    }),
  deleteWithAuth: (id: string, actorId: string, isPrivileged: boolean): 'deleted' | 'not_found' | 'forbidden' =>
    updateDb((db) => {
      const idx = db.evidence.findIndex((e) => e.id === id);
      if (idx === -1) return 'not_found';
      if (db.evidence[idx].userId !== actorId && !isPrivileged) return 'forbidden';
      db.evidence.splice(idx, 1);
      return 'deleted';
    })
};

export const ThreatIntelModel = {
  findAll: (): ThreatIntelRecord[] => readDb().threatIntel,
  create: (item: ThreatIntelRecord): ThreatIntelRecord =>
    updateDb((db) => {
      db.threatIntel.unshift(item);
      return item;
    }),
  deleteById: (id: string): boolean =>
    updateDb((db) => {
      const idx = db.threatIntel.findIndex((i) => i.id === id);
      if (idx === -1) return false;
      db.threatIntel.splice(idx, 1);
      return true;
    })
};

export const NotificationModel = {
  findForUser: (userId: string): NotificationRecord[] =>
    readDb().notifications.filter((n) => n.userId === userId || n.userId === 'all'),
  create: (item: NotificationRecord): NotificationRecord =>
    updateDb((db) => {
      db.notifications.unshift(item);
      if (db.notifications.length > 300) db.notifications.length = 300;
      return item;
    }),
  markRead: (id: string, userId: string): boolean =>
    updateDb((db) => {
      const target = db.notifications.find((n) => n.id === id && (n.userId === userId || n.userId === 'all'));
      if (!target) return false;
      if (!target.readBy.includes(userId)) target.readBy.push(userId);
      return true;
    }),
  markAllRead: (userId: string): void =>
    updateDb((db) => {
      for (const n of db.notifications) {
        if ((n.userId === userId || n.userId === 'all') && !n.readBy.includes(userId)) {
          n.readBy.push(userId);
        }
      }
    })
};

export const AuditLogModel = {
  findAll: (): AuditLogRecord[] => readDb().auditLogs,
  record: (entry: Omit<AuditLogRecord, 'id' | 'createdAt'>): AuditLogRecord =>
    updateDb((db) => {
      const full: AuditLogRecord = {
        id: `aud-${crypto.randomUUID()}`,
        createdAt: new Date().toISOString(),
        ...entry
      };
      db.auditLogs.unshift(full);
      if (db.auditLogs.length > 500) db.auditLogs.length = 500;
      return full;
    })
};

export const LearningModel = {
  findAll: (): LearningModuleRecord[] => readDb().learningModules,
  create: (mod: LearningModuleRecord): LearningModuleRecord =>
    updateDb((db) => {
      db.learningModules.unshift(mod);
      return mod;
    }),
  deleteById: (id: string): boolean =>
    updateDb((db) => {
      const idx = db.learningModules.findIndex((m) => m.id === id);
      if (idx === -1) return false;
      db.learningModules.splice(idx, 1);
      return true;
    })
};

export const AdvisoryModel = {
  findAll: (): AdvisoryRecord[] => readDb().advisories,
  findBySlug: (slug: string): AdvisoryRecord | undefined =>
    readDb().advisories.find((a) => a.slug === slug),
  create: (advisory: AdvisoryRecord): AdvisoryRecord =>
    updateDb((db) => {
      db.advisories.unshift(advisory);
      return advisory;
    }),
  deleteById: (id: string): boolean =>
    updateDb((db) => {
      const idx = db.advisories.findIndex((a) => a.id === id);
      if (idx === -1) return false;
      db.advisories.splice(idx, 1);
      return true;
    })
};

export const ContactModel = {
  findAll: (): ContactInquiryRecord[] => readDb().contacts,
  create: (entry: ContactInquiryRecord): ContactInquiryRecord =>
    updateDb((db) => {
      db.contacts.unshift(entry);
      return entry;
    })
};

export const SubscriberModel = {
  findByEmail: (email: string): SubscriberRecord | undefined =>
    readDb().subscribers.find((s) => s.email === email.toLowerCase()),
  create: (entry: SubscriberRecord): SubscriberRecord =>
    updateDb((db) => {
      db.subscribers.unshift(entry);
      return entry;
    })
};
