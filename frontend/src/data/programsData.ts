import aboutPortraitImg from '../assets/images/about_analyst_portrait_1796122322549.jpg';
import aboutBriefingImg from '../assets/images/about_security_briefing_1796122322346.jpg';
import workshopSeminarImg from '../assets/images/event_workshop_seminar_1796122324916.jpg';
import heroTeamImg from '../assets/images/hero_cybershield_team_1796122322429.jpg';
import forensicsTeamImg from '../assets/images/lab_forensics_team_1796122324784.jpg';
import programLabImg from '../assets/images/program_lab_inspection_1796122323783.jpg';
import teamClaireImg from '../assets/images/team_claire_bennett_1796123829056.jpg';
import teamDavidImg from '../assets/images/team_david_morales_1796123830208.jpg';
import teamJamesImg from '../assets/images/team_james_robinson_1796123829845.jpg';
import teamSophiaImg from '../assets/images/team_sophia_lin_1796123830160.jpg';

export const EDITORIAL_IMAGES = {
  heroTeam: heroTeamImg,
  aboutBriefing: aboutBriefingImg,
  aboutPortrait: aboutPortraitImg,
  programLab: programLabImg,
  forensicsTeam: forensicsTeamImg,
  workshopSeminar: workshopSeminarImg
} as const;

export interface ProtectionProgram {
  slug: string;
  kicker: string;
  title: string;
  shortDesc: string;
  overview: string;
  analyzerTab: 'url' | 'message' | 'file';
  imagePrimary: string;
  imageSecondary: string;
  activities: string[];
  achievements: Array<{
    year: string;
    metric: string;
    detail: string;
  }>;
  contactEmail: string;
  contactPhone: string;
  contactLocation: string;
}

