import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import mongoose from 'mongoose';

const isDev = process.env.NODE_ENV === 'development';

interface ErrorResponse {
  success: false;
  message: string;
  statusCode: number;
  code?: string;
  errors?: Record<string, string>;
  stack?: string;
}

/**
 * Cast Mongoose / JWT / known errors to AppError before sending the response
 */
const normalizeError = (err: unknown): AppError => {
  // Already an AppError
  if (err instanceof AppError) return err;

  // Mongoose validation error
  if (
    err instanceof mongoose.Error.ValidationError
  ) {
    const messages = Object.values(err.errors)
      .map((e) => e.message)
      .join(', ');
    return new AppError(messages, 422);
  }

  // Mongoose cast error (bad ObjectId)
  if (err instanceof mongoose.Error.CastError) {
    return new AppError(`Invalid ${err.path}: ${err.value}`, 400);
  }

  // MongoDB duplicate key
  const mongoErr = err as { code?: number; keyValue?: Record<string, unknown> };
  if (mongoErr.code === 11000) {
    const field = Object.keys(mongoErr.keyValue || {})[0];
    return new AppError(`${field} already exists`, 409);
  }

  // JWT errors
  const jwtErr = err as { name?: string };
  if (jwtErr.name === 'JsonWebTokenError') {
    return new AppError('Invalid token', 401);
  }
  if (jwtErr.name === 'TokenExpiredError') {
    return new AppError('Token has expired', 401);
  }

  // Fallback
  const unknownErr = err as Error;
  return new AppError(unknownErr.message || 'Internal server error', 500);
};

export const errorHandler = (
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void => {
  const appError = normalizeError(err);

  const response: ErrorResponse = {
    success: false,
    message: appError.message,
    statusCode: appError.statusCode,
    code: appError.code,
  };

  if (isDev) {
    response.stack = (err as Error).stack;
  }

  // Mask 500 errors in production
  if (!isDev && appError.statusCode >= 500) {
    response.message = 'Something went wrong. Please try again later.';
  }

  res.status(appError.statusCode).json(response);
};

/**
 * 404 handler — for unmatched routes
 */
export const notFoundHandler = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  next(new AppError(`Route ${req.originalUrl} not found`, 404));
};
