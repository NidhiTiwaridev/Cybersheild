import bcrypt from 'bcryptjs';
import crypto from 'crypto';
import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.ts';
import {
  AdvisoryModel,
  AuditLogModel,
  ContactModel,
  EvidenceModel,
  IncidentModel,
  LearningModel,
  NotificationModel,
  ReportModel,
  ScanModel,
  ThreatIntelModel,
  UserModel
} from '../models/store.ts';
import type { NotificationRecord, ReportStatus, UserRole } from '../types/models.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const adminController = {
  getOverview(_req: Request, res: Response): void {
    const scans = ScanModel.findAll();
    const reports = ReportModel.findAll();
    const users = UserModel.findAll();
    const advisories = AdvisoryModel.findAll();
    const contacts = ContactModel.findAll();
    const incidents = IncidentModel.findAll();
    const evidence = EvidenceModel.findAll();
    const threatIntel = ThreatIntelModel.findAll();
    const auditLogs = AuditLogModel.findAll();
    const learningModules = LearningModel.findAll();

    res.json({
      metrics: {
        totalScans: scans.length,
        highRiskScans: scans.filter((s) => s.riskScore >= 45).length,
        criticalScans: scans.filter((s) => s.riskScore >= 75).length,
        pendingReports: reports.filter((r) => r.status === 'pending').length,
        verifiedThreats: reports.filter((r) => r.status === 'verified').length,
        totalUsers: users.length,
        activeUsers: users.filter((u) => u.status === 'active').length,
        analystCount: users.filter((u) => u.role === 'analyst').length,
        openIncidents: incidents.filter((i) => i.status === 'open' || i.status === 'investigating').length,
        totalIncidents: incidents.length,
        evidenceCount: evidence.length,
        threatIntelCount: threatIntel.length,
        auditLogCount: auditLogs.length,
        learningCount: learningModules.length,
        totalAdvisories: advisories.length,
        totalContacts: contacts.length
      },
      byType: {
        url: scans.filter((s) => s.type === 'url').length,
        message: scans.filter((s) => s.type === 'message').length,
        file: scans.filter((s) => s.type === 'file').length
      },
      verdictDistribution: {
        safe: scans.filter((s) => s.verdict === 'Safe').length,
        caution: scans.filter((s) => s.verdict === 'Caution').length,
        highRisk: scans.filter((s) => s.verdict === 'High Risk').length,
        critical: scans.filter((s) => s.verdict === 'Critical Threat').length
      },
      recentCriticalScans: scans.filter((s) => s.riskScore >= 45).slice(0, 6),
      recentReports: reports.slice(0, 6)
    });
  },

  getAllScans(req: Request, res: Response): void {
    const typeFilter = typeof req.query.type === 'string' ? req.query.type : 'all';
    const minScore = Number(req.query.minScore || 0);
    const query = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    const filtered = ScanModel.findAll().filter((scan) => {
      if (typeFilter !== 'all' && scan.type !== typeFilter) return false;
      if (scan.riskScore < minScore) return false;
      if (query) {
        const hay = `${scan.targetPreview} ${scan.summary} ${scan.userEmail ?? ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    res.json({ scans: filtered });
  },

  getAllReports(_req: Request, res: Response): void {
    res.json({ reports: ReportModel.findAll() });
  },

  updateReport(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const status = req.body?.status as ReportStatus | undefined;
    const publishedToFeed =
      typeof req.body?.publishedToFeed === 'boolean' ? req.body.publishedToFeed : undefined;
    const adminNotes =
      typeof req.body?.adminNotes === 'string'
        ? req.body.adminNotes.trim().slice(0, 500)
        : undefined;

    if (status && !['pending', 'verified', 'dismissed'].includes(status)) {
      res.status(400).json({ error: 'Invalid status value.' });
      return;
    }

    const patch: Record<string, unknown> = {
      reviewedBy: req.authUser!.name
    };
    if (status) patch.status = status;
    if (typeof publishedToFeed === 'boolean') patch.publishedToFeed = publishedToFeed;
    if (adminNotes !== undefined) patch.adminNotes = adminNotes;

    const updated = ReportModel.updateById(id, patch);
    if (!updated) {
      res.status(404).json({ error: 'Report not found.' });
      return;
    }

    if (updated.userId !== 'system-intel') {
      NotificationModel.create({
        id: `ntf-${crypto.randomUUID()}`,
        userId: updated.userId,
        title: `Scam Report ${updated.status.toUpperCase()}`,
        message: `Administrator updated your report (${updated.indicatorValue.slice(0, 50)}) to ${updated.status}.`,
        category: 'report',
        readBy: [],
        createdAt: new Date().toISOString()
      });
    }

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'ADMIN_REPORT_UPDATED',
      targetType: 'report',
      targetId: updated.id,
      outcome: 'success',
      details: `Set status=${updated.status}, published=${updated.publishedToFeed}`
    });

    res.json({ report: updated });
  },

  getAllUsers(_req: Request, res: Response): void {
    const safeUsers = UserModel.findAll().map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      createdAt: u.createdAt,
      lastLoginAt: u.lastLoginAt
    }));
    res.json({ users: safeUsers });
  },

  async createUser(req: AuthenticatedRequest, res: Response): Promise<void> {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const roleRaw = typeof req.body?.role === 'string' ? req.body.role : 'analyst';

    if (name.length < 2 || name.length > 80) {
      res.status(400).json({ error: 'Name must be between 2 and 80 characters.' });
      return;
    }
    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({ error: 'Password must be at least 8 characters long.' });
      return;
    }
    if (!['user', 'analyst', 'admin'].includes(roleRaw)) {
      res.status(400).json({ error: 'Role must be user, analyst, or admin.' });
      return;
    }
    if (UserModel.findByEmail(email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = UserModel.create({
      id: `usr-${crypto.randomUUID()}`,
      name,
      email,
      passwordHash,
      role: roleRaw as UserRole,
      status: 'active',
      createdAt: new Date().toISOString()
    });

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'ADMIN_USER_PROVISIONED',
      targetType: 'user',
      targetId: created.id,
      outcome: 'success',
      details: `Provisioned ${created.role} account for ${created.email}.`
    });

    res.status(201).json({
      user: {
        id: created.id,
        name: created.name,
        email: created.email,
        role: created.role,
        status: created.status,
        createdAt: created.createdAt
      }
    });
  },

  updateUser(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    if (id === req.authUser?.sub) {
      res.status(400).json({ error: 'You cannot modify your own active administrator status or role.' });
      return;
    }

    const role = req.body?.role;
    const status = req.body?.status;

    if (role && !['user', 'analyst', 'admin'].includes(role)) {
      res.status(400).json({ error: 'Invalid role. Allowed: user, analyst, admin.' });
      return;
    }
    if (status && !['active', 'suspended'].includes(status)) {
      res.status(400).json({ error: 'Invalid user status.' });
      return;
    }

    const patch: Record<string, unknown> = {};
    if (role) patch.role = role;
    if (status) patch.status = status;

    const updated = UserModel.updateById(id, patch);
    if (!updated) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'ADMIN_USER_UPDATED',
      targetType: 'user',
      targetId: updated.id,
      outcome: 'success',
      details: `Updated ${updated.email}: role=${updated.role}, status=${updated.status}`
    });

    res.json({
      user: {
        id: updated.id,
        name: updated.name,
        email: updated.email,
        role: updated.role,
        status: updated.status,
        createdAt: updated.createdAt,
        lastLoginAt: updated.lastLoginAt
      }
    });
  },

  createAdvisory(req: AuthenticatedRequest, res: Response): void {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const category =
      typeof req.body?.category === 'string' ? req.body.category.trim() : 'Fraud Advisory';
    const summary = typeof req.body?.summary === 'string' ? req.body.summary.trim() : '';
    const body = typeof req.body?.body === 'string' ? req.body.body.trim() : '';
    const checklistRaw: unknown[] = Array.isArray(req.body?.checklist) ? req.body.checklist : [];

    if (title.length < 6 || summary.length < 15 || body.length < 20) {
      res.status(400).json({ error: 'Title, summary, and guidance body are required.' });
      return;
    }

    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);

    const checklist = checklistRaw
      .filter((item: unknown): item is string => typeof item === 'string' && item.trim().length > 0)
      .map((item: string) => item.trim());

    const advisory = AdvisoryModel.create({
      id: `adv-${crypto.randomUUID().slice(0, 8)}`,
      slug: `${slugBase}-${Date.now().toString().slice(-4)}`,
      title,
      category,
      dateLabel: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      readTime: `${Math.max(2, Math.ceil(body.split(/\s+/).length / 180))} min read`,
      summary,
      sections: [
        {
          heading: 'Operational Threat Guidance',
          body,
          checklist: checklist.length > 0 ? checklist : undefined
        }
      ],
      authorName: req.authUser!.name,
      authorRole: 'Security Administrator',
      featured: true,
      createdAt: new Date().toISOString()
    });

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'ADVISORY_PUBLISHED',
      targetType: 'advisory',
      targetId: advisory.id,
      outcome: 'success',
      details: `Published advisory "${advisory.title}".`
    });

    res.status(201).json({ advisory });
  },

  deleteAdvisory(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const deleted = AdvisoryModel.deleteById(id);
    if (!deleted) {
      res.status(404).json({ error: 'Advisory not found.' });
      return;
    }
    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'ADVISORY_DELETED',
      targetType: 'advisory',
      targetId: id,
      outcome: 'success',
      details: 'Removed awareness advisory.'
    });
    res.json({ deleted: true });
  },

  createLearningModule(req: AuthenticatedRequest, res: Response): void {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const track = typeof req.body?.track === 'string' ? req.body.track.trim() : 'Fraud Defense';
    const duration = typeof req.body?.duration === 'string' ? req.body.duration.trim() : '8 min';
    const levelRaw = typeof req.body?.level === 'string' ? req.body.level : 'Foundation';
    const summary = typeof req.body?.summary === 'string' ? req.body.summary.trim() : '';
    const takeawaysRaw: unknown[] = Array.isArray(req.body?.keyTakeaways)
      ? req.body.keyTakeaways
      : [];
    const quizQuestion =
      typeof req.body?.quizQuestion === 'string' ? req.body.quizQuestion.trim() : '';
    const quizOptionsRaw: unknown[] = Array.isArray(req.body?.quizOptions)
      ? req.body.quizOptions
      : [];
    const correctOptionIndex = Number(req.body?.correctOptionIndex ?? 0);
    const explanation =
      typeof req.body?.explanation === 'string' ? req.body.explanation.trim() : '';

    const keyTakeaways = takeawaysRaw
      .filter((t: unknown): t is string => typeof t === 'string' && t.trim().length > 0)
      .map((t: string) => t.trim());
    const quizOptions = quizOptionsRaw
      .filter((o: unknown): o is string => typeof o === 'string' && o.trim().length > 0)
      .map((o: string) => o.trim());

    if (
      title.length < 5 ||
      summary.length < 15 ||
      keyTakeaways.length === 0 ||
      quizQuestion.length < 8 ||
      quizOptions.length < 2
    ) {
      res.status(400).json({
        error: 'Title, summary, takeaways, quiz question, and at least 2 quiz options are required.'
      });
      return;
    }

    const level = ['Foundation', 'Intermediate', 'Advanced'].includes(levelRaw)
      ? (levelRaw as 'Foundation' | 'Intermediate' | 'Advanced')
      : 'Foundation';

    const slugBase = title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 60);

    const mod = LearningModel.create({
      id: `lrn-${crypto.randomUUID().slice(0, 8)}`,
      slug: `${slugBase}-${Date.now().toString().slice(-4)}`,
      title,
      track,
      duration,
      level,
      summary,
      keyTakeaways,
      quizQuestion,
      quizOptions,
      correctOptionIndex: Math.min(
        Math.max(0, Number.isFinite(correctOptionIndex) ? correctOptionIndex : 0),
        quizOptions.length - 1
      ),
      explanation: explanation || 'Review the key takeaways above to verify suspicious patterns.',
      createdAt: new Date().toISOString()
    });

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'LEARNING_MODULE_CREATED',
      targetType: 'learning_module',
      targetId: mod.id,
      outcome: 'success',
      details: `Added learning module "${mod.title}".`
    });

    res.status(201).json({ module: mod });
  },

  deleteLearningModule(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const deleted = LearningModel.deleteById(id);
    if (!deleted) {
      res.status(404).json({ error: 'Learning module not found.' });
      return;
    }
    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'LEARNING_MODULE_DELETED',
      targetType: 'learning_module',
      targetId: id,
      outcome: 'success',
      details: 'Removed learning centre module.'
    });
    res.json({ deleted: true });
  },

  getAuditLogs(_req: Request, res: Response): void {
    res.json({ logs: AuditLogModel.findAll() });
  },

  broadcastNotification(req: AuthenticatedRequest, res: Response): void {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    const categoryRaw = typeof req.body?.category === 'string' ? req.body.category : 'threat_alert';

    if (title.length < 4 || message.length < 10) {
      res.status(400).json({ error: 'Notification title and message are required.' });
      return;
    }

    const category: NotificationRecord['category'] = [
      'incident',
      'report',
      'threat_alert',
      'system'
    ].includes(categoryRaw)
      ? (categoryRaw as NotificationRecord['category'])
      : 'threat_alert';

    const notification = NotificationModel.create({
      id: `ntf-${crypto.randomUUID()}`,
      userId: 'all',
      title,
      message,
      category,
      readBy: [],
      createdAt: new Date().toISOString()
    });

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'SYSTEM_BROADCAST_SENT',
      targetType: 'notification',
      targetId: notification.id,
      outcome: 'success',
      details: `Broadcasted ${notification.category} alert: "${notification.title}"`
    });

    res.status(201).json({ notification });
  },

  getContacts(_req: Request, res: Response): void {
    res.json({ contacts: ContactModel.findAll() });
  }
};
