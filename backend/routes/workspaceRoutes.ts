import { Router } from 'express';
import { workspaceController } from '../controllers/workspaceController.ts';
import { requireAuth } from '../middleware/authMiddleware.ts';

const router = Router();

// Public Learning Centre & Threat Intelligence feeds
router.get('/learning', workspaceController.getLearningModules);
router.get('/threat-intel', workspaceController.getThreatIntelFeed);

// Protected User / Analyst / Admin Workspace endpoints
router.get('/evidence', requireAuth, workspaceController.getMyEvidence);
router.post('/evidence', requireAuth, workspaceController.createEvidence);
router.delete('/evidence/:id', requireAuth, workspaceController.deleteEvidence);

router.get('/incidents', requireAuth, workspaceController.getMyIncidents);
router.post('/incidents', requireAuth, workspaceController.createIncident);
router.post('/incidents/:id/notes', requireAuth, workspaceController.addIncidentNote);

router.get('/notifications', requireAuth, workspaceController.getMyNotifications);
router.patch('/notifications/read-all', requireAuth, workspaceController.markAllNotificationsRead);
router.patch('/notifications/:id/read', requireAuth, workspaceController.markNotificationRead);

export default router;
