import { Router } from 'express';
import {
  createIncident,
  deleteIncident,
  getAllIncidents,
  getIncidentById,
  getIncidentsByDistrict,
  getIncidentsBySeverity,
  rejectIncident,
  updateIncident,
  updateIncidentStatus,
  verifyIncident,
} from '../controllers/incidentController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { uploadIncidentPhotos } from '../middleware/uploadMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  createIncidentSchema,
  rejectIncidentSchema,
  updateIncidentSchema,
  updateIncidentStatusSchema,
} from '../utils/validators.js';

const router = Router();

router.use(authenticate);

// Citizen or Organisation can view incidents & filter by severity or district
router.get('/', getAllIncidents);
router.get('/severity/:severity', getIncidentsBySeverity);
router.get('/district/:district', getIncidentsByDistrict);
router.get('/:id', getIncidentById);

// Citizen (or org) can submit an incident report with optional photo uploads (max 5)
router.post(
  '/',
  authorizeRoles('citizen', 'organisation'),
  uploadIncidentPhotos,
  validateBody(createIncidentSchema),
  createIncident,
);

router.put('/:id', validateBody(updateIncidentSchema), updateIncident);
router.delete('/:id', deleteIncident);

// Only authorised organisation users can verify, reject, or change incident status
router.patch('/:id/verify', authorizeRoles('organisation'), verifyIncident);
router.patch(
  '/:id/reject',
  authorizeRoles('organisation'),
  validateBody(rejectIncidentSchema),
  rejectIncident,
);
router.patch(
  '/:id/status',
  authorizeRoles('organisation'),
  validateBody(updateIncidentStatusSchema),
  updateIncidentStatus,
);

export default router;
