import { Router } from 'express';
import * as placeController from '../controllers/placeController.js';

const router = Router();

router.get('/', placeController.getPlaces);
router.get('/:id', placeController.getPlace);

export default router;
