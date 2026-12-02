import { Router } from 'express';
import { communityController } from '../controllers/communityController.ts';
import { requireAuth } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/advisories', communityController.getAdvisories);
router.get('/advisories/:slug', communityController.getAdvisoryBySlug);
router.get('/scam-feed', communityController.getScamFeed);
router.post('/reports', requireAuth, communityController.submitReport);
router.get('/reports/mine', requireAuth, communityController.getMyReports);
router.post('/contact', communityController.submitContact);
router.post('/subscribe', communityController.subscribeNewsletter);

export default router;
