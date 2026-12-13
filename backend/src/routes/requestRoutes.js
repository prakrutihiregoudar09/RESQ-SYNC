import { Router } from 'express';
import {
  assignOrganisationToRequest,
  getAllAssistanceRequests,
  getAssistanceRequestById,
  getMyAssistanceRequests,
  submitAssistanceRequest,
  trackAssistanceRequest,
  updateAssistanceRequestStatus,
} from '../controllers/requestController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  assignRequestSchema,
  createAssistanceRequestSchema,
  updateRequestStatusSchema,
} from '../utils/validators.js';

const router = Router();

router.use(authenticate);

// Citizen routes
router.post(
  '/',
  authorizeRoles('citizen'),
  validateBody(createAssistanceRequestSchema),
  submitAssistanceRequest,
);
router.get('/my', authorizeRoles('citizen'), getMyAssistanceRequests);

// Organisation route to view all requests
router.get('/', authorizeRoles('organisation'), getAllAssistanceRequests);

// Tracking & single request
router.get('/:id/track', trackAssistanceRequest);
router.get('/:id', getAssistanceRequestById);

// Organisation management actions
router.patch(
  '/:id/assign',
  authorizeRoles('organisation'),
  validateBody(assignRequestSchema),
  assignOrganisationToRequest,
);
router.patch(
  '/:id/status',
  authorizeRoles('organisation'),
  validateBody(updateRequestStatusSchema),
  updateAssistanceRequestStatus,
);

export default router;
