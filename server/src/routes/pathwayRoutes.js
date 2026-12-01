import { Router } from 'express';
import * as pathwayController from '../controllers/pathwayController.js';

const router = Router();

router.get('/', pathwayController.getPathways);
router.get('/:id', pathwayController.getPathway);

export default router;
