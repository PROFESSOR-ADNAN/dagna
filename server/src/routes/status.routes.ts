import { Router } from 'express';
import { StatusController } from '../controllers/status.controller.js';

const router = Router();

router.get('/health', StatusController.getHealthMetrics);
router.get('/badge/status', StatusController.getStatusBadge);
router.get('/badge/submissions', StatusController.getSubmissionsBadge);
router.get('/badge/user/:handle', StatusController.getUserBadge);

export const statusRouter = router;
