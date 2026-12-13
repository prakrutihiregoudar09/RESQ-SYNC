import { Router } from 'express';
import { calculateReachability } from '../controllers/reachabilityController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { reachabilitySchema } from '../utils/validators.js';

const router = Router();

router.use(authenticate, authorizeRoles('organisation'));
router.post('/calculate', validateBody(reachabilitySchema), calculateReachability);

export default router;
