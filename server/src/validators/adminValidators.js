import { z } from 'zod';
import { PATHWAY_STATUSES, PLACE_TYPES, REPORT_STATUSES } from '../config/constants.js';

export const adminUpdateReportSchema = z.object({
  status: z.enum(REPORT_STATUSES, {
    errorMap: () => ({ message: 'Invalid target report status.' }),
  }),
  adminNote: z.string().trim().max(1000).optional(),
});

const placeBaseSchema = z.object({
  name: z.string().trim().min(2, 'Place name is required.').max(120),
  description: z.string().trim().max(500).optional(),
  code: z.string().trim().min(1, 'Place code is required.').max(20),
  type: z.enum(PLACE_TYPES),
  isSearchable: z.boolean().optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  location: z
    .object({
      type: z.literal('Point').optional(),
      coordinates: z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]),
    })
    .optional(),
  accessibility: z
    .object({
      stepFreeEntrance: z.boolean().optional(),
      hasLift: z.boolean().optional(),
      accessibleToilet: z.boolean().optional(),
      doorWidthCm: z.number().min(40).max(500).nullable().optional(),
      notes: z.string().trim().max(300).optional(),
    })
    .optional(),
  stepFreeEntrance: z.boolean().optional(),
  hasLift: z.boolean().optional(),
  accessibleToilet: z.boolean().optional(),
  notes: z.string().trim().max(300).optional(),
});

export const createPlaceSchema = placeBaseSchema.refine(
  (data) =>
    Boolean(data.location?.coordinates) ||
    (data.latitude !== undefined && data.longitude !== undefined),
  {
    message: 'Location coordinates (location.coordinates or latitude/longitude) are required.',
    path: ['location'],
  }
);

export const updatePlaceSchema = placeBaseSchema.partial();

const pathwayBaseSchema = z.object({
  name: z.string().trim().min(2, 'Pathway name is required.').max(140),
  from: z.string().trim().min(1, 'Starting place is required.'),
  to: z.string().trim().min(1, 'Ending place is required.'),
  lengthM: z.coerce.number().min(1, 'Length must be at least 1 metre.'),
  slopePercent: z.coerce.number().min(-45).max(45),
  widthM: z.coerce.number().min(0.3).max(30),
  hasStairs: z.boolean().optional(),
  stairCount: z.coerce.number().min(0).optional(),
  hasRamp: z.boolean().optional(),
  hasLift: z.boolean().optional(),
  bidirectional: z.boolean().optional(),
  surface: z.string().trim().min(1).optional(),
  type: z.string().trim().min(1).optional(),
  status: z.enum(PATHWAY_STATUSES).optional(),
  geometry: z
    .object({
      type: z.literal('LineString').optional(),
      coordinates: z.array(z.tuple([z.number(), z.number()])).min(2),
    })
    .optional(),
});

export const createPathwaySchema = pathwayBaseSchema;
export const updatePathwaySchema = pathwayBaseSchema.partial();
