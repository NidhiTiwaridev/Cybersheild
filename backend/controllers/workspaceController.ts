import crypto from 'crypto';
import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.ts';
import {
  AuditLogModel,
  EvidenceModel,
  IncidentModel,
  LearningModel,
  NotificationModel,
  ThreatIntelModel
} from '../models/store.ts';
import type { EvidenceItemRecord, IncidentRecord, ThreatSeverity } from '../types/models.ts';

const VALID_CHANNELS = new Set<IncidentRecord['channel']>([
  'web_url',
  'email',
  'sms',
  'attachment',
  'phone_call'
]);
const VALID_SEVERITIES = new Set<ThreatSeverity>(['low', 'medium', 'high', 'critical']);
const VALID_EVIDENCE_TYPES = new Set<EvidenceItemRecord['evidenceType']>([
  'url_snapshot',
  'message_transcript',
  'file_hash',
  'header_log'
]);

export const workspaceController = {
  // Public & Shared Learning Centre
  getLearningModules(_req: Request, res: Response): void {
    res.json({ modules: LearningModel.findAll() });
  },

  // Public & Shared Threat Intelligence Feed
  getThreatIntelFeed(_req: Request, res: Response): void {
    res.json({ indicators: ThreatIntelModel.findAll() });
  },

  // Evidence Vault (User scoped)
  getMyEvidence(req: AuthenticatedRequest, res: Response): void {
    res.json({ evidence: EvidenceModel.findByUserId(req.authUser!.sub) });
  },

  createEvidence(req: AuthenticatedRequest, res: Response): void {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const evidenceTypeRaw = typeof req.body?.evidenceType === 'string' ? req.body.evidenceType : '';
    const artifactValue =
      typeof req.body?.artifactValue === 'string' ? req.body.artifactValue.trim() : '';
    const notes = typeof req.body?.notes === 'string' ? req.body.notes.trim() : '';
    const linkedIncidentId =
      typeof req.body?.linkedIncidentId === 'string' && req.body.linkedIncidentId.trim()
        ? req.body.linkedIncidentId.trim()
        : undefined;

    if (title.length < 3 || title.length > 140) {
      res.status(400).json({ error: 'Evidence title must be between 3 and 140 characters.' });
      return;
    }
    if (!VALID_EVIDENCE_TYPES.has(evidenceTypeRaw as EvidenceItemRecord['evidenceType'])) {
      res.status(400).json({ error: 'Please select a valid evidence artifact type.' });
      return;
    }
    if (artifactValue.length < 4 || artifactValue.length > 4000) {
      res.status(400).json({ error: 'Artifact content must be between 4 and 4,000 characters.' });
      return;
    }

    const sha256Digest = crypto.createHash('sha256').update(artifactValue, 'utf8').digest('hex');
    const item = EvidenceModel.create({
      id: `evd-${crypto.randomUUID()}`,
      userId: req.authUser!.sub,
      ownerEmail: req.authUser!.email,
      title,
      evidenceType: evidenceTypeRaw as EvidenceItemRecord['evidenceType'],
      artifactValue,
      sha256Digest,
      notes: notes.slice(0, 1000),
      linkedIncidentId,
      verifiedByAnalyst: false,
      createdAt: new Date().toISOString()
    });

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'EVIDENCE_PRESERVED',
      targetType: 'evidence',
      targetId: item.id,
      outcome: 'success',
      details: `Preserved ${item.evidenceType} artifact (${sha256Digest.slice(0, 12)}...).`
    });

    res.status(201).json({ evidence: item });
  },

  deleteEvidence(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const isPrivileged = req.authUser!.role === 'admin' || req.authUser!.role === 'analyst';
    const outcome = EvidenceModel.deleteWithAuth(id, req.authUser!.sub, isPrivileged);
    if (outcome === 'not_found') {
      res.status(404).json({ error: 'Evidence item not found.' });
      return;
    }
    if (outcome === 'forbidden') {
      res.status(403).json({ error: 'You do not have permission to delete this evidence item.' });
      return;
    }
    res.json({ deleted: true });
  },

  // Incident Management (User scoped)
  getMyIncidents(req: AuthenticatedRequest, res: Response): void {
    res.json({ incidents: IncidentModel.findByUserId(req.authUser!.sub) });
  },

  createIncident(req: AuthenticatedRequest, res: Response): void {
    const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
    const channelRaw = typeof req.body?.channel === 'string' ? req.body.channel : 'web_url';
    const indicatorRef =
      typeof req.body?.indicatorRef === 'string' ? req.body.indicatorRef.trim() : '';
    const description =
      typeof req.body?.description === 'string' ? req.body.description.trim() : '';
    const severityRaw = typeof req.body?.severity === 'string' ? req.body.severity : 'medium';

    if (title.length < 5 || title.length > 160) {
      res.status(400).json({ error: 'Incident title must be between 5 and 160 characters.' });
      return;
    }
    if (!VALID_CHANNELS.has(channelRaw as IncidentRecord['channel'])) {
      res.status(400).json({ error: 'Invalid incident vector channel.' });
      return;
    }
    if (indicatorRef.length < 3 || indicatorRef.length > 500) {
      res.status(400).json({ error: 'Provide the affected URL, sender, or filename (3-500 chars).' });
      return;
    }
    if (description.length < 10 || description.length > 3000) {
      res.status(400).json({ error: 'Provide incident summary details (10-3000 chars).' });
      return;
    }

    const severity: ThreatSeverity = VALID_SEVERITIES.has(severityRaw as ThreatSeverity)
      ? (severityRaw as ThreatSeverity)
      : 'medium';

    const now = new Date().toISOString();
    const incident = IncidentModel.create({
      id: `inc-${crypto.randomUUID().slice(0, 8)}`,
      userId: req.authUser!.sub,
      reporterName: req.authUser!.name,
      reporterEmail: req.authUser!.email,
      title,
      channel: channelRaw as IncidentRecord['channel'],
      indicatorRef,
      description,
      severity,
      status: 'open',
      timeline: [
        {
          id: `tl-${crypto.randomUUID().slice(0, 8)}`,
          actorName: req.authUser!.name,
          actorRole: req.authUser!.role,
          note: 'Incident opened and queued for Security Analyst review.',
          createdAt: now
        }
      ],
      createdAt: now,
      updatedAt: now
    });

    NotificationModel.create({
      id: `ntf-${crypto.randomUUID()}`,
      userId: req.authUser!.sub,
      title: `Incident Case ${incident.id.toUpperCase()} Opened`,
      message: `Your incident "${incident.title}" has been logged and assigned to the Security Analyst triage queue.`,
      category: 'incident',
      readBy: [],
      createdAt: now
    });

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'INCIDENT_OPENED',
      targetType: 'incident',
      targetId: incident.id,
      outcome: 'success',
      details: `Opened ${incident.severity} severity incident (${incident.channel}).`
    });

    res.status(201).json({ incident });
  },

  addIncidentNote(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const note = typeof req.body?.note === 'string' ? req.body.note.trim() : '';
    if (note.length < 2 || note.length > 1000) {
      res.status(400).json({ error: 'Note must be between 2 and 1,000 characters.' });
      return;
    }

    const existing = IncidentModel.findById(id);
    if (!existing) {
      res.status(404).json({ error: 'Incident case not found.' });
      return;
    }
    const isPrivileged = req.authUser!.role === 'analyst' || req.authUser!.role === 'admin';
    if (existing.userId !== req.authUser!.sub && !isPrivileged) {
      res.status(403).json({ error: 'You do not have permission to comment on this incident.' });
      return;
    }

    const updated = IncidentModel.updateById(id, (inc) => {
      inc.timeline.push({
        id: `tl-${crypto.randomUUID().slice(0, 8)}`,
        actorName: req.authUser!.name,
        actorRole: req.authUser!.role,
        note,
        createdAt: new Date().toISOString()
      });
    });

    res.json({ incident: updated });
  },

  // Notification System
  getMyNotifications(req: AuthenticatedRequest, res: Response): void {
    const notifications = NotificationModel.findForUser(req.authUser!.sub).map((n) => ({
      ...n,
      isRead: n.readBy.includes(req.authUser!.sub)
    }));
    res.json({ notifications });
  },

  markNotificationRead(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const ok = NotificationModel.markRead(id, req.authUser!.sub);
    if (!ok) {
      res.status(404).json({ error: 'Notification not found.' });
      return;
    }
    res.json({ ok: true });
  },

  markAllNotificationsRead(req: AuthenticatedRequest, res: Response): void {
    NotificationModel.markAllRead(req.authUser!.sub);
    res.json({ ok: true });
  }
};
