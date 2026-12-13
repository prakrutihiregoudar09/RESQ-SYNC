import { Router } from 'express';
import {
  getMyUserRecord,
  updateMyUserRecord,
} from '../controllers/userController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { updateProfileSchema } from '../utils/validators.js';

const router = Router();

router.use(authenticate);
router.get('/me', getMyUserRecord);
router.put('/me', validateBody(updateProfileSchema), updateMyUserRecord);

export default router;
