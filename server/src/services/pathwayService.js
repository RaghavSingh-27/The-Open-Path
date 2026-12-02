import { Pathway } from '../models/Pathway.js';
import { Place } from '../models/Place.js';
import { Report } from '../models/Report.js';
import { invalidateGraphCache } from './graphService.js';
import { lineStringLengthMeters } from '../utils/haversine.js';
import { ApiError } from '../utils/ApiError.js';

export async function listPathways() {
  return Pathway.find().sort({ name: 1 }).lean();
}

export async function getPathwayById(id) {
  const pathway = await Pathway.findById(id).lean();
  if (!pathway) {
    throw new ApiError(404, 'PATHWAY_NOT_FOUND', 'Campus pathway not found.');
  }
  return pathway;
}

export async function blockPathway(pathwayId, reportId) {
  if (!pathwayId) return null;
  const updated = await Pathway.findByIdAndUpdate(
    pathwayId,
    {
      $addToSet: { activeBlockingReports: reportId },
      $set: { status: 'blocked' },
    },
    { new: true }
  );
  invalidateGraphCache();
  return updated;
}

export async function reopenPathwayIfClear(pathwayId, resolvedReportId) {
  if (!pathwayId) return null;

  const existing = await Pathway.findById(pathwayId);
  if (!existing) return null;

  const wasBlocking = existing.activeBlockingReports.some(
    (id) => String(id) === String(resolvedReportId)
  );

  const updated = await Pathway.findByIdAndUpdate(
    pathwayId,
    {
      $pull: { activeBlockingReports: resolvedReportId },
    },
    { new: true }
  );

  if (!updated) return null;

  if (wasBlocking) {
    const otherVerifiedReports = await Report.countDocuments({
      _id: { $ne: resolvedReportId },
      pathwayId,
      status: 'verified',
    });

    if ((updated.activeBlockingReports?.length || 0) === 0 && otherVerifiedReports === 0) {
      updated.status = 'open';
      await updated.save();
    }
  }

  invalidateGraphCache();
  return updated;
}

export async function createPathway(payload) {
  if (String(payload.from) === String(payload.to)) {
    throw new ApiError(400, 'INVALID_PATHWAY', 'Starting place and ending place must differ.');
  }

  const [fromPlace, toPlace] = await Promise.all([
    Place.findById(payload.from).lean(),
    Place.findById(payload.to).lean(),
  ]);
  if (!fromPlace || !toPlace) {
    throw new ApiError(404, 'PLACE_NOT_FOUND', 'Both starting and ending places must exist.');
  }

  const geometry = payload.geometry?.coordinates?.length >= 2
    ? { type: 'LineString', coordinates: payload.geometry.coordinates }
    : {
        type: 'LineString',
        coordinates: [fromPlace.location.coordinates, toPlace.location.coordinates],
      };

  const lengthM =
    payload.lengthM !== undefined
      ? Number(payload.lengthM)
      : Math.max(1, lineStringLengthMeters(geometry.coordinates));

  const derivedType =
    payload.type ||
    (payload.hasStairs ? 'steps' : payload.hasLift ? 'lift' : payload.hasRamp ? 'ramp' : 'walkway');

  const created = await Pathway.create({
    name: payload.name,
    from: payload.from,
    to: payload.to,
    bidirectional: payload.bidirectional !== undefined ? Boolean(payload.bidirectional) : true,
    lengthM,
    geometry,
    hasStairs: Boolean(payload.hasStairs),
    stairCount: payload.hasStairs ? Number(payload.stairCount || 10) : 0,
    hasRamp: Boolean(payload.hasRamp),
    hasLift: Boolean(payload.hasLift),
    slopePercent: Number(payload.slopePercent ?? 0),
    widthM: Number(payload.widthM ?? 1.8),
    surface: payload.surface || 'paved_concrete',
    type: derivedType,
    status: payload.status || 'open',
  });

  invalidateGraphCache();
  return created.toJSON();
}

export async function updatePathway(id, payload) {
  const existing = await Pathway.findById(id);
  if (!existing) {
    throw new ApiError(404, 'PATHWAY_NOT_FOUND', 'Campus pathway not found.');
  }

  const nextFrom = payload.from || existing.from;
  const nextTo = payload.to || existing.to;
  if (String(nextFrom) === String(nextTo)) {
    throw new ApiError(400, 'INVALID_PATHWAY', 'Starting place and ending place must differ.');
  }

  if (payload.from || payload.to) {
    const [fromPlace, toPlace] = await Promise.all([
      Place.findById(nextFrom).lean(),
      Place.findById(nextTo).lean(),
    ]);
    if (!fromPlace || !toPlace) {
      throw new ApiError(404, 'PLACE_NOT_FOUND', 'Both starting and ending places must exist.');
    }
    if (!payload.geometry) {
      existing.geometry = {
        type: 'LineString',
        coordinates: [fromPlace.location.coordinates, toPlace.location.coordinates],
      };
    }
    existing.from = nextFrom;
    existing.to = nextTo;
  }

  const fields = [
    'name',
    'bidirectional',
    'lengthM',
    'hasStairs',
    'stairCount',
    'hasRamp',
    'hasLift',
    'slopePercent',
    'widthM',
    'surface',
    'type',
    'status',
  ];
  for (const field of fields) {
    if (payload[field] !== undefined) {
      existing[field] = payload[field];
    }
  }
  if (payload.geometry?.coordinates?.length >= 2) {
    existing.geometry = { type: 'LineString', coordinates: payload.geometry.coordinates };
  }

  await existing.save();
  invalidateGraphCache();
  return existing.toJSON();
}

export async function deletePathway(id) {
  const existing = await Pathway.findById(id);
  if (!existing) {
    throw new ApiError(404, 'PATHWAY_NOT_FOUND', 'Campus pathway not found.');
  }
  await Pathway.deleteOne({ _id: id });
  invalidateGraphCache();
  return { deleted: true, id };
}
