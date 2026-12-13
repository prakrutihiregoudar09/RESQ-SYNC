import { Router } from 'express';
import {
  assignCoordinationTask,
  createCoordinationTask,
  getCoordinationOrganisationDetails,
  getSharedAssistanceRequests,
  getTasksForOrganisation,
  listCoordinationOrganisations,
  updateCoordinationTaskStatus,
} from '../controllers/coordinationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  assignTaskSchema,
  createTaskSchema,
  updateTaskStatusSchema,
} from '../utils/validators.js';

const router = Router();

router.use(authenticate, authorizeRoles('organisation'));

router.get('/organisations', listCoordinationOrganisations);
router.get('/organisations/:id', getCoordinationOrganisationDetails);

router.get('/tasks', getTasksForOrganisation);
router.get('/tasks/organisation/:organisationId', getTasksForOrganisation);
router.post('/tasks', validateBody(createTaskSchema), createCoordinationTask);
router.patch(
  '/tasks/:id/assign',
  validateBody(assignTaskSchema),
  assignCoordinationTask,
);
router.patch(
  '/tasks/:id/status',
  validateBody(updateTaskStatusSchema),
  updateCoordinationTaskStatus,
);

router.get('/shared-requests', getSharedAssistanceRequests);

export default router;
