import * as placeService from '../services/placeService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPlaces = asyncHandler(async (_req, res) => {
  const places = await placeService.listPlaces();
  res.status(200).json({
    success: true,
    data: places,
  });
});

export const getPlace = asyncHandler(async (req, res) => {
  const place = await placeService.getPlaceById(req.params.id);
  res.status(200).json({
    success: true,
    data: place,
  });
});
