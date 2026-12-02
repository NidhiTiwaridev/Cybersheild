import crypto from 'crypto';
import type { Request, Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.ts';
import {
  AuditLogModel,
  EvidenceModel,
  IncidentModel,
  NotificationModel,
  ReportModel,
  ScanModel,
  ThreatIntelModel
} from '../models/store.ts';
import type {
  IncidentStatus,
  ReportStatus,
  ThreatIntelRecord,
  ThreatSeverity
} from '../types/models.ts';

const VALID_INCIDENT_STATUSES = new Set<IncidentStatus>([
  'open',
  'investigating',
  'contained',
  'resolved'
]);
const VALID_IOC_TYPES = new Set<ThreatIntelRecord['iocType']>([
  'domain',
  'url',
  'sha256',
  'sender',
  'pattern'
]);
const VALID_SEVERITIES = new Set<ThreatSeverity>(['low', 'medium', 'high', 'critical']);

export const analystController = {
  getOverview(_req: Request, res: Response): void {
    const incidents = IncidentModel.findAll();
    const reports = ReportModel.findAll();
    const scans = ScanModel.findAll();
    const evidence = EvidenceModel.findAll();
    const threatIntel = ThreatIntelModel.findAll();

    res.json({
      metrics: {
        openIncidents: incidents.filter((i) => i.status === 'open' || i.status === 'investigating').length,
        containedIncidents: incidents.filter((i) => i.status === 'contained').length,
        resolvedIncidents: incidents.filter((i) => i.status === 'resolved').length,
        pendingReports: reports.filter((r) => r.status === 'pending').length,
        activeIocs: threatIntel.length,
        evidenceItems: evidence.length,
        unverifiedEvidence: evidence.filter((e) => !e.verifiedByAnalyst).length,
        elevatedScans: scans.filter((s) => s.riskScore >= 45).length
      },
      recentIncidents: incidents.slice(0, 6),
      recentElevatedScans: scans.filter((s) => s.riskScore >= 45).slice(0, 6)
    });
  },

  getIncidents(_req: Request, res: Response): void {
    res.json({ incidents: IncidentModel.findAll() });
  },

  updateIncident(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const status = req.body?.status as IncidentStatus | undefined;
    const note = typeof req.body?.note === 'string' ? req.body.note.trim() : '';
    const assignToSelf = Boolean(req.body?.assignToSelf);

    if (status && !VALID_INCIDENT_STATUSES.has(status)) {
      res.status(400).json({ error: 'Invalid incident status.' });
      return;
    }

    const updated = IncidentModel.updateById(id, (inc) => {
      if (status) {
        inc.status = status;
      }
      if (assignToSelf) {
        inc.assignedAnalyst = req.authUser!.name;
      }
      if (note || status) {
        inc.timeline.push({
          id: `tl-${crypto.randomUUID().slice(0, 8)}`,
          actorName: req.authUser!.name,
          actorRole: req.authUser!.role,
          note: note || `Case status updated to ${status}.`,
          createdAt: new Date().toISOString()
        });
      }
    });

    if (!updated) {
      res.status(404).json({ error: 'Incident case not found.' });
      return;
    }

    NotificationModel.create({
      id: `ntf-${crypto.randomUUID()}`,
      userId: updated.userId,
      title: `Incident ${updated.id.toUpperCase()} Updated`,
      message: `Security Analyst ${req.authUser!.name} set status to ${updated.status.toUpperCase()}${note ? `: ${note}` : '.'}`,
      category: 'incident',
      readBy: [],
      createdAt: new Date().toISOString()
    });

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'INCIDENT_TRIAGED',
      targetType: 'incident',
      targetId: updated.id,
      outcome: 'success',
      details: `Status=${updated.status}; Assigned=${updated.assignedAnalyst || 'Unassigned'}`
    });

    res.json({ incident: updated });
  },

  getReports(_req: Request, res: Response): void {
    res.json({ reports: ReportModel.findAll() });
  },

  triageReport(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const status = req.body?.status as ReportStatus | undefined;
    const publishedToFeed =
      typeof req.body?.publishedToFeed === 'boolean' ? req.body.publishedToFeed : undefined;
    const adminNotes =
      typeof req.body?.adminNotes === 'string'
        ? req.body.adminNotes.trim().slice(0, 500)
        : undefined;
    const promoteToThreatIntel = Boolean(req.body?.promoteToThreatIntel);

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

    if (promoteToThreatIntel && updated.status === 'verified') {
      const iocType: ThreatIntelRecord['iocType'] =
        updated.category === 'phishing_url'
          ? 'url'
          : updated.category === 'malware_file'
            ? 'pattern'
            : updated.category === 'impersonation'
              ? 'sender'
              : 'pattern';

      ThreatIntelModel.create({
        id: `ioc-${crypto.randomUUID().slice(0, 8)}`,
        iocType,
        indicator: updated.indicatorValue,
        threatFamily: updated.category.replace('_', ' ').toUpperCase(),
        severity: updated.severity,
        confidence: 90,
        guidance: updated.adminNotes || updated.description,
        addedBy: req.authUser!.name,
        createdAt: new Date().toISOString()
      });
    }

    if (updated.userId !== 'system-intel') {
      NotificationModel.create({
        id: `ntf-${crypto.randomUUID()}`,
        userId: updated.userId,
        title: `Community Report ${updated.status.toUpperCase()}`,
        message: `Your scam report (${updated.indicatorValue.slice(0, 60)}) was reviewed by ${req.authUser!.name}.`,
        category: 'report',
        readBy: [],
        createdAt: new Date().toISOString()
      });
    }

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'REPORT_TRIAGED',
      targetType: 'report',
      targetId: updated.id,
      outcome: 'success',
      details: `Status=${updated.status}; Public=${updated.publishedToFeed}; PromotedIOC=${promoteToThreatIntel}`
    });

    res.json({ report: updated });
  },

  getEvidenceVault(_req: Request, res: Response): void {
    res.json({ evidence: EvidenceModel.findAll() });
  },

  verifyEvidence(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const verified = Boolean(req.body?.verified);
    const updated = EvidenceModel.toggleVerify(id, verified);
    if (!updated) {
      res.status(404).json({ error: 'Evidence item not found.' });
      return;
    }

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: verified ? 'EVIDENCE_VERIFIED' : 'EVIDENCE_UNVERIFIED',
      targetType: 'evidence',
      targetId: updated.id,
      outcome: 'success',
      details: `Analyst custody verification set to ${verified}.`
    });

    res.json({ evidence: updated });
  },

  getThreatIntel(_req: Request, res: Response): void {
    res.json({ indicators: ThreatIntelModel.findAll() });
  },

  createThreatIntel(req: AuthenticatedRequest, res: Response): void {
    const iocType = typeof req.body?.iocType === 'string' ? req.body.iocType : 'domain';
    const indicator = typeof req.body?.indicator === 'string' ? req.body.indicator.trim() : '';
    const threatFamily =
      typeof req.body?.threatFamily === 'string' ? req.body.threatFamily.trim() : '';
    const severityRaw = typeof req.body?.severity === 'string' ? req.body.severity : 'high';
    const confidenceRaw = Number(req.body?.confidence ?? 90);
    const guidance = typeof req.body?.guidance === 'string' ? req.body.guidance.trim() : '';

    if (!VALID_IOC_TYPES.has(iocType as ThreatIntelRecord['iocType'])) {
      res.status(400).json({ error: 'Invalid IOC indicator type.' });
      return;
    }
    if (indicator.length < 3 || threatFamily.length < 3 || guidance.length < 8) {
      res.status(400).json({ error: 'Indicator, threat family, and defensive guidance are required.' });
      return;
    }

    const severity: ThreatSeverity = VALID_SEVERITIES.has(severityRaw as ThreatSeverity)
      ? (severityRaw as ThreatSeverity)
      : 'high';

    const record = ThreatIntelModel.create({
      id: `ioc-${crypto.randomUUID().slice(0, 8)}`,
      iocType: iocType as ThreatIntelRecord['iocType'],
      indicator,
      threatFamily,
      severity,
      confidence: Math.min(100, Math.max(10, Number.isFinite(confidenceRaw) ? confidenceRaw : 90)),
      guidance,
      addedBy: req.authUser!.name,
      createdAt: new Date().toISOString()
    });

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'THREAT_IOC_ADDED',
      targetType: 'threat_intel',
      targetId: record.id,
      outcome: 'success',
      details: `Published ${record.iocType} IOC: ${record.indicator}`
    });

    res.status(201).json({ indicator: record });
  },

  deleteThreatIntel(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const deleted = ThreatIntelModel.deleteById(id);
    if (!deleted) {
      res.status(404).json({ error: 'Threat indicator not found.' });
      return;
    }

    AuditLogModel.record({
      actorId: req.authUser!.sub,
      actorEmail: req.authUser!.email,
      actorRole: req.authUser!.role,
      action: 'THREAT_IOC_REMOVED',
      targetType: 'threat_intel',
      targetId: id,
      outcome: 'success',
      details: 'Removed Threat Intelligence IOC entry.'
    });

    res.json({ deleted: true });
  },

  getAnalysisReports(req: Request, res: Response): void {
    const typeFilter = typeof req.query.type === 'string' ? req.query.type : 'all';
    const minScore = Number(req.query.minScore || 0);
    const query = typeof req.query.q === 'string' ? req.query.q.trim().toLowerCase() : '';

    const scans = ScanModel.findAll().filter((scan) => {
      if (typeFilter !== 'all' && scan.type !== typeFilter) return false;
      if (scan.riskScore < minScore) return false;
      if (query) {
        const hay = `${scan.targetPreview} ${scan.summary} ${scan.userEmail ?? ''}`.toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    res.json({ scans });
  }
};
