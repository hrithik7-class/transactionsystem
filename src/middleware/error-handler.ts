// middleware/error-handler.ts
// Error handling middleware for API routes

import { NextRequest, NextResponse } from 'next/server';

export class AppError extends Error {
  statusCode: number;
  isOperational: boolean;

  constructor(message: string, statusCode: number = 500) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;

    Error.captureStackTrace(this, this.constructor);
  }
}

export class BadRequestError extends AppError {
  constructor(message: string = 'Bad Request') {
    super(message, 400);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message: string = 'Unauthorized') {
    super(message, 401);
  }
}

export class ForbiddenError extends AppError {
  constructor(message: string = 'Forbidden') {
    super(message, 403);
  }
}

export class NotFoundError extends AppError {
  constructor(message: string = 'Not Found') {
    super(message, 404);
  }
}

export async function errorHandler(
  err: Error,
  request: NextRequest
): Promise<NextResponse> {
  console.error('Error:', err);

  if (err instanceof AppError) {
    return NextResponse.json(
      {
        success: false,
        error: {
          message: err.message,
          statusCode: err.statusCode,
        },
      },
      { status: err.statusCode }
    );
  }

  // Handle unknown errors
  return NextResponse.json(
    {
      success: false,
      error: {
        message: 'Internal Server Error',
        statusCode: 500,
      },
    },
    { status: 500 }
  );
}

export function withErrorHandler(handler: Function) {
  return async (request: NextRequest, ...args: any[]) => {
    try {
      return await handler(request, ...args);
    } catch (error) {
      return errorHandler(error as Error, request);
    }
  };
}

export default errorHandler;
