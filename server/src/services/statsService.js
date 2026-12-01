import { Pathway } from '../models/Pathway.js';
import { Place } from '../models/Place.js';
import { Report } from '../models/Report.js';

const CATEGORY_LABELS = {
  broken_ramp: 'Broken Ramp',
  stairs: 'Stairs or Steps',
  narrow_pathway: 'Narrow Pathway',
  blocked_pathway: 'Blocked Pathway',
  uneven_surface: 'Uneven Surface',
  blocked_path: 'Blocked Path',
  damaged_lift: 'Damaged Lift',
  steep_slope: 'Steep Slope',
  damaged_footpath: 'Damaged Footpath',
  other: 'Other Accessibility Barrier',
};

const ALL_REPORT_STATUSES = ['pending', 'verified', 'disputed', 'resolved', 'rejected'];

export async function getAdminStats() {
  const [
    statusAgg,
    categoryAgg,
    resolutionAgg,
    hotspotAgg,
    pathwayStatusAgg,
    totalPlaces,
  ] = await Promise.all([
    Report.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Report.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Report.aggregate([
      { $match: { status: 'resolved', resolvedAt: { $ne: null } } },
      {
        $project: {
          durationMs: { $subtract: ['$resolvedAt', '$createdAt'] },
        },
      },
      { $match: { durationMs: { $gte: 0 } } },
      {
        $group: {
          _id: null,
          avgMs: { $avg: '$durationMs' },
        },
      },
    ]),
    Report.aggregate([
      {
        $group: {
          _id: {
            pathwayId: '$pathwayId',
            name: {
              $ifNull: ['$pathwayName', { $ifNull: ['$placeName', 'Unassigned location'] }],
            },
          },
          reportCount: { $sum: 1 },
          activeVerifiedCount: {
            $sum: { $cond: [{ $eq: ['$status', 'verified'] }, 1, 0] },
          },
        },
      },
      { $sort: { reportCount: -1, activeVerifiedCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: 'pathways',
          localField: '_id.pathwayId',
          foreignField: '_id',
          as: 'pathwayDoc',
        },
      },
      {
        $project: {
          _id: 0,
          name: '$_id.name',
          reportCount: 1,
          activeVerifiedCount: 1,
          status: {
            $ifNull: [{ $arrayElemAt: ['$pathwayDoc.status', 0] }, 'open'],
          },
        },
      },
    ]),
    Pathway.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
    Place.countDocuments(),
  ]);

  const statusMap = Object.fromEntries(ALL_REPORT_STATUSES.map((s) => [s, 0]));
  let totalReports = 0;
  for (const row of statusAgg) {
    if (row._id && row._id in statusMap) {
      statusMap[row._id] = row.count;
    }
    totalReports += row.count;
  }

  const pathwayMap = { open: 0, blocked: 0, under_repair: 0 };
  let totalPathways = 0;
  for (const row of pathwayStatusAgg) {
    if (row._id && row._id in pathwayMap) {
      pathwayMap[row._id] = row.count;
    }
    totalPathways += row.count;
  }

  const avgMs = resolutionAgg[0]?.avgMs ?? 0;
  const averageResolutionHours = avgMs > 0 ? Number((avgMs / (1000 * 60 * 60)).toFixed(1)) : 0;

  return {
    summary: {
      totalReports,
      pendingReports: statusMap.pending,
      verifiedReports: statusMap.verified,
      disputedReports: statusMap.disputed,
      resolvedReports: statusMap.resolved,
      rejectedReports: statusMap.rejected,
      averageResolutionHours,
      totalPathways,
      openPathways: pathwayMap.open,
      blockedPathways: pathwayMap.blocked,
      underRepairPathways: pathwayMap.under_repair,
      totalPlaces,
    },
    categoryBreakdown: categoryAgg.map((row) => ({
      category: row._id,
      label: CATEGORY_LABELS[row._id] || row._id,
      count: row.count,
    })),
    statusDistribution: ALL_REPORT_STATUSES.map((status) => ({
      status,
      label: status.charAt(0).toUpperCase() + status.slice(1),
      count: statusMap[status],
    })),
    hotspots: hotspotAgg,
  };
}
