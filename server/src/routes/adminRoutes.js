import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { authMiddleware } from '../middleware/authMiddleware.js';
import { adminMiddleware } from '../middleware/adminMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import {
  adminUpdateReportSchema,
  createPathwaySchema,
  createPlaceSchema,
  updatePathwaySchema,
  updatePlaceSchema,
} from '../validators/adminValidators.js';

const router = Router();

router.use(authMiddleware, adminMiddleware);

router.get('/stats', adminController.getStats);
router.get('/reports', adminController.getReportsQueue);
router.patch(
  '/reports/:id',
  validate(adminUpdateReportSchema),
  adminController.updateReportStatus
);
router.put(
  '/reports/:id',
  validate(adminUpdateReportSchema),
  adminController.updateReportStatus
);

router.post('/places', validate(createPlaceSchema), adminController.createPlace);
router.put('/places/:id', validate(updatePlaceSchema), adminController.updatePlace);
router.delete('/places/:id', adminController.deletePlace);

router.post('/pathways', validate(createPathwaySchema), adminController.createPathway);
router.put('/pathways/:id', validate(updatePathwaySchema), adminController.updatePathway);
router.delete('/pathways/:id', adminController.deletePathway);

export default router;
