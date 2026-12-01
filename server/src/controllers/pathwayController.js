import * as pathwayService from '../services/pathwayService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getPathways = asyncHandler(async (_req, res) => {
  const pathways = await pathwayService.listPathways();
  res.status(200).json({
    success: true,
    data: pathways,
  });
});

export const getPathway = asyncHandler(async (req, res) => {
  const pathway = await pathwayService.getPathwayById(req.params.id);
  res.status(200).json({
    success: true,
    data: pathway,
  });
});
