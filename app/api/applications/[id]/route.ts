import { prisma } from '@/lib/prisma';
import { updateApplicationSchema } from '@/lib/validations';
import {
  successResponse,
  errorResponse,
  validateBody,
  withErrorHandling,
} from '@/lib/api-utils';
import { eventBus, EventTypes } from '@/lib/events/domain-events';
import { logger } from '@/lib/logger';

interface RouteContext {
  params: { id: string };
}

/**
 * GET /api/applications/[id]
 * Get application details with full history
 */
export const GET = withErrorHandling(
  async (request: Request, context: RouteContext) => {
    const { id } = context.params;

    const application = await prisma.grantApplication.findUnique({
      where: { id },
      include: {
        grant: true,
        project: true,
        organization: {
          select: {
            id: true,
            name: true,
            slug: true,
          },
        },
        history: {
          orderBy: { createdAt: 'desc' },
        },
      },
    });

    if (!application) {
      return errorResponse('Application not found', 404, 'NOT_FOUND');
    }

    return successResponse(application);
  }
);

/**
 * PUT /api/applications/[id]
 * Update application details or change status
 */
export const PUT = withErrorHandling(
  async (request: Request, context: RouteContext) => {
    const { id } = context.params;

    const validation = await validateBody(request, updateApplicationSchema);

    if (!validation.success) {
      return validation.response;
    }

    // Get current application
    const current = await prisma.grantApplication.findUnique({
      where: { id },
      select: { status: true, organizationId: true },
    });

    if (!current) {
      return errorResponse('Application not found', 404, 'NOT_FOUND');
    }

    const data = validation.data;
    const statusChanged = data.status && data.status !== current.status;

    // Update application
    const application = await prisma.grantApplication.update({
      where: { id },
      data,
      include: {
        grant: true,
        project: true,
      },
    });

    // Record status change in history
    if (statusChanged && data.status) {
      await prisma.applicationHistory.create({
        data: {
          applicationId: id,
          fromStatus: current.status,
          toStatus: data.status,
          comment: data.status === 'REJECTED' ? data.rejectionReason : undefined,
        },
      });

      // Log activity
      await prisma.activityLog.create({
        data: {
          organizationId: application.organizationId,
          action: 'application.status_changed',
          entityType: 'Application',
          entityId: id,
          details: {
            from: current.status,
            to: data.status,
          },
          applicationId: id,
        },
      });

      // Emit event
      await eventBus.emit(EventTypes.APPLICATION_STATUS_CHANGED, {
        applicationId: id,
        organizationId: application.organizationId,
        fromStatus: current.status,
        toStatus: data.status,
      });

      // Emit specific events
      if (data.status === 'APPROVED') {
        await eventBus.emit(EventTypes.APPLICATION_APPROVED, {
          applicationId: id,
          organizationId: application.organizationId,
          approvedAmount: data.approvedAmount,
        });
      } else if (data.status === 'REJECTED') {
        await eventBus.emit(EventTypes.APPLICATION_REJECTED, {
          applicationId: id,
          organizationId: application.organizationId,
          reason: data.rejectionReason,
        });
      }
    }

    logger.info('Application updated', {
      applicationId: id,
      statusChanged,
      newStatus: data.status,
    });

    return successResponse(application);
  }
);

/**
 * DELETE /api/applications/[id]
 * Delete application
 */
export const DELETE = withErrorHandling(
  async (request: Request, context: RouteContext) => {
    const { id } = context.params;

    const application = await prisma.grantApplication.findUnique({
      where: { id },
      select: { organizationId: true, status: true },
    });

    if (!application) {
      return errorResponse('Application not found', 404, 'NOT_FOUND');
    }

    // Only allow deleting draft or withdrawn applications
    if (!['DRAFT', 'WITHDRAWN'].includes(application.status)) {
      return errorResponse(
        'Cannot delete submitted application',
        400,
        'INVALID_STATUS'
      );
    }

    await prisma.grantApplication.delete({
      where: { id },
    });

    logger.info('Application deleted', { applicationId: id });

    return successResponse({ id, deleted: true });
  }
);

export const dynamic = 'force-dynamic';
