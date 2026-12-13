import { Router } from 'express';
import { getAnalyticsDashboard } from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = Router();

router.use(authenticate, authorizeRoles('organisation'));
router.get('/', getAnalyticsDashboard);

export default router;
