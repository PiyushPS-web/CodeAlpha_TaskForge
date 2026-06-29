import crypto from 'crypto';
import User, { IUser } from '../models/User.model';
import { generateTokenPair } from '../utils/jwt.utils';
import { AppError, ConflictError, UnauthorizedError } from '../utils/AppError';
import emailService from './email.service';

interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

interface LoginInput {
  email: string;
  password: string;
}

class AuthService {
  /**
   * Register a new user and send verification email
   */
  async register(input: RegisterInput): Promise<{ user: IUser; tokens: { accessToken: string; refreshToken: string } }> {
    const existingUser = await User.findOne({ email: input.email.toLowerCase() });
    if (existingUser) {
      throw new ConflictError('An account with this email already exists');
    }

    const user = new User({
      name: input.name.trim(),
      email: input.email.toLowerCase().trim(),
      password: input.password,
    });

    // Generate email verification token
    const verifyToken = user.createEmailVerificationToken();
    await user.save();

    // Send verification email (non-blocking)
    emailService
      .sendVerificationEmail(user.email, user.name, verifyToken)
      .catch((err) => console.error('[Auth] Failed to send verification email:', err));

    const tokens = generateTokenPair(user);

    // Store refresh token
    await User.findByIdAndUpdate(user._id, {
      $push: { refreshTokens: tokens.refreshToken },
    });

    return { user, tokens };
  }

  /**
   * Login with email + password
   */
  async login(input: LoginInput): Promise<{ user: IUser; tokens: { accessToken: string; refreshToken: string } }> {
    const user = await User.findOne({
      email: input.email.toLowerCase(),
    }).select('+password +refreshTokens');

    if (!user || !(await user.comparePassword(input.password))) {
      throw new UnauthorizedError('Invalid email or password');
    }

    const tokens = generateTokenPair(user);

    // Store refresh token (limit to 5 active sessions)
    const updatedTokens = [...(user.refreshTokens || []), tokens.refreshToken].slice(-5);
    await User.findByIdAndUpdate(user._id, {
      $set: { refreshTokens: updatedTokens, lastActive: new Date() },
    });

    return { user, tokens };
  }

  /**
   * Logout — invalidate the refresh token
   */
  async logout(userId: string, refreshToken: string): Promise<void> {
    await User.findByIdAndUpdate(userId, {
      $pull: { refreshTokens: refreshToken },
    });
  }

  /**
   * Rotate refresh token
   */
  async refreshTokens(
    refreshToken: string
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const { verifyRefreshToken } = await import('../utils/jwt.utils');

    let payload;
    try {
      payload = verifyRefreshToken(refreshToken);
    } catch {
      throw new UnauthorizedError('Invalid or expired refresh token');
    }

    const user = await User.findById(payload.userId).select('+refreshTokens');
    if (!user || !user.refreshTokens.includes(refreshToken)) {
      throw new UnauthorizedError('Refresh token has been revoked');
    }

    const tokens = generateTokenPair(user);

    // Replace old refresh token with new one (rotation)
    const updatedTokens = user.refreshTokens
      .filter((t) => t !== refreshToken)
      .concat(tokens.refreshToken)
      .slice(-5);

    await User.findByIdAndUpdate(user._id, {
      $set: { refreshTokens: updatedTokens },
    });

    return tokens;
  }

  /**
   * Verify email address
   */
  async verifyEmail(token: string): Promise<void> {
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      emailVerificationToken: hashedToken,
      emailVerificationExpires: { $gt: new Date() },
    }).select('+emailVerificationToken +emailVerificationExpires');

    if (!user) {
      throw new AppError('Invalid or expired verification token', 400);
    }

    user.isVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();
  }

  /**
   * Initiate password reset
   */
  async forgotPassword(email: string): Promise<void> {
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Don't reveal if email exists
      return;
    }

    const resetToken = user.createPasswordResetToken();
    await user.save({ validateBeforeSave: false });

    await emailService
      .sendPasswordResetEmail(user.email, user.name, resetToken)
      .catch((err) => console.error('[Auth] Failed to send reset email:', err));
  }

  /**
   * Reset password with token
   */
  async resetPassword(token: string, newPassword: string): Promise<void> {
    const hashedToken = crypto
      .createHash('sha256')
      .update(token)
      .digest('hex');

    const user = await User.findOne({
      passwordResetToken: hashedToken,
      passwordResetExpires: { $gt: new Date() },
    }).select('+passwordResetToken +passwordResetExpires +refreshTokens');

    if (!user) {
      throw new AppError('Invalid or expired reset token', 400);
    }

    user.password = newPassword;
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.refreshTokens = []; // Invalidate all sessions
    await user.save();
  }
}

export default new AuthService();
