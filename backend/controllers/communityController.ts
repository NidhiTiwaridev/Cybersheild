import crypto from 'crypto';
import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.ts';
import { AdvisoryModel, ContactModel, ReportModel, SubscriberModel } from '../models/store.ts';
import type { ScamReportRecord, ThreatSeverity } from '../types/models.ts';

const VALID_CATEGORIES = new Set([
  'phishing_url',
  'sms_smishing',
  'impersonation',
  'malware_file',
  'financial_fraud'
]);
const VALID_SEVERITIES = new Set<ThreatSeverity>(['low', 'medium', 'high', 'critical']);

export const communityController = {
  getAdvisories(_req: Request, res: Response): void {
    res.json({ advisories: AdvisoryModel.findAll() });
  },

  getAdvisoryBySlug(req: Request, res: Response): void {
    const advisory = AdvisoryModel.findBySlug(String(req.params.slug || ''));
    if (!advisory) {
      res.status(404).json({ error: 'Awareness briefing not found.' });
      return;
    }
    res.json({ advisory });
  },

  getScamFeed(_req: Request, res: Response): void {
    const feed = ReportModel.findPublishedFeed().map((r) => ({
      id: r.id,
      category: r.category,
      indicatorValue: r.indicatorValue,
      description: r.description,
      severity: r.severity,
      createdAt: r.createdAt
    }));
    res.json({ feed });
  },

  submitReport(req: AuthenticatedRequest, res: Response): void {
    const category = typeof req.body?.category === 'string' ? req.body.category : '';
    const indicatorValue =
      typeof req.body?.indicatorValue === 'string' ? req.body.indicatorValue.trim() : '';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const severityRaw = typeof req.body?.severity === 'string' ? req.body.severity : 'medium';

    if (!VALID_CATEGORIES.has(category)) {
      res.status(400).json({ error: 'Please select a valid scam category.' });
      return;
    }
    if (indicatorValue.length < 4 || indicatorValue.length > 500) {
      res.status(400).json({ error: 'Please provide the suspicious URL, sender, or filename (4-500 chars).' });
      return;
    }
    if (description.length < 10 || description.length > 2000) {
      res.status(400).json({ error: 'Please include context describing how the scam occurred (10-2000 chars).' });
      return;
    }

    const severity: ThreatSeverity = VALID_SEVERITIES.has(severityRaw as ThreatSeverity)
      ? (severityRaw as ThreatSeverity)
      : 'medium';

    const now = new Date().toISOString();
    const report = ReportModel.create({
      id: `rep-${crypto.randomUUID()}`,
      userId: req.authUser!.sub,
      reporterEmail: req.authUser!.email,
      reporterName: req.authUser!.name,
      category: category as ScamReportRecord['category'],
      indicatorValue,
      description,
      severity,
      status: 'pending',
      publishedToFeed: false,
      createdAt: now,
      updatedAt: now
    });

    res.status(201).json({ report });
  },

  getMyReports(req: AuthenticatedRequest, res: Response): void {
    res.json({ reports: ReportModel.findByUserId(req.authUser!.sub) });
  },

  submitContact(req: Request, res: Response): void {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const topic =
      typeof req.body?.topic === 'string' ? req.body.topic.trim() : 'General Security Inquiry';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';

    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || message.length < 10) {
      res.status(400).json({ error: 'Please provide your name, a valid email, and a message (10+ characters).' });
      return;
    }

    const inquiry = ContactModel.create({
      id: `cnt-${crypto.randomUUID()}`,
      name: name.slice(0, 100),
      email: email.slice(0, 150),
      topic: topic.slice(0, 100),
      message: message.slice(0, 2000),
      createdAt: new Date().toISOString()
    });

    res.status(201).json({ inquiry });
  },

  subscribeNewsletter(req: Request, res: Response): void {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const existing = SubscriberModel.findByEmail(email);
    if (existing) {
      res.json({ subscriber: existing, alreadySubscribed: true });
      return;
    }
    const subscriber = SubscriberModel.create({
      id: `sub-${crypto.randomUUID()}`,
      email: email.slice(0, 150),
      createdAt: new Date().toISOString()
    });
    res.status(201).json({ subscriber, alreadySubscribed: false });
  }
};
