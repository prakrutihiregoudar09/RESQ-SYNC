import { Router } from 'express';
import {
  createNotification,
  deleteNotification,
  getMyNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../controllers/notificationController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import { createNotificationSchema } from '../utils/validators.js';

const router = Router();

router.use(authenticate);

router.get('/', getMyNotifications);
router.post(
  '/',
  authorizeRoles('organisation'),
  validateBody(createNotificationSchema),
  createNotification,
);
router.patch('/read-all', markAllNotificationsRead);
router.patch('/:id/read', markNotificationRead);
router.delete('/:id', deleteNotification);

export default router;
