import {
  DISPUTE_MARGIN,
  VERIFY_NET_CONFIRMATIONS,
} from '../config/constants.js';
import { Report } from '../models/Report.js';
import { Pathway } from '../models/Pathway.js';
import { Place } from '../models/Place.js';
import { Vote } from '../models/Vote.js';
import {
  removeUploadedFileSafe,
  verifyUploadedImageMagicBytes,
} from '../middleware/uploadMiddleware.js';
import * as pathwayService from './pathwayService.js';
import { ApiError } from '../utils/ApiError.js';

function escapeRegex(str) {
  return String(str).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function attachUserVotes(reports, currentUserId) {
  if (!currentUserId || reports.length === 0) {
    return reports.map((r) => ({ ...r, userVote: null }));
  }

  const reportIds = reports.map((r) => r._id);
  const votes = await Vote.find({
    user: currentUserId,
    report: { $in: reportIds },
  }).lean();

  const voteMap = new Map(votes.map((v) => [String(v.report), v.type]));
  return reports.map((r) => ({
    ...r,
    userVote: voteMap.get(String(r._id)) || null,
  }));
}

export async function listReports(filters = {}, currentUserId = null) {
  const query = {};

  if (filters.status && filters.status !== 'all') {
    query.status = filters.status;
  }
  if (filters.category && filters.category !== 'all') {
    query.category = filters.category;
  }
  if (filters.mine === true || filters.mine === 'true') {
    if (!currentUserId) {
      return [];
    }
    query.reporter = currentUserId;
  }
  if (filters.search && String(filters.search).trim()) {
    const safeRegex = new RegExp(escapeRegex(String(filters.search).trim()), 'i');
    query.$or = [
      { description: safeRegex },
      { pathwayName: safeRegex },
      { placeName: safeRegex },
      { category: safeRegex },
    ];
  }

  const reports = await Report.find(query)
    .populate('reporter', '_id name')
    .sort({ createdAt: -1 })
    .lean();

  return attachUserVotes(reports, currentUserId);
}

export async function getReportById(reportId, currentUserId = null) {
  const report = await Report.findById(reportId)
    .populate('reporter', '_id name')
    .lean();

  if (!report) {
    throw new ApiError(404, 'REPORT_NOT_FOUND', 'Barrier report could not be found.');
  }

  const [enriched] = await attachUserVotes([report], currentUserId);
  return enriched;
}

export async function createReport(user, data, file) {
  let photoPath = null;
  let photoUrl = null;

  if (file) {
    const validMagic = verifyUploadedImageMagicBytes(file.path, file.mimetype);
    if (!validMagic) {
      removeUploadedFileSafe(file.path);
      throw new ApiError(
        400,
        'INVALID_FILE_CONTENT',
        'Uploaded file content does not match an allowed JPEG, PNG, or WebP image.'
      );
    }
    photoPath = file.path;
    photoUrl = `/uploads/${file.filename}`;
  }

  try {
    let pathwayName = null;
    let placeName = null;

    if (data.pathwayId) {
      const pathway = await Pathway.findById(data.pathwayId).lean();
      if (!pathway) {
        throw new ApiError(404, 'PATHWAY_NOT_FOUND', 'Selected pathway was not found.');
      }
      pathwayName = pathway.name;
    }

    if (data.placeId) {
      const place = await Place.findById(data.placeId).lean();
      if (!place) {
        throw new ApiError(404, 'PLACE_NOT_FOUND', 'Selected campus place was not found.');
      }
      placeName = place.name;
    }

    const report = await Report.create({
      reporter: user._id,
      pathwayId: data.pathwayId || null,
      pathwayName,
      placeId: data.placeId || null,
      placeName,
      location: {
        type: 'Point',
        coordinates: [Number(data.longitude), Number(data.latitude)],
      },
      category: data.category,
      description: String(data.description).trim(),
      photoPath,
      photoUrl,
      status: 'pending',
      confirmCount: 0,
      disputeCount: 0,
      timeline: [
        {
          action: 'Report submitted',
          actor: user.name,
          timestamp: new Date(),
          note: 'Saved with pending status. Does not alter routing until verified.',
        },
      ],
    });

    const populated = await Report.findById(report._id)
      .populate('reporter', '_id name')
      .lean();
    return { ...populated, userVote: null };
  } catch (err) {
    if (photoPath) {
      removeUploadedFileSafe(photoPath);
    }
    throw err;
  }
}

/**
 * Evaluate community verification policy after a vote update.
 * - Pending/disputed reports verify when (confirmCount - disputeCount) >= VERIFY_NET_CONFIRMATIONS.
 * - Pending reports become disputed when (disputeCount - confirmCount) >= DISPUTE_MARGIN.
 * - Newly verified reports block their associated pathway and invalidate the graph cache.
 */
export async function evaluateThreshold(reportDoc) {
  if (!reportDoc) return null;

  const netConfirm = (reportDoc.confirmCount || 0) - (reportDoc.disputeCount || 0);
  const netDispute = (reportDoc.disputeCount || 0) - (reportDoc.confirmCount || 0);

  if (
    (reportDoc.status === 'pending' || reportDoc.status === 'disputed') &&
    netConfirm >= VERIFY_NET_CONFIRMATIONS
  ) {
    const updated = await Report.findOneAndUpdate(
      { _id: reportDoc._id, status: { $in: ['pending', 'disputed'] } },
      {
        $set: { status: 'verified' },
        $push: {
          timeline: {
            action: 'Verified via community threshold',
            actor: 'System',
            timestamp: new Date(),
            note: `Net confirmations reached ${netConfirm} (threshold: ${VERIFY_NET_CONFIRMATIONS}).${
              reportDoc.pathwayId ? ' Associated pathway marked blocked.' : ''
            }`,
          },
        },
      },
      { new: true }
    );

    if (updated?.pathwayId) {
      await pathwayService.blockPathway(updated.pathwayId, updated._id);
    }
    return updated || reportDoc;
  }

  if (reportDoc.status === 'pending' && netDispute >= DISPUTE_MARGIN) {
    const updated = await Report.findOneAndUpdate(
      { _id: reportDoc._id, status: 'pending' },
      {
        $set: { status: 'disputed' },
        $push: {
          timeline: {
            action: 'Marked disputed',
            actor: 'System',
            timestamp: new Date(),
            note: `Dispute margin reached ${netDispute} (threshold: ${DISPUTE_MARGIN}). Queued for administrator review.`,
          },
        },
      },
      { new: true }
    );
    return updated || reportDoc;
  }

  return reportDoc;
}

export async function adminUpdateReportStatus(reportId, adminUser, { status, adminNote }) {
  const report = await Report.findById(reportId);
  if (!report) {
    throw new ApiError(404, 'REPORT_NOT_FOUND', 'Barrier report could not be found.');
  }

  const prevStatus = report.status;
  report.status = status;
  if (adminNote !== undefined) {
    report.adminNote = String(adminNote).trim();
  }

  if (status === 'resolved') {
    report.resolvedBy = adminUser._id;
    report.resolvedAt = new Date();
  }

  report.timeline.push({
    action: `Marked ${status} by administrator`,
    actor: adminUser.name,
    timestamp: new Date(),
    note:
      report.adminNote ||
      `Status updated from ${prevStatus} to ${status}.`,
  });

  await report.save();

  if (report.pathwayId) {
    if (status === 'verified') {
      await pathwayService.blockPathway(report.pathwayId, report._id);
    } else if (status === 'resolved' || status === 'rejected' || prevStatus === 'verified') {
      await pathwayService.reopenPathwayIfClear(report.pathwayId, report._id);
    }
  }

  return getReportById(report._id, adminUser._id);
}
