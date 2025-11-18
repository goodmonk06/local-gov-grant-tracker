import { z } from 'zod';

/**
 * ProjectProfile validation schemas
 */
export const createProjectSchema = z.object({
  name: z.string().min(1, 'Name is required').max(200),
  description: z.string().min(1, 'Description is required'),
  targetRegion: z.string().min(1, 'Target region is required'),
  budgetRange: z.string().min(1, 'Budget range is required'),
  tags: z.array(z.string()).min(1, 'At least one tag is required'),
});

export const updateProjectSchema = createProjectSchema.partial();

export const projectIdSchema = z.object({
  id: z.string().cuid(),
});

/**
 * Grant validation schemas
 */
export const createGrantSchema = z.object({
  title: z.string().min(1).max(500),
  issuer: z.string().min(1).max(200),
  region: z.string().min(1).max(100),
  deadline: z.string().datetime().or(z.date()),
  url: z.string().url(),
  category: z.string().min(1).max(100),
  rawText: z.string(),
});

/**
 * Query parameter schemas
 */
export const grantFilterSchema = z.object({
  region: z.string().optional(),
  category: z.string().optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  offset: z.coerce.number().int().nonnegative().optional(),
});

/**
 * Type exports
 */
export type CreateProjectInput = z.infer<typeof createProjectSchema>;
export type UpdateProjectInput = z.infer<typeof updateProjectSchema>;
export type CreateGrantInput = z.infer<typeof createGrantSchema>;
export type GrantFilterInput = z.infer<typeof grantFilterSchema>;
