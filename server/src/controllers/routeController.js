import * as routingService from '../services/routingService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const calculateRoute = asyncHandler(async (req, res) => {
  const result = await routingService.findAccessibleRoute({
    fromId: req.body.fromId,
    toId: req.body.toId,
    fromCoords: req.body.fromCoords,
    toCoords: req.body.toCoords,
    profile: req.body.profile,
    userProfile: req.user?.profile,
  });

  res.status(200).json({
    success: true,
    data: result,
  });
});
