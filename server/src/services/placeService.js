import { Place } from '../models/Place.js';
import { Pathway } from '../models/Pathway.js';
import { invalidateGraphCache } from './graphService.js';
import { ApiError } from '../utils/ApiError.js';

export async function listPlaces() {
  return Place.find().sort({ name: 1 }).lean();
}

export async function getPlaceById(id) {
  const place = await Place.findById(id).lean();
  if (!place) {
    throw new ApiError(404, 'PLACE_NOT_FOUND', 'Campus place not found.');
  }
  return place;
}

function normalizePlacePayload(payload) {
  const coordinates = payload.location?.coordinates
    ? payload.location.coordinates
    : [Number(payload.longitude), Number(payload.latitude)];

  const accessibility = payload.accessibility || {
    stepFreeEntrance: Boolean(payload.stepFreeEntrance),
    hasLift: Boolean(payload.hasLift),
    accessibleToilet: Boolean(payload.accessibleToilet),
    doorWidthCm: payload.doorWidthCm ?? null,
    notes: payload.notes || '',
  };

  return {
    name: payload.name,
    description: payload.description || '',
    code: String(payload.code).trim().toUpperCase(),
    type: payload.type,
    isSearchable: payload.isSearchable !== undefined ? Boolean(payload.isSearchable) : true,
    isDemoCoordinate: Boolean(payload.isDemoCoordinate),
    isVerifiedSurvey: Boolean(payload.isVerifiedSurvey),
    location: {
      type: 'Point',
      coordinates,
    },
    accessibility,
  };
}

export async function createPlace(payload) {
  const data = normalizePlacePayload(payload);
  const created = await Place.create(data);
  invalidateGraphCache();
  return created.toJSON();
}

export async function updatePlace(id, payload) {
  const existing = await Place.findById(id);
  if (!existing) {
    throw new ApiError(404, 'PLACE_NOT_FOUND', 'Campus place not found.');
  }

  if (payload.name !== undefined) existing.name = payload.name;
  if (payload.description !== undefined) existing.description = payload.description;
  if (payload.code !== undefined) existing.code = String(payload.code).trim().toUpperCase();
  if (payload.type !== undefined) existing.type = payload.type;
  if (payload.isSearchable !== undefined) existing.isSearchable = Boolean(payload.isSearchable);

  if (payload.location?.coordinates) {
    existing.location = { type: 'Point', coordinates: payload.location.coordinates };
  } else if (payload.latitude !== undefined && payload.longitude !== undefined) {
    existing.location = {
      type: 'Point',
      coordinates: [Number(payload.longitude), Number(payload.latitude)],
    };
  }

  const acc = payload.accessibility || {};
  existing.accessibility = {
    stepFreeEntrance:
      acc.stepFreeEntrance ??
      (payload.stepFreeEntrance !== undefined
        ? Boolean(payload.stepFreeEntrance)
        : existing.accessibility?.stepFreeEntrance),
    hasLift:
      acc.hasLift ??
      (payload.hasLift !== undefined ? Boolean(payload.hasLift) : existing.accessibility?.hasLift),
    accessibleToilet:
      acc.accessibleToilet ??
      (payload.accessibleToilet !== undefined
        ? Boolean(payload.accessibleToilet)
        : existing.accessibility?.accessibleToilet),
    doorWidthCm: acc.doorWidthCm ?? existing.accessibility?.doorWidthCm ?? null,
    notes: acc.notes ?? payload.notes ?? existing.accessibility?.notes ?? '',
  };

  await existing.save();
  invalidateGraphCache();
  return existing.toJSON();
}

export async function deletePlace(id) {
  const existing = await Place.findById(id);
  if (!existing) {
    throw new ApiError(404, 'PLACE_NOT_FOUND', 'Campus place not found.');
  }

  const connectedCount = await Pathway.countDocuments({ $or: [{ from: id }, { to: id }] });
  if (connectedCount > 0) {
    throw new ApiError(
      409,
      'PLACE_IN_USE',
      `Cannot delete "${existing.name}" while ${connectedCount} pathway(s) connect to it. Remove or update those pathways first.`
    );
  }

  await Place.deleteOne({ _id: id });
  invalidateGraphCache();
  return { deleted: true, id };
}
