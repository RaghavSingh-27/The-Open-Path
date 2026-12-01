import { z } from 'zod';

export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80, 'Name is too long'),
    email: z.string().trim().min(1, 'Email is required').email('Enter a valid email address'),
    password: z
      .string()
      .min(8, 'Password must be at least 8 characters')
      .max(100, 'Password is too long'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const profileSchema = z.object({
  wheelchair: z.boolean(),
  avoidStairs: z.boolean(),
  requireRamps: z.boolean(),
  avoidSteep: z.boolean(),
  maxSlopePercent: z.coerce
    .number()
    .min(1, 'Minimum slope limit is 1%')
    .max(15, 'Maximum slope limit is 15%'),
});

export const reportSchema = z.object({
  category: z.enum(
    ['broken_ramp', 'stairs', 'narrow_pathway', 'blocked_pathway', 'uneven_surface', 'other'],
    { errorMap: () => ({ message: 'Select a barrier category' }) }
  ),
  description: z
    .string()
    .trim()
    .min(10, 'Please provide at least 10 characters describing the barrier')
    .max(1000, 'Description cannot exceed 1000 characters'),
  pathwayId: z.string().optional(),
  placeId: z.string().optional(),
  latitude: z.coerce
    .number({ invalid_type_error: 'Select a location on the map or enter latitude' })
    .min(-90, 'Invalid latitude')
    .max(90, 'Invalid latitude'),
  longitude: z.coerce
    .number({ invalid_type_error: 'Select a location on the map or enter longitude' })
    .min(-180, 'Invalid longitude')
    .max(180, 'Invalid longitude'),
});

export const placeFormSchema = z.object({
  name: z.string().trim().min(2, 'Place name is required'),
  code: z.string().trim().min(1, 'Short code is required').max(20, 'Max 20 characters'),
  type: z.enum(['building', 'entrance', 'lift', 'junction', 'gate', 'hostel', 'facility']),
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
  isSearchable: z.boolean(),
  stepFreeEntrance: z.boolean(),
  hasLift: z.boolean(),
  accessibleToilet: z.boolean(),
  notes: z.string().trim().max(300).optional(),
});

export const pathwayFormSchema = z.object({
  name: z.string().trim().min(2, 'Pathway label is required'),
  from: z.string().min(1, 'Starting place is required'),
  to: z.string().min(1, 'Ending place is required'),
  lengthM: z.coerce.number().min(1, 'Length must be at least 1 metre'),
  slopePercent: z.coerce.number().min(-30).max(30),
  widthM: z.coerce.number().min(0.3).max(20),
  hasStairs: z.boolean(),
  hasRamp: z.boolean(),
  hasLift: z.boolean(),
  bidirectional: z.boolean(),
  surface: z.string().trim().min(1, 'Surface type is required'),
  status: z.enum(['open', 'blocked', 'under_repair']),
});

/**
 * Validate an optional uploaded photograph file.
 * @param {File | null | undefined} file
 * @returns {{ valid: boolean, error: string | null }}
 */
export function validatePhotoFile(file) {
  if (!file) {
    return { valid: true, error: null };
  }
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: 'Unsupported file type. Please upload a JPEG, PNG, or WebP image.',
    };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return {
      valid: false,
      error: 'Image size must be 5 MB or less.',
    };
  }
  return { valid: true, error: null };
}
