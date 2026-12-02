import { Router } from 'express';
import * as reportController from '../controllers/reportController.js';
import { authMiddleware, optionalAuthMiddleware } from '../middleware/authMiddleware.js';
import { uploadPhoto } from '../middleware/uploadMiddleware.js';
import { validate } from '../middleware/validationMiddleware.js';
import { createReportSchema, voteSchema } from '../validators/reportValidators.js';

const router = Router();

router.get('/', optionalAuthMiddleware, reportController.listReports);
router.post(
  '/',
  authMiddleware,
  uploadPhoto.single('photo'),
  validate(createReportSchema),
  reportController.createReport
);
router.get('/:id', optionalAuthMiddleware, reportController.getReport);
router.post('/:id/vote', authMiddleware, validate(voteSchema), reportController.voteOnReport);

export default router;
