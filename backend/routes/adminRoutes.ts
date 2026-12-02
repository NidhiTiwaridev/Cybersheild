import { Router } from 'express';
import { adminController } from '../controllers/adminController.ts';
import { requireAdmin, requireAuth } from '../middleware/authMiddleware.ts';

const router = Router();

router.use(requireAuth, requireAdmin);

router.get('/overview', adminController.getOverview);
router.get('/scans', adminController.getAllScans);
router.get('/reports', adminController.getAllReports);
router.patch('/reports/:id', adminController.updateReport);

router.get('/users', adminController.getAllUsers);
router.post('/users', adminController.createUser);
router.patch('/users/:id', adminController.updateUser);

router.post('/advisories', adminController.createAdvisory);
router.delete('/advisories/:id', adminController.deleteAdvisory);

router.post('/learning', adminController.createLearningModule);
router.delete('/learning/:id', adminController.deleteLearningModule);

router.get('/audit-logs', adminController.getAuditLogs);
router.post('/notifications/broadcast', adminController.broadcastNotification);
router.get('/contacts', adminController.getContacts);

export default router;
