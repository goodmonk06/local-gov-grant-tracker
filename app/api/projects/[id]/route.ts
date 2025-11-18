import { prisma } from '@/lib/prisma';
import { updateProjectSchema } from '@/lib/validations';
import {
  successResponse,
  errorResponse,
  validateBody,
  withErrorHandling,
} from '@/lib/api-utils';

interface RouteContext {
  params: { id: string };
}

/**
 * GET /api/projects/[id]
 * Get a single project by ID
 */
export const GET = withErrorHandling(
  async (request: Request, context: RouteContext) => {
    const { id } = context.params;

    const project = await prisma.projectProfile.findUnique({
      where: { id },
      include: {
        matchScores: {
          include: {
            grant: true,
          },
          orderBy: {
            score: 'desc',
          },
          take: 10,
        },
      },
    });

    if (!project) {
      return errorResponse('Project not found', 404, 'NOT_FOUND');
    }

    return successResponse(project);
  }
);

/**
 * PUT /api/projects/[id]
 * Update a project
 */
export const PUT = withErrorHandling(
  async (request: Request, context: RouteContext) => {
    const { id } = context.params;

    const validation = await validateBody(request, updateProjectSchema);

    if (!validation.success) {
      return validation.response;
    }

    const project = await prisma.projectProfile.update({
      where: { id },
      data: validation.data,
    });

    return successResponse(project);
  }
);

/**
 * DELETE /api/projects/[id]
 * Delete a project
 */
export const DELETE = withErrorHandling(
  async (request: Request, context: RouteContext) => {
    const { id } = context.params;

    await prisma.projectProfile.delete({
      where: { id },
    });

    return successResponse({ id, deleted: true });
  }
);

export const dynamic = 'force-dynamic';
