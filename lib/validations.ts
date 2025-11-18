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
  organizationId: z.string().cuid().optional(),
  estimatedBudget: z.number().int().positive().optional(),
  startDate: z.string().datetime().or(z.date()).optional(),
  endDate: z.string().datetime().or(z.date()).optional(),
  objectives: z.string().optional(),
  expectedOutcomes: z.string().optional(),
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
  fundingAmountMin: z.number().int().positive().optional(),
  fundingAmountMax: z.number().int().positive().optional(),
  eligibilityCriteria: z.string().optional(),
  requiredDocuments: z.array(z.string()).optional(),
  tags: z.array(z.string()).optional(),
});

/**
 * Organization validation schemas
 */
export const createOrganizationSchema = z.object({
  name: z.string().min(1).max(200),
  slug: z.string().min(1).max(100).regex(/^[a-z0-9-]+$/),
  description: z.string().optional(),
});

export const updateOrganizationSchema = createOrganizationSchema.partial();

/**
 * Application validation schemas
 */
export const createApplicationSchema = z.object({
  organizationId: z.string().cuid(),
  projectId: z.string().cuid(),
  grantId: z.string().cuid(),
  proposalTitle: z.string().optional(),
  requestedAmount: z.number().int().positive().optional(),
  notes: z.string().optional(),
});

export const updateApplicationSchema = z.object({
  status: z.enum([
    'DRAFT',
    'SUBMITTED',
    'UNDER_REVIEW',
    'ADDITIONAL_INFO_REQUESTED',
    'APPROVED',
    'PARTIALLY_APPROVED',
    'REJECTED',
    'WITHDRAWN',
  ]).optional(),
  proposalTitle: z.string().optional(),
  requestedAmount: z.number().int().positive().optional(),
  notes: z.string().optional(),
  internalNotes: z.string().optional(),
  approvedAmount: z.number().int().positive().optional(),
  rejectionReason: z.string().optional(),
});

/**
 * Alert validation schemas
 */
export const createAlertSchema = z.object({
  organizationId: z.string().cuid(),
  name: z.string().min(1).max(200),
  description: z.string().optional(),
  type: z.enum([
    'NEW_GRANT_MATCH',
    'DEADLINE_REMINDER',
    'HIGH_SCORE_MATCH',
    'STATUS_CHANGE',
    'NEW_GRANT_CATEGORY',
  ]),
  filters: z.record(z.any()),
  minMatchScore: z.number().min(0).max(100).optional(),
  daysBefore: z.number().int().positive().optional(),
  channels: z.array(z.string()).optional(),
  recipients: z.array(z.string().email()).optional(),
  webhookUrl: z.string().url().optional(),
  grantId: z.string().cuid().optional(),
});

export const updateAlertSchema = createAlertSchema.partial();

/**
 * Query parameter schemas
 */
export const grantFilterSchema = z.object({
  region: z.string().optional(),
  category: z.string().optional(),
  status: z.enum(['ACTIVE', 'CLOSED', 'DRAFT', 'ARCHIVED']).optional(),
  limit: z.coerce.number().int().positive().max(100).optional(),
  offset: z.coerce.number().int().nonnegative().optional(),
});

export const applicationFilterSchema = z.object({
  organizationId: z.string().cuid().optional(),
  projectId: z.string().cuid().optional(),
  status: z.enum([
    'DRAFT',
    'SUBMITTED',
    'UNDER_REVIEW',
    'ADDITIONAL_INFO_REQUESTED',
    'APPROVED',
    'PARTIALLY_APPROVED',
    'REJECTED',
    'WITHDRAWN',
  ]).optional(),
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
export type CreateOrganizationInput = z.infer<typeof createOrganizationSchema>;
export type UpdateOrganizationInput = z.infer<typeof updateOrganizationSchema>;
export type CreateApplicationInput = z.infer<typeof createApplicationSchema>;
export type UpdateApplicationInput = z.infer<typeof updateApplicationSchema>;
export type ApplicationFilterInput = z.infer<typeof applicationFilterSchema>;
export type CreateAlertInput = z.infer<typeof createAlertSchema>;
export type UpdateAlertInput = z.infer<typeof updateAlertSchema>;
