import * as statsService from '../services/statsService.js';
import * as reportService from '../services/reportService.js';
import * as placeService from '../services/placeService.js';
import * as pathwayService from '../services/pathwayService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const getStats = asyncHandler(async (_req, res) => {
  const stats = await statsService.getAdminStats();
  res.status(200).json({
    success: true,
    data: stats,
  });
});

export const getReportsQueue = asyncHandler(async (req, res) => {
  const reports = await reportService.listReports(req.query, req.user._id);
  res.status(200).json({
    success: true,
    data: reports,
  });
});

export const updateReportStatus = asyncHandler(async (req, res) => {
  const updated = await reportService.adminUpdateReportStatus(
    req.params.id,
    req.user,
    req.body
  );
  res.status(200).json({
    success: true,
    data: updated,
  });
});

export const createPlace = asyncHandler(async (req, res) => {
  const place = await placeService.createPlace(req.body);
  res.status(201).json({
    success: true,
    data: place,
  });
});

export const updatePlace = asyncHandler(async (req, res) => {
  const place = await placeService.updatePlace(req.params.id, req.body);
  res.status(200).json({
    success: true,
    data: place,
  });
});

export const deletePlace = asyncHandler(async (req, res) => {
  const result = await placeService.deletePlace(req.params.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});

export const createPathway = asyncHandler(async (req, res) => {
  const pathway = await pathwayService.createPathway(req.body);
  res.status(201).json({
    success: true,
    data: pathway,
  });
});

export const updatePathway = asyncHandler(async (req, res) => {
  const pathway = await pathwayService.updatePathway(req.params.id, req.body);
  res.status(200).json({
    success: true,
    data: pathway,
  });
});

export const deletePathway = asyncHandler(async (req, res) => {
  const result = await pathwayService.deletePathway(req.params.id);
  res.status(200).json({
    success: true,
    data: result,
  });
});
