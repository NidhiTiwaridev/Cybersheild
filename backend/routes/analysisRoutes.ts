import { Router } from 'express';
import { analysisController } from '../controllers/analysisController.ts';
import { optionalAuth, requireAuth } from '../middleware/authMiddleware.ts';

const router = Router();

router.post('/analyze/url', optionalAuth, analysisController.analyzeUrl);
router.post('/analyze/message', optionalAuth, analysisController.analyzeMessage);
router.post('/analyze/file', optionalAuth, analysisController.analyzeFile);
router.get('/scans/mine', requireAuth, analysisController.getMyScans);
router.delete('/scans/:id', requireAuth, analysisController.deleteScan);

export default router;
