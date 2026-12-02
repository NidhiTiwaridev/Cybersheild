import { Router } from 'express';
import { analystController } from '../controllers/analystController.ts';
import { requireAnalystOrAdmin, requireAuth } from '../middleware/authMiddleware.ts';

const router = Router();

router.use(requireAuth, requireAnalystOrAdmin);

router.get('/overview', analystController.getOverview);
router.get('/incidents', analystController.getIncidents);
router.patch('/incidents/:id', analystController.updateIncident);

router.get('/reports', analystController.getReports);
router.patch('/reports/:id', analystController.triageReport);

router.get('/evidence', analystController.getEvidenceVault);
router.patch('/evidence/:id/verify', analystController.verifyEvidence);

router.get('/threat-intel', analystController.getThreatIntel);
router.post('/threat-intel', analystController.createThreatIntel);
router.delete('/threat-intel/:id', analystController.deleteThreatIntel);

router.get('/analysis-reports', analystController.getAnalysisReports);

export default router;
