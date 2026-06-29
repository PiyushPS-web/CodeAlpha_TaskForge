import { Router, Request, Response, NextFunction } from 'express';
import User from '../models/User.model';
import { authenticate } from '../middleware/auth.middleware';
import { sendSuccess } from '../utils/apiResponse.utils';
import { NotFoundError } from '../utils/AppError';

const router = Router();
router.use(authenticate);

// Update profile
router.patch('/me', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const allowed = ['name', 'bio', 'avatar'];
    const updates: Record<string, unknown> = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const user = await User.findByIdAndUpdate(req.userId, updates, {
      new: true, runValidators: true,
    });
    if (!user) throw new NotFoundError('User');
    sendSuccess(res, 'Profile updated', { user });
  } catch (err) {
    next(err);
  }
});

// Change password
router.patch('/me/password', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.userId).select('+password');
    if (!user) throw new NotFoundError('User');

    const valid = await user.comparePassword(currentPassword);
    if (!valid) {
      res.status(401).json({ status: 'fail', message: 'Current password is incorrect' });
      return;
    }

    user.password = newPassword;
    await user.save();
    sendSuccess(res, 'Password changed successfully');
  } catch (err) {
    next(err);
  }
});

// Search users (for invite/assign)
router.get('/search', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { q } = req.query;
    if (!q) { res.json({ status: 'success', data: { users: [] } }); return; }

    const users = await User.find({
      $or: [
        { name: { $regex: q as string, $options: 'i' } },
        { email: { $regex: q as string, $options: 'i' } },
      ],
    }).select('name email avatar').limit(10);

    sendSuccess(res, 'Users found', { users });
  } catch (err) {
    next(err);
  }
});

export default router;
