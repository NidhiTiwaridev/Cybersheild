import { Router } from 'express';
import { authController } from '../controllers/authController.ts';
import { requireAuth } from '../middleware/authMiddleware.ts';

const router = Router();

router.get('/bootstrap-status', authController.getBootstrapStatus);
router.post('/claim-admin', authController.claimAdmin);
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', requireAuth, authController.getMe);

export default router;
