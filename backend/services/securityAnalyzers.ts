import crypto from 'crypto';
import dns from 'dns';
import net from 'net';
import path from 'path';
import type { ExplainableIndicator, ThreatSeverity, VerdictLabel } from '../types/models.ts';

const PROTECTED_BRANDS = [
  'paypal',
  'microsoft',
  'google',
  'apple',
  'amazon',
  'netflix',
  'chase',
  'bankofamerica',
  'wellsfargo',
  'citibank',
  'hsbc',
  'barclays',
  'hdfcbank',
  'icicibank',
  'sbi',
  'stripe',
  'coinbase',
  'binance',
  'dhl',
  'fedex',
  'usps',
  'ups',
  'instagram',
  'linkedin',
  'whatsapp'
];

const HIGH_RISK_TLDS = new Set([
  'xyz',
  'top',
  'tk',
  'ml',
  'ga',
  'cf',
  'gq',
  'click',
  'link',
  'zip',
  'mov',
  'cfd',
  'icu',
  'work',
  'support',
  'cam',
  'rest',
  'buzz',
  'monster'
]);

const URL_SHORTENERS = new Set([
  'bit.ly',
  'tinyurl.com',
  't.co',
  'goo.gl',
  'ow.ly',
  'is.gd',
  'rb.gy',
  'cutt.ly',
  'tiny.cc',
  'shorturl.at'
]);

