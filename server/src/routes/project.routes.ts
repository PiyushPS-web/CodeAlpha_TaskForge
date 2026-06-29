import { Router } from 'express';
import {
  createProject, getProjects, getProject,
  updateProject, deleteProject, archiveProject,
} from '../controllers/project.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { z } from 'zod';

const router = Router();
router.use(authenticate);

const createSchema = z.object({
  name: z.string().min(1).max(150),
  workspaceId: z.string().min(1),
  description: z.string().max(1000).optional(),
  visibility: z.enum(['public', 'private']).optional(),
  deadline: z.string().optional(),
  startDate: z.string().optional(),
});

router.post('/', validate(createSchema), createProject);
router.get('/', getProjects);
router.get('/:id', getProject);
router.patch('/:id', updateProject);
router.delete('/:id', deleteProject);
router.patch('/:id/archive', archiveProject);

export default router;
