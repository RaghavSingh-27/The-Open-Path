import { z } from 'zod';

const coordsPairSchema = z
  .tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)])
  .optional()
  .nullable();

const emptyToUndefined = (val) => (val === '' || val === null ? undefined : val);

export const routeRequestSchema = z
  .object({
    fromId: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
    toId: z.preprocess(emptyToUndefined, z.string().trim().min(1).optional()),
    fromCoords: coordsPairSchema,
    toCoords: coordsPairSchema,
    profile: z
      .object({
        wheelchair: z.boolean().optional(),
        avoidStairs: z.boolean().optional(),
        requireRamps: z.boolean().optional(),
        avoidSteep: z.boolean().optional(),
        maxSlopePercent: z.coerce.number().min(1).max(30).optional(),
      })
      .optional(),
  })
  .refine((data) => Boolean(data.fromId || data.fromCoords), {
    message: 'Either fromId or fromCoords is required.',
    path: ['fromId'],
  })
  .refine((data) => Boolean(data.toId || data.toCoords), {
    message: 'Either toId or toCoords is required.',
    path: ['toId'],
  });
