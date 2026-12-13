import { Router } from 'express';
import {
  getLoggedInProfile,
  loginCitizen,
  loginOrganisation,
  logoutUser,
  registerCitizen,
  registerOrganisation,
  updateLoggedInProfile,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/authMiddleware.js';
import { validateBody } from '../middleware/validateMiddleware.js';
import {
  citizenRegisterSchema,
  loginSchema,
  organisationRegisterSchema,
  updateProfileSchema,
} from '../utils/validators.js';

const router = Router();

router.post('/citizen/register', validateBody(citizenRegisterSchema), registerCitizen);
router.post('/citizen/login', validateBody(loginSchema), loginCitizen);

router.post(
  '/organisation/register',
  validateBody(organisationRegisterSchema),
  registerOrganisation,
);
router.post('/organisation/login', validateBody(loginSchema), loginOrganisation);

router.get('/profile', authenticate, getLoggedInProfile);
router.put(
  '/profile',
  authenticate,
  validateBody(updateProfileSchema),
  updateLoggedInProfile,
);
router.post('/logout', authenticate, logoutUser);

export default router;
