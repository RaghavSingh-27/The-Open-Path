import { z } from 'zod';

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Name is required.' })
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(80, 'Name cannot exceed 80 characters.'),
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .email('Enter a valid email address.')
    .transform((v) => v.toLowerCase()),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(8, 'Password must be at least 8 characters.')
    .max(100, 'Password cannot exceed 100 characters.'),
});

export const loginSchema = z.object({
  email: z
    .string({ required_error: 'Email is required.' })
    .trim()
    .email('Enter a valid email address.')
    .transform((v) => v.toLowerCase()),
  password: z
    .string({ required_error: 'Password is required.' })
    .min(1, 'Password is required.'),
});

const profileFieldsSchema = z.object({
  wheelchair: z.boolean().optional(),
  avoidStairs: z.boolean().optional(),
  requireRamps: z.boolean().optional(),
  avoidSteep: z.boolean().optional(),
  maxSlopePercent: z.coerce
    .number()
    .min(1, 'Minimum slope limit is 1%.')
    .max(15, 'Maximum slope limit is 15%.')
    .optional(),
});

export const updateProfileSchema = z
  .union([
    z.object({ profile: profileFieldsSchema }),
    profileFieldsSchema,
  ])
  .transform((val) => ('profile' in val && val.profile ? val.profile : val));
