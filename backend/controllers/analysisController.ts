import crypto from 'crypto';
import type { Response } from 'express';
import type { AuthenticatedRequest } from '../middleware/authMiddleware.ts';
import { ScanModel } from '../models/store.ts';
import {
  analyzePhishingMessage,
  analyzeSafeFileIntake,
  analyzeUrlAndDomain
} from '../services/securityAnalyzers.ts';

const MAX_FILE_BYTES = 5 * 1024 * 1024;

export const analysisController = {
  async analyzeUrl(req: AuthenticatedRequest, res: Response): Promise<void> {
    const url = typeof req.body?.url === 'string' ? req.body.url.trim() : '';
    if (!url || url.length > 2048) {
      res.status(400).json({ error: 'Please enter a valid URL or domain name (up to 2048 characters).' });
      return;
    }

    try {
      const result = await analyzeUrlAndDomain(url);
      const record = ScanModel.create({
        id: `scn-${crypto.randomUUID()}`,
        userId: req.authUser?.sub ?? null,
        userEmail: req.authUser?.email ?? null,
        type: 'url',
        targetPreview: result.targetPreview,
        riskScore: result.riskScore,
        verdict: result.verdict,
        summary: result.summary,
        indicators: result.indicators,
        metadata: result.metadata,
        createdAt: new Date().toISOString()
      });

      res.json({ scan: record });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to analyze URL.';
      res.status(400).json({ error: message });
    }
  },

  async analyzeMessage(req: AuthenticatedRequest, res: Response): Promise<void> {
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const sender = typeof req.body?.sender === 'string' ? req.body.sender.trim().slice(0, 200) : '';

    if (text.length < 10 || text.length > 10000) {
      res.status(400).json({ error: 'Message content must be between 10 and 10,000 characters.' });
      return;
    }

    const result = await analyzePhishingMessage(text, sender);
    const record = ScanModel.create({
      id: `scn-${crypto.randomUUID()}`,
      userId: req.authUser?.sub ?? null,
      userEmail: req.authUser?.email ?? null,
      type: 'message',
      targetPreview: result.targetPreview,
      riskScore: result.riskScore,
      verdict: result.verdict,
      summary: result.summary,
      indicators: result.indicators,
      metadata: result.metadata,
      createdAt: new Date().toISOString()
    });

    res.json({ scan: record });
  },

  analyzeFile(req: AuthenticatedRequest, res: Response): void {
    const fileName = typeof req.body?.fileName === 'string' ? req.body.fileName.trim() : '';
    const mimeType =
      typeof req.body?.mimeType === 'string'
        ? req.body.mimeType.trim().slice(0, 120)
        : 'application/octet-stream';
    const base64Content = typeof req.body?.base64Content === 'string' ? req.body.base64Content : '';

    if (!fileName || !base64Content) {
      res.status(400).json({ error: 'File name and file payload are required for intake inspection.' });
      return;
    }

    const cleanBase64 = base64Content.includes(',') ? base64Content.split(',')[1] : base64Content;
    const approxBytes = Math.ceil((cleanBase64.length * 3) / 4);
    if (approxBytes > MAX_FILE_BYTES) {
      res.status(413).json({ error: 'File exceeds the 5 MB safe intake size limit.' });
      return;
    }

    const buffer = Buffer.from(cleanBase64, 'base64');
    if (buffer.length === 0) {
      res.status(400).json({ error: 'Uploaded file payload is empty or unreadable.' });
      return;
    }

    const result = analyzeSafeFileIntake(fileName, mimeType, buffer);
    const record = ScanModel.create({
      id: `scn-${crypto.randomUUID()}`,
      userId: req.authUser?.sub ?? null,
      userEmail: req.authUser?.email ?? null,
      type: 'file',
      targetPreview: result.targetPreview,
      riskScore: result.riskScore,
      verdict: result.verdict,
      summary: result.summary,
      indicators: result.indicators,
      metadata: result.metadata,
      createdAt: new Date().toISOString()
    });

    res.json({ scan: record });
  },

  getMyScans(req: AuthenticatedRequest, res: Response): void {
    res.json({ scans: ScanModel.findByUserId(req.authUser!.sub) });
  },

  deleteScan(req: AuthenticatedRequest, res: Response): void {
    const id = String(req.params.id || '');
    const outcome = ScanModel.deleteWithAuth(
      id,
      req.authUser!.sub,
      req.authUser!.role === 'admin'
    );
    if (outcome === 'not_found') {
      res.status(404).json({ error: 'Scan record not found.' });
      return;
    }
    if (outcome === 'forbidden') {
      res.status(403).json({ error: 'You do not have permission to delete this scan.' });
      return;
    }
    res.json({ deleted: true });
  }
};
