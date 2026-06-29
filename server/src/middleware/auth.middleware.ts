import { Request, Response, NextFunction } from 'express';
import { verifyAccessToken } from '../utils/jwt.utils';
import User, { IUser } from '../models/User.model';
import { UnauthorizedError, ForbiddenError } from '../utils/AppError';
import { WorkspaceRole } from '../models/Workspace.model';
import { ProjectMemberRole } from '../models/Project.model';

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: IUser;
      userId?: string;
    }
  }
}

/**
 * Verifies the JWT access token and attaches the user to req.user
 */
export const authenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;

    // Check Authorization header
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer ')
    ) {
      token = req.headers.authorization.split(' ')[1];
    }
    // Fallback to cookie
    else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      throw new UnauthorizedError('Access token is required');
    }

    const decoded = verifyAccessToken(token);
    const user = await User.findById(decoded.userId).select('+refreshTokens');

    if (!user) {
      throw new UnauthorizedError('User no longer exists');
    }

    req.user = user;
    req.userId = decoded.userId;
    next();
  } catch (error) {
    next(error);
  }
};

/**
 * Optional authentication — attaches user if token is present, continues regardless
 */
export const optionalAuthenticate = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    let token: string | undefined;
    if (req.headers.authorization?.startsWith('Bearer ')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }
    if (token) {
      const decoded = verifyAccessToken(token);
      const user = await User.findById(decoded.userId);
      if (user) {
        req.user = user;
        req.userId = decoded.userId;
      }
    }
  } catch {
    // Ignore errors for optional auth
  }
  next();
};

/**
 * Role-based access control — checks system-level role (admin)
 */
export const requireRole = (...roles: string[]) => {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      return next(new UnauthorizedError());
    }
    if (!roles.includes(req.user.role)) {
      return next(new ForbiddenError('Insufficient permissions'));
    }
    next();
  };
};

/**
 * Check if user is verified
 */
export const requireVerified = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  if (!req.user?.isVerified) {
    return next(new ForbiddenError('Please verify your email first'));
  }
  next();
};

// Re-export role types for use in route files
export type { WorkspaceRole, ProjectMemberRole };