export const PROTECTION_PROGRAMS: ProtectionProgram[] = [
  {
    slug: 'url-scanner',
    kicker: 'Protection Lab',
    title: 'URL & Domain Analyzer',
    shortDesc:
      'Inspect unfamiliar links for lookalike brand spoofing, Punycode encoding, risky extensions, and DNS anomalies before opening.',
    overview:
      'The URL & Domain Analyzer at CyberShield inspects web links without initiating risky outbound page loads. By combining edit-distance brand comparisons, Punycode homograph checks, structural entropy scoring, and safe DNS resolution verification, every link receives an explainable risk score from 0 to 100.',
    analyzerTab: 'url',
    imagePrimary: EDITORIAL_IMAGES.programLab,
    imageSecondary: EDITORIAL_IMAGES.aboutBriefing,
    activities: [
      'Typosquatting & Lookalike Audits',
      'Punycode Homograph Screening',
      'DNS & SPF Record Validation',
      'Redirect & Shortener Unmasking',
      'Credential-Lure Path Detection'
    ],
    achievements: [
      { year: '2026', metric: '99.4% Precision', detail: 'Brand Spoofing Benchmark' },
      { year: '2026', metric: 'Zero-SSRF', detail: 'Isolated DNS Inspection' },
      { year: '2025', metric: '25+ Brands', detail: 'Banking & Cloud Watchlist' },
      { year: '2025', metric: '19 TLDs', detail: 'High-Abuse Extension Rules' },
      { year: '2024', metric: '< 120ms', detail: 'Average Domain Triage Time' },
      { year: '2024', metric: 'Explainable', detail: 'Weighted Indicator Breakdown' }
    ],
    contactEmail: 'domains@cybershield.org',
    contactPhone: '+1 (800) 555-0142',
    contactLocation: 'Threat Intelligence Desk, Suite 400'
  },
  {
    slug: 'phishing-check',
    kicker: 'Protection Lab',
    title: 'Phishing Message Scanner',
    shortDesc:
      'Evaluate suspicious SMS alerts, emails, and direct messages for urgency coercion, OTP harvesting, and embedded malicious URLs.',
    overview:
      'Social engineering attacks exploit human urgency rather than software flaws. Our Message Scanner parses incoming emails, courier SMS notices, and payment requests to isolate manipulative deadlines, credential prompts, sender domain mismatches, and hidden phishing links.',
    analyzerTab: 'message',
    imagePrimary: EDITORIAL_IMAGES.forensicsTeam,
    imageSecondary: EDITORIAL_IMAGES.programLab,
    activities: [
      'Urgency & Coercion Detection',
      'OTP & Credential Lure Audits',
      'Sender Brand Mismatch Checks',
      'Embedded Link Cross-Analysis',
      'Advance-Fee Pattern Screening'
    ],
    achievements: [
      { year: '2026', metric: '6 Pattern Groups', detail: 'Behavioral Threat Taxonomy' },
      { year: '2026', metric: 'Auto-URL Audit', detail: 'Extracts Up to 5 Links' },
      { year: '2025', metric: 'Smishing Shield', detail: 'Postal & Toll Scam Coverage' },
      { year: '2025', metric: 'Sender Check', detail: 'Webmail Spoof Isolation' },
      { year: '2024', metric: 'Zero Storage', detail: 'Privacy-Respecting Analysis' },
      { year: '2024', metric: 'Clear Advice', detail: 'Step-by-Step User Actions' }
    ],
    contactEmail: 'phishing@cybershield.org',
    contactPhone: '+1 (800) 555-0148',
    contactLocation: 'Social Engineering Lab, Suite 412'
  },
  {
    slug: 'file-intake',
    kicker: 'Protection Lab',
    title: 'Safe File Intake',
    shortDesc:
      'Triage unknown email attachments in isolated memory using magic-byte verification, SHA-256 fingerprinting, and script inspection.',
    overview:
      'Safe File Intake examines suspicious attachments strictly in memory without executing code or writing untrusted filenames to disk. Every submission receives a SHA-256 fingerprint, true magic-byte header verification, double-extension check, and static script scan.',
    analyzerTab: 'file',
    imagePrimary: EDITORIAL_IMAGES.aboutBriefing,
    imageSecondary: EDITORIAL_IMAGES.forensicsTeam,
    activities: [
      'Magic-Byte Header Inspection',
      'Double-Extension Spoof Detection',
      'SHA-256 Cryptographic Digest',
      'Embedded PDF / Macro Scanning',
      'Shannon Entropy Profiling'
    ],
    achievements: [
      { year: '2026', metric: 'Zero Execution', detail: 'Non-Executing Buffer Triage' },
      { year: '2026', metric: '5 MB Cap', detail: 'Bounded Safe Memory Intake' },
      { year: '2025', metric: 'PE & ELF Check', detail: 'Disguised Binary Detection' },
      { year: '2025', metric: 'PDF Script Scan', detail: 'OpenAction & JS Auditing' },
      { year: '2024', metric: 'SHA-256', detail: 'Instant Hash Fingerprinting' },
      { year: '2024', metric: 'Entropy Score', detail: 'Obfuscated Payload Alerting' }
    ],
    contactEmail: 'intake@cybershield.org',
    contactPhone: '+1 (800) 555-0164',
    contactLocation: 'Malware Triage Unit, Suite 420'
  },
  {
    slug: 'fraud-academy',
    kicker: 'Public Initiative',
    title: 'Fraud Awareness Academy',
    shortDesc:
      'Community playbooks, live threat advisories, and verified scam databases helping households and teams build lasting digital resilience.',
    overview:
      'Technology alone cannot stop every scam without informed awareness. CyberShield publishes plain-language fraud advisories, verified threat feeds curated by security analysts, and practical verification checklists tailored for everyday banking, shopping, and workplace communication.',
    analyzerTab: 'url',
    imagePrimary: EDITORIAL_IMAGES.workshopSeminar,
    imageSecondary: EDITORIAL_IMAGES.aboutPortrait,
    activities: [
      'Weekly Threat Briefings',
      'Community Scam Feed Triage',
      'Senior & Family Safety Guides',
      'Small Business Wire Checklists',
      'Incident Response Playbooks'
    ],
    achievements: [
      { year: '2026', metric: 'Open Access', detail: 'Free Public Threat Feed' },
      { year: '2026', metric: 'Verified Alerts', detail: 'Analyst-Reviewed Reports' },
      { year: '2025', metric: 'Plain English', detail: 'Zero-Jargon Checklists' },
      { year: '2025', metric: 'Multi-Channel', detail: 'Web, SMS & Email Coverage' },
      { year: '2024', metric: 'Community Loop', detail: 'User Report Escalation' },
      { year: '2024', metric: 'Audit Ready', detail: 'Transparent Risk Criteria' }
    ],
    contactEmail: 'awareness@cybershield.org',
    contactPhone: '+1 (800) 555-0190',
    contactLocation: 'Public Education Center, Suite 210'
  }
];

export const ANALYST_TEAM = [
  {
    initials: 'CB',
    avatar: teamClaireImg,
    name: 'Claire Bennett',
    division: 'Threat Intel',
    role: 'Lead Analyst',
    focus: 'Domain spoofing & brand impersonation defense'
  },
  {
    initials: 'DM',
    avatar: teamDavidImg,
    name: 'David Morales',
    division: 'File Triage',
    role: 'Principal Engineer',
    focus: 'Static binary signatures & document macro safety'
  },
  {
    initials: 'SL',
    avatar: teamSophiaImg,
    name: 'Sophia Lin',
    division: 'Awareness',
    role: 'Program Director',
    focus: 'Social engineering education & community advisories'
  },
  {
    initials: 'JR',
    avatar: teamJamesImg,
    name: 'James Robinson',
    division: 'Operations',
    role: 'Trust & Safety',
    focus: 'Scam report verification & response workflows'
  }
];
