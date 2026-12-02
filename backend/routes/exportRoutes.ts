import { Router } from 'express';
import { exportController } from '../controllers/exportController.ts';

const router = Router();

router.get('/export/project-zip', exportController.downloadSeparatedProjectZip);

export default router;
