import { NextResponse } from 'next/server';
import { z, ZodError } from 'zod';

/**
 * Standard API response types
 */
export type ApiResponse<T = unknown> =
  | { success: true; data: T }
  | { success: false; error: { message: string; code?: string; details?: unknown } };

/**
 * Create success response
 */
export function successResponse<T>(data: T, status = 200) {
  return NextResponse.json<ApiResponse<T>>(
    { success: true, data },
    { status }
  );
}

/**
 * Create error response
 */
export function errorResponse(
  message: string,
  status = 500,
  code?: string,
  details?: unknown
) {
  return NextResponse.json<ApiResponse>(
    {
      success: false,
      error: { message, code, details },
    },
    { status }
  );
}

/**
 * Handle validation errors
 */
export function handleValidationError(error: ZodError) {
  return errorResponse(
    'Validation failed',
    400,
    'VALIDATION_ERROR',
    error.flatten().fieldErrors
  );
}

/**
 * Validate request body
 */
export async function validateBody<T>(
  request: Request,
  schema: z.ZodSchema<T>
): Promise<{ success: true; data: T } | { success: false; response: NextResponse }> {
  try {
    const body = await request.json();
    const data = schema.parse(body);
    return { success: true, data };
  } catch (error) {
    if (error instanceof ZodError) {
      return { success: false, response: handleValidationError(error) };
    }
    return {
      success: false,
      response: errorResponse('Invalid request body', 400),
    };
  }
}

/**
 * Validate query parameters
 */
export function validateQuery<T>(
  searchParams: URLSearchParams,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; response: NextResponse } {
  try {
    const params = Object.fromEntries(searchParams.entries());
    const data = schema.parse(params);
    return { success: true, data };
  } catch (error) {
    if (error instanceof ZodError) {
      return { success: false, response: handleValidationError(error) };
    }
    return {
      success: false,
      response: errorResponse('Invalid query parameters', 400),
    };
  }
}

/**
 * Handle Prisma errors
 */
export function handlePrismaError(error: any): NextResponse {
  // Prisma unique constraint violation
  if (error.code === 'P2002') {
    return errorResponse('Resource already exists', 409, 'CONFLICT');
  }

  // Prisma record not found
  if (error.code === 'P2025') {
    return errorResponse('Resource not found', 404, 'NOT_FOUND');
  }

  // Generic Prisma error
  if (error.code?.startsWith('P')) {
    return errorResponse('Database error', 500, 'DATABASE_ERROR');
  }

  // Unknown error
  console.error('Unexpected error:', error);
  return errorResponse('Internal server error', 500);
}

/**
 * Wrap async route handler with error handling
 */
export function withErrorHandling(
  handler: (request: Request, context?: any) => Promise<NextResponse>
) {
  return async (request: Request, context?: any) => {
    try {
      return await handler(request, context);
    } catch (error: any) {
      // Handle Prisma errors
      if (error.code?.startsWith('P')) {
        return handlePrismaError(error);
      }

      // Handle validation errors
      if (error instanceof ZodError) {
        return handleValidationError(error);
      }

      // Handle unknown errors
      console.error('Unexpected error in route handler:', error);
      return errorResponse(
        error.message || 'Internal server error',
        500
      );
    }
  };
}
