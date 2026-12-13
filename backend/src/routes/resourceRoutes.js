import { Router } from 'express';
import {
  addResource,
  deleteResource,
  getAllResources,
  getLowStockResources,
  getResourcesByOrganisation,
  updateResourceAvailability,
  updateResourceQuantity,
} from '../controllers/resourceController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  createResourceSchema,
  updateResourceAvailabilitySchema,
  updateResourceQuantitySchema,
} from '../utils/validators.js';

const router = Router();

router.use(authenticate, authorizeRoles('organisation'));

router.get('/', getAllResources);
router.get('/low-stock', getLowStockResources);
router.get('/organisation/:organisationId', getResourcesByOrganisation);
router.post('/', validateBody(createResourceSchema), addResource);
router.patch(
  '/:id/quantity',
  validateBody(updateResourceQuantitySchema),
  updateResourceQuantity,
);
router.patch(
  '/:id/availability',
  validateBody(updateResourceAvailabilitySchema),
  updateResourceAvailability,
);
router.delete('/:id', deleteResource);

export default router;
