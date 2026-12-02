import * as reportService from '../services/reportService.js';
import * as voteService from '../services/voteService.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const listReports = asyncHandler(async (req, res) => {
  const reports = await reportService.listReports(req.query, req.user?._id || null);
  res.status(200).json({
    success: true,
    data: reports,
  });
});

export const getReport = asyncHandler(async (req, res) => {
  const report = await reportService.getReportById(req.params.id, req.user?._id || null);
  res.status(200).json({
    success: true,
    data: report,
  });
});

export const createReport = asyncHandler(async (req, res) => {
  const created = await reportService.createReport(req.user, req.body, req.file);
  res.status(201).json({
    success: true,
    data: created,
  });
});

export const voteOnReport = asyncHandler(async (req, res) => {
  const updated = await voteService.castVote(req.user._id, req.params.id, req.body.type);
  res.status(200).json({
    success: true,
    data: updated,
  });
});
