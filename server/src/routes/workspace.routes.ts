import { Router } from 'express';
import {
  createWorkspace, getMyWorkspaces, getWorkspace,
  updateWorkspace, deleteWorkspace, inviteMember,
  removeMember, leaveWorkspace,
} from '../controllers/workspace.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { z } from 'zod';

const router = Router();
router.use(authenticate);

const createSchema = z.object({
  name: z.string().min(1).max(100),
  description: z.string().max(500).optional(),
});

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(['admin', 'member', 'viewer']).optional(),
});

router.post('/', validate(createSchema), createWorkspace);
router.get('/', getMyWorkspaces);
router.get('/:id', getWorkspace);
router.patch('/:id', updateWorkspace);
router.delete('/:id', deleteWorkspace);
router.post('/:id/invite', validate(inviteSchema), inviteMember);
router.delete('/:id/members/:memberId', removeMember);
router.post('/:id/leave', leaveWorkspace);

export default router;
