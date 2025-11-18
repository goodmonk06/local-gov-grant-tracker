import { prisma } from '@/lib/prisma';
import { createProjectSchema } from '@/lib/validations';
import {
  successResponse,
  errorResponse,
  validateBody,
  withErrorHandling,
} from '@/lib/api-utils';

/**
 * GET /api/projects
 * List all projects
 */
export const GET = withErrorHandling(async (request: Request) => {
  const projects = await prisma.projectProfile.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      _count: {
        select: { matchScores: true },
      },
    },
  });

  return successResponse(projects);
});

/**
 * POST /api/projects
 * Create a new project
 */
export const POST = withErrorHandling(async (request: Request) => {
  const validation = await validateBody(request, createProjectSchema);

  if (!validation.success) {
    return validation.response;
  }

  const project = await prisma.projectProfile.create({
    data: validation.data,
  });

  return successResponse(project, 201);
});

export const dynamic = 'force-dynamic';
