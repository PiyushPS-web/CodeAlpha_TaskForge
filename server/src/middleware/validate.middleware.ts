import { Request, Response, NextFunction } from 'express';
import { ZodError, ZodSchema } from 'zod';
import { AppError } from '../utils/AppError';
import mongoose from 'mongoose';

type RequestLocation = 'body' | 'params' | 'query';

/**
 * Generic Zod validation middleware factory
 */
export const validate = (schema: ZodSchema, location: RequestLocation = 'body') => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[location]);
      req[location] = parsed;
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const errors: Record<string, string> = {};
        error.errors.forEach((e) => {
          const key = e.path.join('.');
          errors[key] = e.message;
        });
        next(
          new AppError(
            `Validation failed: ${Object.values(errors).join(', ')}`,
            422
          )
        );
      } else {
        next(error);
      }
    }
  };
};

/**
 * Validate MongoDB ObjectId param
 */
export const validateObjectId = (paramName: string) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!mongoose.Types.ObjectId.isValid(String(req.params[paramName]))) {
      return next(new AppError(`Invalid ${paramName}`, 400));
    }
    next();
  };
};
