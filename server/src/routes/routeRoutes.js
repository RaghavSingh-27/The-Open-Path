import { Router } from 'express';
import * as routeController from '../controllers/routeController.js';
import { optionalAuthMiddleware } from '../middleware/authMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { routeRequestSchema } from '../validators/routeValidators.js';

const router = Router();

router.post('/', optionalAuthMiddleware, validate(routeRequestSchema), routeController.calculateRoute);

export default router;