const CREDENTIAL_KEYWORDS = [
  'login',
  'signin',
  'verify',
  'verification',
  'update',
  'suspend',
  'suspended',
  'secure',
  'account',
  'billing',
  'wallet',
  'password',
  'passcode',
  'otp',
  'kyc',
  'unlock',
  'confirm',
  'webscr',
  'recover'
];

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function shannonEntropy(input: string): number {
  if (!input.length) return 0;
  const counts = new Map<string, number>();
  for (const ch of input) {
    counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  let entropy = 0;
  for (const count of counts.values()) {
    const p = count / input.length;
    entropy -= p * Math.log2(p);
  }
  return Number(entropy.toFixed(2));
}

function byteEntropy(buffer: Buffer): number {
  if (buffer.length === 0) return 0;
  const freq = new Array<number>(256).fill(0);
  for (let i = 0; i < buffer.length; i++) {
    freq[buffer[i]]++;
  }
  let entropy = 0;
  for (let i = 0; i < 256; i++) {
    if (freq[i] === 0) continue;
    const p = freq[i] / buffer.length;
    entropy -= p * Math.log2(p);
  }
  return Number(entropy.toFixed(2));
}

function isPrivateOrLoopbackIp(ip: string): boolean {
  if (ip === '127.0.0.1' || ip === '::1' || ip === '0.0.0.0') return true;
  if (ip.startsWith('10.') || ip.startsWith('192.168.') || ip.startsWith('169.254.')) return true;
  if (ip.startsWith('172.')) {
    const second = Number(ip.split('.')[1]);
    if (second >= 16 && second <= 31) return true;
  }
  if (ip.toLowerCase().startsWith('fc') || ip.toLowerCase().startsWith('fd') || ip.toLowerCase().startsWith('fe80:')) {
    return true;
  }
  return false;
}

function computeVerdict(score: number): VerdictLabel {
  if (score >= 75) return 'Critical Threat';
  if (score >= 45) return 'High Risk';
  if (score >= 20) return 'Caution';
  return 'Safe';
}

export interface UrlAnalysisOutput {
  targetPreview: string;
  riskScore: number;
  verdict: VerdictLabel;
  summary: string;
  indicators: ExplainableIndicator[];
  metadata: {
    normalizedUrl: string;
    protocol: string;
    hostname: string;
    tld: string;
    subdomainCount: number;
    urlLength: number;
    entropy: number;
    dnsResolved: boolean;
    hasSpf: boolean;
    recommendations: string[];
  };
}

export async function analyzeUrlAndDomain(rawInput: string): Promise<UrlAnalysisOutput> {
  const trimmed = rawInput.trim();
  const indicators: ExplainableIndicator[] = [];
  let score = 0;

  const lowerRaw = trimmed.toLowerCase();
  if (
    lowerRaw.startsWith('javascript:') ||
    lowerRaw.startsWith('data:') ||
    lowerRaw.startsWith('vbscript:')
  ) {
    return {
      targetPreview: trimmed.slice(0, 120),
      riskScore: 100,
      verdict: 'Critical Threat',
      summary: 'Executable script URI scheme detected. This input executes code directly in a browser context.',
      indicators: [
        {
          id: 'ind-unsafe-scheme',
          category: 'Protocol Security',
          label: 'Dangerous Executable URI Scheme',
          severity: 'critical',
          weight: 100,
          explanation: 'The link uses an executable script or data URI rather than a standard HTTP/HTTPS web address.'
        }
      ],
      metadata: {
        normalizedUrl: trimmed.slice(0, 160),
        protocol: lowerRaw.split(':')[0] + ':',
        hostname: 'none',
        tld: 'none',
        subdomainCount: 0,
        urlLength: trimmed.length,
        entropy: shannonEntropy(trimmed),
        dnsResolved: false,
        hasSpf: false,
        recommendations: [
          'Do not open or paste this link into a browser address bar.',
          'Report the source message to your security team or CyberShield.'
        ]
      }
    };
  }

  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let parsed: URL;
  try {
    parsed = new URL(withScheme);
  } catch {
    throw new Error('Invalid URL or domain format. Provide a valid web address such as example.com.');
  }

  const protocol = parsed.protocol.toLowerCase();
  const hostname = parsed.hostname.toLowerCase();
  const hostParts = hostname.split('.').filter(Boolean);
  const tld = hostParts.length > 1 ? hostParts[hostParts.length - 1] : '';
  const registrableBase = hostParts.length >= 2 ? hostParts[hostParts.length - 2] : hostname;
  const subdomainCount = Math.max(0, hostParts.length - 2);
  const fullPathAndQuery = `${parsed.pathname}${parsed.search}`.toLowerCase();
  const urlEntropy = shannonEntropy(hostname + parsed.pathname);

  const addIndicator = (
    id: string,
    category: string,
    label: string,
    severity: ThreatSeverity,
    weight: number,
    explanation: string
  ) => {
    score = Math.min(100, score + weight);
    indicators.push({ id, category, label, severity, weight, explanation });
  };

  if (protocol === 'http:') {
    addIndicator(
      'ind-plain-http',
      'Transport Encryption',
      'Unencrypted HTTP Transport',
      'medium',
      18,
      'This URL transmits data without TLS encryption, exposing credentials and form submissions to interception.'
    );
  }

  if (parsed.username || parsed.password || trimmed.includes('@')) {
    addIndicator(
      'ind-at-trick',
      'URL Obfuscation',
      'Embedded @ Credential Redirection Syntax',
      'high',
      35,
      'URLs containing "@" before the destination host trick readers into thinking they are visiting the prefix domain while routing elsewhere.'
    );
  }

  if (net.isIP(hostname) !== 0 || /^\d+$/.test(hostname) || /^0x[0-9a-f]+/i.test(hostname)) {
    addIndicator(
      'ind-ip-host',
      'Host Reputation',
      'Direct IP Address Hostname',
      'high',
      38,
      'Legitimate consumer services rarely host login portals on raw IP addresses instead of registered domain names.'
    );
  }

  if (hostname.includes('xn--') || /[^\x00-\x7F]/.test(trimmed)) {
    addIndicator(
      'ind-punycode',
      'Homograph Risk',
      'Punycode / Internationalized Lookalike Characters',
      'high',
      34,
      'The domain contains non-ASCII or Punycode (xn--) encoding commonly used to imitate familiar Latin letters.'
    );
  }

  if (HIGH_RISK_TLDS.has(tld)) {
    addIndicator(
      'ind-risky-tld',
      'Domain Profile',
      `High-Abuse Top-Level Domain (.${tld})`,
      'medium',
      20,
      `The .${tld} extension exhibits elevated phishing registration rates compared with established institutional domains.`
    );
  }

  if (URL_SHORTENERS.has(hostname)) {
    addIndicator(
      'ind-shortener',
      'Destination Opacity',
      'Opaque URL Shortener Service',
      'medium',
      22,
      'Shortened links conceal the true destination domain until clicked, making phishing verification difficult.'
    );
  }

  if (subdomainCount >= 3) {
    addIndicator(
      'ind-deep-subdomains',
      'Domain Structure',
      `Excessive Subdomain Nesting (${subdomainCount} levels)`,
      'medium',
      18,
      'Attackers prepend trusted brand names as subdomains over an unrelated root domain to deceive quick inspection.'
    );
  }

  if (trimmed.length > 90) {
    addIndicator(
      'ind-long-url',
      'URL Obfuscation',
      `Abnormally Long URL (${trimmed.length} characters)`,
      'low',
      10,
      'Long query strings and padding tokens are frequently used to push the real domain out of mobile address bars.'
    );
  }

  const normalizedHostLabels = hostParts.slice(0, -1).join('-');
  for (const brand of PROTECTED_BRANDS) {
    const exactMatchOnRoot = registrableBase === brand;
    if (exactMatchOnRoot) continue;

    if (hostname.includes(brand)) {
      addIndicator(
        `ind-brand-sub-${brand}`,
        'Brand Impersonation',
        `Unrelated Domain Referencing "${brand}"`,
        'critical',
        42,
        `The hostname contains "${brand}" outside its authentic root domain (${registrableBase}.${tld}), a hallmark of impersonation kits.`
      );
      break;
    }

    if (registrableBase.length >= 4 && Math.abs(registrableBase.length - brand.length) <= 2) {
      const dist = levenshtein(registrableBase, brand);
      if (dist > 0 && dist <= 2) {
        addIndicator(
          `ind-typosquat-${brand}`,
          'Typosquatting',
          `Lookalike Spelling Near "${brand}"`,
          'critical',
          44,
          `The domain "${registrableBase}.${tld}" differs from "${brand}" by only ${dist} character edit(s), indicating potential typosquatting.`
        );
        break;
      }
    }
  }

  const matchedKeywords = CREDENTIAL_KEYWORDS.filter(
    (kw) => fullPathAndQuery.includes(kw) || normalizedHostLabels.includes(kw)
  );
  if (matchedKeywords.length >= 2) {
    addIndicator(
      'ind-cred-keywords',
      'Phishing Intent',
      `Credential & Verification Lures (${matchedKeywords.slice(0, 4).join(', ')})`,
      'high',
      24,
      'Multiple account-verification and login-action terms appear in the URL path or subdomains.'
    );
  } else if (matchedKeywords.length === 1 && score > 0) {
    addIndicator(
      'ind-cred-single',
      'Phishing Intent',
      `Sensitive Action Keyword (${matchedKeywords[0]})`,
      'low',
      8,
      'The URL targets a sensitive authentication or account action combined with other structural anomalies.'
    );
  }

  if (urlEntropy >= 4.2) {
    addIndicator(
      'ind-high-entropy',
      'Structural Entropy',
      `High Character Randomness (${urlEntropy} bits)`,
      'low',
      10,
      'High randomness in host or path strings often reflects automated campaign tracking tokens or generated phishing endpoints.'
    );
  }

  let dnsResolved = false;
  let hasSpf = false;
  if (net.isIP(hostname) === 0 && hostname.includes('.')) {
    try {
      const lookupResult = await Promise.race([
        dns.promises.lookup(hostname),
        new Promise<never>((_, reject) => setTimeout(() => reject(new Error('DNS timeout')), 1500))
      ]);
      if (lookupResult && lookupResult.address) {
        if (isPrivateOrLoopbackIp(lookupResult.address)) {
          addIndicator(
            'ind-private-dns',
            'Network Isolation',
            'Domain Resolves to Private / Internal IP Range',
            'critical',
            45,
            'This public-looking hostname resolves to an internal or loopback IP address, indicating DNS rebinding or spoofing.'
          );
        } else {
          dnsResolved = true;
        }
      }
    } catch {
      addIndicator(
        'ind-dns-nxdomain',
        'Domain Infrastructure',
        'Domain Does Not Resolve via Public DNS',
        'medium',
        14,
        'No active public DNS A/AAAA record was found; the domain may be newly taken down, mistyped, or inactive.'
      );
    }

    if (dnsResolved && hostParts.length >= 2) {
      const rootDomain = `${registrableBase}.${tld}`;
      try {
        const txtRecords = await Promise.race([
          dns.promises.resolveTxt(rootDomain),
          new Promise<string[][]>((_, reject) => setTimeout(() => reject(new Error('TXT timeout')), 1200))
        ]);
        hasSpf = txtRecords.some((chunks) => chunks.join('').toLowerCase().includes('v=spf1'));
      } catch {
        hasSpf = false;
      }
    }
  }

  if (indicators.length === 0) {
    indicators.push({
      id: 'ind-clean-baseline',
      category: 'Baseline Verification',
      label: 'Standard HTTPS Structure & Clean Domain Profile',
      severity: 'low',
      weight: 0,
      explanation:
        'No brand impersonation, obfuscation syntax, risky TLD, or credential-lure patterns were detected in this URL.'
    });
  }

  const finalScore = Math.min(100, score);
  const verdict = computeVerdict(finalScore);
  const recommendations: string[] = [];

  if (finalScore >= 45) {
    recommendations.push('Do not enter passwords, card details, or one-time codes on this destination.');
    recommendations.push('Visit the service directly by typing its known official domain in a fresh browser tab.');
    recommendations.push('Submit this URL to CyberShield Scam Reports so other community members are warned.');
  } else if (finalScore >= 20) {
    recommendations.push('Verify the sender identity through an independent channel before interacting.');
    recommendations.push('Confirm the root domain matches the official organization website.');
  } else {
    recommendations.push('Maintain standard hygiene: confirm the padlock certificate and never reuse passwords.');
  }

  return {
    targetPreview: parsed.href.slice(0, 140),
    riskScore: finalScore,
    verdict,
    summary:
      finalScore >= 75
        ? 'Multiple critical phishing and impersonation indicators detected.'
        : finalScore >= 45
          ? 'Strong fraud indicators identified; treat this link as unsafe.'
          : finalScore >= 20
            ? 'Moderate structural anomalies warrant verification before opening.'
            : 'No structural phishing or obfuscation signals detected.',
    indicators,
    metadata: {
      normalizedUrl: parsed.href,
      protocol,
      hostname,
      tld: tld || 'none',
      subdomainCount,
      urlLength: trimmed.length,
      entropy: urlEntropy,
      dnsResolved,
      hasSpf,
      recommendations
    }
  };
}

export interface MessageAnalysisOutput {
  targetPreview: string;
  riskScore: number;
  verdict: VerdictLabel;
  summary: string;
  indicators: ExplainableIndicator[];
  metadata: {
    fraudCategory: string;
    extractedUrls: Array<{ url: string; riskScore: number; verdict: VerdictLabel }>;
    matchedPhrases: string[];
    recommendations: string[];
  };
}

const MESSAGE_PATTERNS: Array<{
  id: string;
  category: string;
  label: string;
  severity: ThreatSeverity;
  weight: number;
  regex: RegExp;
  explanation: string;
}> = [
  {
    id: 'msg-urgency',
    category: 'Psychological Urgency',
    label: 'Artificial Deadline or Account Suspension Threat',
    severity: 'high',
    weight: 26,
    regex: /\b(within 24 hours|within 2 hours|immediately|final notice|account suspended|will be closed|locked|deactivated|urgent action|action required)\b/gi,
    explanation: 'Attackers manufacture artificial time pressure to prevent victims from verifying claims calmly.'
  },
  {
    id: 'msg-otp-cred',
    category: 'Credential Harvesting',
    label: 'Request for OTP, PIN, Password, or Recovery Phrase',
    severity: 'critical',
    weight: 38,
    regex: /\b(otp|one[- ]time password|cvv|pin number|seed phrase|recovery phrase|verify your password|bank credentials|ssn|aadhaar|kyc update)\b/gi,
    explanation: 'Legitimate institutions never ask you to share security passcodes, PINs, or wallet recovery phrases.'
  },
  {
    id: 'msg-financial-lure',
    category: 'Financial Lure',
    label: 'Unexpected Prize, Refund, or Advance-Fee Promise',
    severity: 'high',
    weight: 28,
    regex: /\b(claim your prize|lottery winner|unclaimed refund|tax refund|inheritance|processing fee|guaranteed return|crypto giveaway|double your)\b/gi,
    explanation: 'Unsolicited financial windfalls or minor clearance fees are core triggers for advance-fee and card theft scams.'
  },
  {
    id: 'msg-delivery-toll',
    category: 'Smishing Pattern',
    label: 'Parcel Hold or Unpaid Toll Fee Alert',
    severity: 'high',
    weight: 25,
    regex: /\b(package held|incomplete address|redelivery fee|customs duty|unpaid toll|delivery suspended|parcel could not be delivered)\b/gi,
    explanation: 'Delivery and toll-fee lures frequently direct users to counterfeit payment portals.'
  },
  {
    id: 'msg-legal-coercion',
    category: 'Authority Coercion',
    label: 'Legal Warrant or Law Enforcement Impersonation',
    severity: 'critical',
    weight: 35,
    regex: /\b(arrest warrant|legal action|court summons|police department|tax evasion|federal investigation|pay fine)\b/gi,
    explanation: 'Government agencies do not resolve warrants or fines through urgent text messages or gift cards.'
  },
  {
    id: 'msg-payment-rail',
    category: 'Irreversible Payment',
    label: 'Request for Gift Cards, Wire Transfer, or Crypto Payment',
    severity: 'high',
    weight: 30,
    regex: /\b(gift card|apple card|google play card|bitcoin|usdt|wire transfer|western union|zelle|cashapp)\b/gi,
    explanation: 'Scammers prefer irreversible payment methods such as gift cards or cryptocurrency transfers.'
  }
];

export async function analyzePhishingMessage(
  rawText: string,
  sender?: string
): Promise<MessageAnalysisOutput> {
  const text = rawText.trim();
  const indicators: ExplainableIndicator[] = [];
  const matchedPhrases = new Set<string>();
  let score = 0;
  let fraudCategory = 'General Communication';

  for (const rule of MESSAGE_PATTERNS) {
    const matches = text.match(rule.regex);
    if (matches && matches.length > 0) {
      score = Math.min(100, score + rule.weight);
      matches.forEach((m) => matchedPhrases.add(m));
      indicators.push({
        id: rule.id,
        category: rule.category,
        label: rule.label,
        severity: rule.severity,
        weight: rule.weight,
        explanation: rule.explanation
      });
      if (fraudCategory === 'General Communication') {
        fraudCategory = rule.category;
      }
    }
  }

  const urlRegex = /\b(?:https?:\/\/|www\.)[^\s<>"']+/gi;
  const foundUrls = Array.from(new Set(text.match(urlRegex) ?? [])).slice(0, 5);
  const extractedUrls: Array<{ url: string; riskScore: number; verdict: VerdictLabel }> = [];

  for (const candidateUrl of foundUrls) {
    try {
      const urlRes = await analyzeUrlAndDomain(candidateUrl);
      extractedUrls.push({
        url: candidateUrl,
        riskScore: urlRes.riskScore,
        verdict: urlRes.verdict
      });
      if (urlRes.riskScore >= 20) {
        const bonusWeight = Math.min(40, Math.round(urlRes.riskScore * 0.5));
        score = Math.min(100, score + bonusWeight);
        indicators.push({
          id: `msg-url-${crypto.randomUUID().slice(0, 6)}`,
          category: 'Embedded Link Analysis',
          label: `Suspicious Link Found (${urlRes.verdict})`,
          severity: urlRes.riskScore >= 70 ? 'critical' : urlRes.riskScore >= 45 ? 'high' : 'medium',
          weight: bonusWeight,
          explanation: `Embedded link "${candidateUrl.slice(0, 60)}" scored ${urlRes.riskScore}/100 (${urlRes.summary}).`
        });
      }
    } catch {
      // Ignore malformed candidate strings
    }
  }

  if (sender && sender.trim()) {
    const cleanSender = sender.trim().toLowerCase();
    const textLower = text.toLowerCase();
    const senderDomainMatch = cleanSender.match(/@([a-z0-9.-]+\.[a-z]{2,})/);
    const senderDomain = senderDomainMatch ? senderDomainMatch[1] : '';
    const freeWebmail = new Set(['gmail.com', 'yahoo.com', 'outlook.com', 'hotmail.com', 'proton.me']);

    for (const brand of PROTECTED_BRANDS) {
      if (textLower.includes(brand) && senderDomain && !senderDomain.includes(brand)) {
        const isFree = freeWebmail.has(senderDomain);
        const weight = isFree ? 32 : 24;
        score = Math.min(100, score + weight);
        indicators.push({
          id: `msg-sender-mismatch-${brand}`,
          category: 'Sender Spoofing',
          label: `Sender Domain Mismatch Against "${brand}"`,
          severity: 'high',
          weight,
          explanation: `The message claims association with "${brand}" but originates from "${senderDomain}".`
        });
        fraudCategory = 'Brand Impersonation';
        break;
      }
    }
  }

  if (indicators.length === 0) {
    indicators.push({
      id: 'msg-clean',
      category: 'Content Baseline',
      label: 'No Phishing Triggers or Malicious Links Detected',
      severity: 'low',
      weight: 0,
      explanation: 'No urgency coercion, credential requests, payment lures, or risky URLs were identified.'
    });
  }

  const finalScore = Math.min(100, score);
  const verdict = computeVerdict(finalScore);
  const recommendations =
    finalScore >= 45
      ? [
          'Do not reply, call back listed phone numbers, or tap embedded links.',
          'Block the sender and verify any claimed account issue via your official app.',
          'If you already shared credentials or card details, contact your bank immediately.'
        ]
      : [
          'Verify unexpected requests independently before acting on payment or login prompts.'
        ];

  return {
    targetPreview: text.slice(0, 120) + (text.length > 120 ? '...' : ''),
    riskScore: finalScore,
    verdict,
    summary:
      finalScore >= 75
        ? 'High-confidence phishing or social engineering attempt detected.'
        : finalScore >= 45
          ? 'Likely scam message combining manipulation cues or risky links.'
          : finalScore >= 20
            ? 'Mild warning signals present; verify sender before taking action.'
            : 'Message text exhibits low phishing risk.',
    indicators,
    metadata: {
      fraudCategory,
      extractedUrls,
      matchedPhrases: Array.from(matchedPhrases).slice(0, 12),
      recommendations
    }
  };
}

export interface FileAnalysisOutput {
  targetPreview: string;
  riskScore: number;
  verdict: VerdictLabel;
  summary: string;
  indicators: ExplainableIndicator[];
  metadata: {
    sha256: string;
    fileSize: number;
    declaredExtension: string;
    detectedSignature: string;
    entropy: number;
    handlingAdvice: string[];
  };
}

const DANGEROUS_EXTENSIONS = new Set([
  'exe',
  'scr',
  'bat',
  'cmd',
  'ps1',
  'vbs',
  'vbe',
  'js',
  'jse',
  'hta',
  'msi',
  'lnk',
  'iso',
  'img',
  'dll',
  'com',
  'pif',
  'jar',
  'sh'
]);

export function analyzeSafeFileIntake(
  rawFileName: string,
  mimeType: string,
  buffer: Buffer
): FileAnalysisOutput {
  const fileName = path.basename(rawFileName || 'unnamed_file').slice(0, 180);
  const sha256 = crypto.createHash('sha256').update(buffer).digest('hex');
  const entropy = byteEntropy(buffer);
  const indicators: ExplainableIndicator[] = [];
  let score = 0;

  const addIndicator = (
    id: string,
    category: string,
    label: string,
    severity: ThreatSeverity,
    weight: number,
    explanation: string
  ) => {
    score = Math.min(100, score + weight);
    indicators.push({ id, category, label, severity, weight, explanation });
  };

  const parts = fileName.toLowerCase().split('.').filter(Boolean);
  const declaredExtension = parts.length > 1 ? parts[parts.length - 1] : 'none';

  const headHex = buffer.subarray(0, 16).toString('hex').toLowerCase();
  const headAscii = buffer.subarray(0, 512).toString('utf8').trimStart();
  let detectedSignature = 'Unknown / Plain Binary';

  if (buffer.length >= 2 && buffer[0] === 0x4d && buffer[1] === 0x5a) {
    detectedSignature = 'Windows PE Executable (MZ)';
  } else if (headHex.startsWith('7f454c46')) {
    detectedSignature = 'Linux ELF Executable';
  } else if (headAscii.startsWith('%PDF-')) {
    detectedSignature = 'PDF Document (%PDF)';
  } else if (buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b && buffer[2] === 0x03 && buffer[3] === 0x04) {
    detectedSignature = 'ZIP / OpenXML Container (PK)';
  } else if (buffer.length >= 8 && headHex.startsWith('89504e470d0a1a0a')) {
    detectedSignature = 'PNG Image';
  } else if (buffer.length >= 3 && headHex.startsWith('ffd8ff')) {
    detectedSignature = 'JPEG Image';
  } else if (/^(<!doctype html|<html|<script|<svg)/i.test(headAscii)) {
    detectedSignature = 'HTML / Active Web Document';
  } else if (headAscii.startsWith('#!')) {
    detectedSignature = 'Shell / Script Shebang (#!)';
  } else if (/^[\x09\x0a\x0d\x20-\x7e]+$/.test(headAscii.slice(0, 128))) {
    detectedSignature = 'UTF-8 / ASCII Text';
  }

  if (parts.length >= 3) {
    const decoyExt = parts[parts.length - 2];
    const commonDecoys = new Set(['pdf', 'doc', 'docx', 'xls', 'xlsx', 'jpg', 'png', 'txt', 'csv']);
    if (commonDecoys.has(decoyExt) && DANGEROUS_EXTENSIONS.has(declaredExtension)) {
      addIndicator(
        'file-double-ext',
        'Filename Deception',
        `Double-Extension Masquerading (.${decoyExt}.${declaredExtension})`,
        'critical',
        55,
        `Filename combines a harmless document extension (.${decoyExt}) with an executable extension (.${declaredExtension}) to deceive recipients.`
      );
    }
  }

  if (DANGEROUS_EXTENSIONS.has(declaredExtension)) {
    addIndicator(
      'file-exec-ext',
      'Executable Format',
      `Executable / Script File Type (.${declaredExtension})`,
      'high',
      38,
      `Files ending in .${declaredExtension} can execute commands directly on your device when opened.`
    );
  }

  if (declaredExtension === 'pdf' && !detectedSignature.startsWith('PDF')) {
    addIndicator(
      'file-pdf-mismatch',
      'Header Spoofing',
      `File Claims .pdf Extension But Contains ${detectedSignature}`,
      'critical',
      50,
      'The file header does not match a genuine PDF document, indicating potential file-type spoofing.'
    );
  }
  if (['png', 'jpg', 'jpeg'].includes(declaredExtension) && detectedSignature.includes('Executable')) {
    addIndicator(
      'file-img-mismatch',
      'Header Spoofing',
      `Executable Binary Disguised as .${declaredExtension} Image`,
      'critical',
      60,
      'An executable binary header was discovered inside a file named as an image.'
    );
  }
  if (detectedSignature.includes('Executable') && !DANGEROUS_EXTENSIONS.has(declaredExtension)) {
    addIndicator(
      'file-hidden-exec',
      'Header Spoofing',
      `Hidden Binary Executable Header (${detectedSignature})`,
      'critical',
      55,
      'Magic bytes reveal a compiled binary program despite the non-executable extension.'
    );
  }

  const inspectText = buffer.subarray(0, 512 * 1024).toString('latin1');
  const scriptChecks: Array<{ id: string; label: string; pattern: RegExp; weight: number; sev: ThreatSeverity; exp: string }> = [
    {
      id: 'file-pdf-js',
      label: 'Embedded PDF Auto-Launch or JavaScript Action',
      pattern: /\/(JavaScript|JS|OpenAction|Launch|AA)\b/i,
      weight: 34,
      sev: 'high',
      exp: 'Document contains active PDF JavaScript or automatic OpenAction triggers capable of launching external actions.'
    },
    {
      id: 'file-powershell',
      label: 'Encoded Shell or Command Execution String',
      pattern: /(powershell\s+-e|cmd\.exe|WScript\.Shell|CreateObject\(|ShellExecute|curl\s+http|wget\s+http)/i,
      weight: 42,
      sev: 'critical',
      exp: 'Static inspection found command-interpreter or downloader instructions inside the file payload.'
    },
    {
      id: 'file-html-smuggling',
      label: 'Inline Script or Dynamic Payload Smuggling Tags',
      pattern: /(<script\b|eval\s*\(|atob\s*\(|document\.write|onload\s*=)/i,
      weight: 28,
      sev: 'high',
      exp: 'Active HTML/JavaScript execution patterns detected; often abused in offline phishing attachments.'
    }
  ];

  for (const check of scriptChecks) {
    if (check.pattern.test(inspectText)) {
      addIndicator(check.id, 'Static Payload Inspection', check.label, check.sev, check.weight, check.exp);
    }
  }

  if (entropy >= 7.4 && !['png', 'jpg', 'jpeg', 'pdf', 'zip', 'docx', 'xlsx'].includes(declaredExtension)) {
    addIndicator(
      'file-high-entropy',
      'Obfuscation Analysis',
      `Elevated Byte Entropy (${entropy} / 8.0)`,
      'medium',
      20,
      'High randomness suggests packed, encrypted, or obfuscated binary sections.'
    );
  }

  if (indicators.length === 0) {
    indicators.push({
      id: 'file-clean-triage',
      category: 'Static Integrity',
      label: 'Signature Matches Declared Format Without Active Scripts',
      severity: 'low',
      weight: 0,
      explanation: `Verified ${detectedSignature} header (${mimeType || 'standard MIME'}) with no embedded script or spoofing triggers.`
    });
  }

  const finalScore = Math.min(100, score);
  const verdict = computeVerdict(finalScore);
  const handlingAdvice =
    finalScore >= 45
      ? [
          'Do not open or double-click this file on a primary workstation.',
          'Delete the attachment and confirm with the supposed sender via voice call.',
          'Share the SHA-256 fingerprint above with IT security if received on a work account.'
        ]
      : finalScore >= 20
        ? [
            'Inspect inside a sandboxed viewer and keep document macros disabled.',
            'Verify the sender expected to share this attachment.'
          ]
        : [
            'Static intake checks passed. Keep OS and antivirus signatures updated before opening external files.'
          ];

  return {
    targetPreview: fileName,
    riskScore: finalScore,
    verdict,
    summary:
      finalScore >= 75
        ? 'Critical executable spoofing or active script payload detected.'
        : finalScore >= 45
          ? 'High-risk attachment indicators identified; quarantine recommended.'
          : finalScore >= 20
            ? 'Moderate structural warnings require cautious verification.'
            : 'Static file triage completed with no malicious indicators.',
    indicators,
    metadata: {
      sha256,
      fileSize: buffer.length,
      declaredExtension,
      detectedSignature,
      entropy,
      handlingAdvice
    }
  };
}
