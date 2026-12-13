import { Router } from 'express';
import {
  getOrganisationById,
  listOrganisations,
} from '../controllers/organisationController.js';
import { authenticate } from '../middleware/authMiddleware.js';

const router = Router();

router.use(authenticate);
router.get('/', listOrganisations);
router.get('/:id', getOrganisationById);

export default router;
