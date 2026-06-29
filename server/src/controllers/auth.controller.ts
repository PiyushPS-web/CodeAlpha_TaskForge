import { Request, Response, NextFunction } from 'express';
import authService from '../services/auth.service';
import User from '../models/User.model';
import { sendSuccess, sendCreated } from '../utils/apiResponse.utils';
import { AppError } from '../utils/AppError';

const COOKIE_OPTIONS = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict' as const,
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
};

export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { user, tokens } = await authService.register(req.body);

    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

    sendCreated(res, 'Account created successfully. Please verify your email.', {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
      },
      accessToken: tokens.accessToken,
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { user, tokens } = await authService.login(req.body);

    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);

    sendSuccess(res, 'Logged in successfully', {
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        avatar: user.avatar,
        bio: user.bio,
        lastActive: user.lastActive,
      },
      accessToken: tokens.accessToken,
    });
  } catch (err) {
    next(err);
  }
};

export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (refreshToken && req.userId) {
      await authService.logout(req.userId, refreshToken);
    }
    res.clearCookie('refreshToken', { ...COOKIE_OPTIONS, maxAge: 0 });
    sendSuccess(res, 'Logged out successfully');
  } catch (err) {
    next(err);
  }
};

export const refreshToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const token = req.cookies?.refreshToken || req.body?.refreshToken;
    if (!token) throw new AppError('Refresh token is required', 401);

    const tokens = await authService.refreshTokens(token);
    res.cookie('refreshToken', tokens.refreshToken, COOKIE_OPTIONS);
    sendSuccess(res, 'Token refreshed', { accessToken: tokens.accessToken });
  } catch (err) {
    next(err);
  }
};

export const verifyEmail = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await authService.verifyEmail(req.params.token as string);
    sendSuccess(res, 'Email verified successfully');
  } catch (err) {
    next(err);
  }
};

export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await authService.forgotPassword(req.body.email);
    // Always return success to prevent email enumeration
    sendSuccess(
      res,
      'If an account with that email exists, a reset link has been sent.'
    );
  } catch (err) {
    next(err);
  }
};

export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    await authService.resetPassword(req.params.token as string, req.body.password);
    sendSuccess(res, 'Password reset successfully. Please log in.');
  } catch (err) {
    next(err);
  }
};

export const getMe = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const user = await User.findById(req.userId);
    if (!user) throw new AppError('User not found', 404);
    sendSuccess(res, 'User fetched', { user });
  } catch (err) {
    next(err);
  }
};
