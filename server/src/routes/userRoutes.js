import { Router } from 'express';
import * as userController from '../controllers/userController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { updateProfileSchema } from '../validators/authValidators.js';

const router = Router();

router.get('/me', authMiddleware, userController.getMe);
router.put(
  '/me/profile',
  authMiddleware,
  validate(updateProfileSchema),
  userController.updateMyProfile
);

export default router;
