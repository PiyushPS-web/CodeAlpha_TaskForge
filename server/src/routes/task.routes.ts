import { Router } from 'express';
import {
  createTask, getTasks, getTask, updateTask, deleteTask, moveTask,
  addChecklistItem, toggleChecklistItem, deleteChecklistItem,
  addSubtask, updateSubtask,
} from '../controllers/task.controller';
import {
  getComments, createComment, updateComment, deleteComment, toggleReaction,
} from '../controllers/comment.controller';
import { authenticate } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { z } from 'zod';

const router = Router();
router.use(authenticate);

const createTaskSchema = z.object({
  title: z.string().min(1).max(500),
  projectId: z.string().min(1),
  boardId: z.string().min(1),
  description: z.string().max(10000).optional(),
  priority: z.enum(['urgent', 'high', 'medium', 'low', 'none']).optional(),
  dueDate: z.string().optional(),
  startDate: z.string().optional(),
  assignee: z.string().optional(),
});

const moveSchema = z.object({
  boardId: z.string().optional(),
  position: z.number().optional(),
});

// Task CRUD
router.post('/', validate(createTaskSchema), createTask);
router.get('/', getTasks);
router.get('/:id', getTask);
router.patch('/:id', updateTask);
router.delete('/:id', deleteTask);
router.patch('/:id/move', validate(moveSchema), moveTask);

// Checklist
router.post('/:id/checklist', addChecklistItem);
router.patch('/:id/checklist/:itemId/toggle', toggleChecklistItem);
router.delete('/:id/checklist/:itemId', deleteChecklistItem);

// Subtasks
router.post('/:id/subtasks', addSubtask);
router.patch('/:id/subtasks/:subtaskId', updateSubtask);

// Comments (nested under task)
router.get('/:taskId/comments', getComments);
router.post('/:taskId/comments', createComment);
router.patch('/:taskId/comments/:commentId', updateComment);
router.delete('/:taskId/comments/:commentId', deleteComment);
router.post('/:taskId/comments/:commentId/react', toggleReaction);

export default router;
