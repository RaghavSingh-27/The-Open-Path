import { z } from 'zod';
import { REPORT_CATEGORIES } from '../config/constants.js';

export const createReportSchema = z.object({
  category: z.enum(REPORT_CATEGORIES, {
    errorMap: () => ({ message: 'Select a valid barrier category.' }),
  }),
  description: z
    .string({ required_error: 'Description is required.' })
    .trim()
    .min(10, 'Description must be at least 10 characters.')
    .max(1000, 'Description cannot exceed 1000 characters.'),
  pathwayId: z.string().trim().optional().nullable(),
  placeId: z.string().trim().optional().nullable(),
  latitude: z.coerce
    .number({ invalid_type_error: 'Valid latitude is required.' })
    .min(-90, 'Invalid latitude.')
    .max(90, 'Invalid latitude.'),
  longitude: z.coerce
    .number({ invalid_type_error: 'Valid longitude is required.' })
    .min(-180, 'Invalid longitude.')
    .max(180, 'Invalid longitude.'),
});

export const voteSchema = z
  .object({
    type: z.enum(['confirm', 'dispute']).optional(),
    voteType: z.enum(['confirm', 'dispute']).optional(),
  })
  .refine((data) => Boolean(data.type || data.voteType), {
    message: 'Vote type must be "confirm" or "dispute".',
    path: ['type'],
  })
  .transform((data) => ({
    type: data.type || data.voteType,
  }));
