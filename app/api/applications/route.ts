import { prisma } from '@/lib/prisma';
import { createApplicationSchema, applicationFilterSchema } from '@/lib/validations';
import {
  successResponse,
  validateBody,
  validateQuery,
  withErrorHandling,
} from '@/lib/api-utils';
import { eventBus, EventTypes } from '@/lib/events/domain-events';
import { logger } from '@/lib/logger';
import { metrics, MetricNames } from '@/lib/metrics';

/**
 * GET /api/applications
 * List applications with optional filtering
 */
export const GET = withErrorHandling(async (request: Request) => {
  const { searchParams } = new URL(request.url);

  const validation = validateQuery(searchParams, applicationFilterSchema);
  if (!validation.success) {
    return validation.response;
  }

  const { organizationId, projectId, status, limit = 50, offset = 0 } = validation.data;

  const where: any = {};
  if (organizationId) where.organizationId = organizationId;
  if (projectId) where.projectId = projectId;
  if (status) where.status = status;

  const [applications, total] = await Promise.all([
    prisma.grantApplication.findMany({
      where,
      include: {
        grant: {
          select: {
            id: true,
            title: true,
            issuer: true,
            deadline: true,
          },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: { history: true },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
    }),
    prisma.grantApplication.count({ where }),
  ]);

  metrics.incrementCounter(MetricNames.DB_QUERIES, 2, { endpoint: '/api/applications' });

  return successResponse({
    applications,
    pagination: {
      total,
      limit,
      offset,
      hasMore: offset + applications.length < total,
    },
  });
});

/**
 * POST /api/applications
 * Create a new grant application
 */
export const POST = withErrorHandling(async (request: Request) => {
  const validation = await validateBody(request, createApplicationSchema);

  if (!validation.success) {
    return validation.response;
  }

  const application = await prisma.grantApplication.create({
    data: validation.data,
    include: {
      grant: true,
      project: true,
    },
  });

  // Log activity
  await prisma.activityLog.create({
    data: {
      organizationId: application.organizationId,
      action: 'application.created',
      entityType: 'Application',
      entityId: application.id,
      details: {
        grantTitle: application.grant.title,
        projectName: application.project.name,
      },
      applicationId: application.id,
    },
  });

  // Emit event
  await eventBus.emit(EventTypes.APPLICATION_CREATED, {
    applicationId: application.id,
    organizationId: application.organizationId,
    projectId: application.projectId,
    grantId: application.grantId,
  });

  metrics.incrementCounter(MetricNames.APPLICATIONS_CREATED);

  logger.info('Application created', {
    applicationId: application.id,
    organizationId: application.organizationId,
  });

  return successResponse(application, 201);
});

export const dynamic = 'force-dynamic';
