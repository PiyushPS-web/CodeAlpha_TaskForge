import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Task from '../models/Task.model';
import Board from '../models/Board.model';
import Project from '../models/Project.model';
import Comment from '../models/Comment.model';
import { sendSuccess, sendCreated, sendPaginated, buildPagination, getPaginationParams } from '../utils/apiResponse.utils';
import { NotFoundError, ForbiddenError, AppError } from '../utils/AppError';
import { createActivity } from '../utils/activityLog.utils';

// ─── Helpers ────────────────────────────────────────────────────────────────

async function assertProjectMember(projectId: string, userId: string) {
  const project = await Project.findById(projectId);
  if (!project) throw new NotFoundError('Project');
  const member = project.members.find((m) => m.user.toString() === userId);
  if (!member) throw new ForbiddenError('Not a project member');
  return { project, member };
}

// ─── Create Task ─────────────────────────────────────────────────────────────

export const createTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId!);
    const { projectId, boardId } = req.body;

    const { project } = await assertProjectMember(projectId, req.userId!);

    const board = await Board.findOne({ _id: boardId, projectId });
    if (!board) throw new NotFoundError('Board');

    // Auto-assign position at the end of the board
    const lastTask = await Task.findOne({ projectId, boardId })
      .sort({ position: -1 })
      .select('position');
    const position = lastTask ? lastTask.position + 1000 : 0;

    // Auto-generate task identifier (e.g. PRJ-42)
    const taskCount = await Task.countDocuments({ projectId });
    const projectName = (project as any).name || 'TASK';
    const prefix = projectName.replace(/[^A-Z]/gi, '').slice(0, 4).toUpperCase() || 'TSK';
    const identifier = `${prefix}-${taskCount + 1}`;

    const task = await Task.create({
      ...req.body,
      reporter: userId,
      position,
      identifier,
    });

    await createActivity({
      projectId: new mongoose.Types.ObjectId(projectId),
      user: userId,
      action: 'created',
      entityType: 'task',
      entityId: task._id,
      entityTitle: task.title,
    });

    const populated = await task.populate([
      { path: 'assignee', select: 'name avatar email' },
      { path: 'reporter', select: 'name avatar' },
      { path: 'labels', select: 'name color' },
    ]);

    sendCreated(res, 'Task created', { task: populated });
  } catch (err) {
    next(err);
  }
};

// ─── Get Tasks (with filters & pagination) ───────────────────────────────────

export const getTasks = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query as Record<string, string>);
    const { projectId, boardId, assignee, status, priority, search, overdue } = req.query;

    if (!projectId) throw new AppError('projectId is required', 400);
    await assertProjectMember(projectId as string, req.userId!);

    const filter: mongoose.FilterQuery<typeof Task> = { projectId };
    if (boardId) filter.boardId = boardId;
    if (assignee) filter.assignee = assignee;
    if (status) filter.status = status;
    if (priority) filter.priority = priority;
    if (search) filter.$text = { $search: search as string };
    if (overdue === 'true') filter.dueDate = { $lt: new Date() };

    const [tasks, total] = await Promise.all([
      Task.find(filter)
        .populate('assignee', 'name avatar email')
        .populate('reporter', 'name avatar')
        .populate('labels', 'name color')
        .sort({ position: 1 })
        .skip(skip)
        .limit(limit),
      Task.countDocuments(filter),
    ]);

    sendPaginated(res, 'Tasks fetched', tasks, buildPagination(page, limit, total));
  } catch (err) {
    next(err);
  }
};

// ─── Get Single Task ──────────────────────────────────────────────────────────

export const getTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignee', 'name avatar email')
      .populate('reporter', 'name avatar email')
      .populate('labels', 'name color')
      .populate('attachments')
      .populate('checklist.completedBy', 'name avatar')
      .populate('subtasks.assignee', 'name avatar');

    if (!task) throw new NotFoundError('Task');
    await assertProjectMember(task.projectId.toString(), req.userId!);

    sendSuccess(res, 'Task fetched', { task });
  } catch (err) {
    next(err);
  }
};

// ─── Update Task ──────────────────────────────────────────────────────────────

export const updateTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new NotFoundError('Task');

    await assertProjectMember(task.projectId.toString(), req.userId!);

    const allowed = [
      'title', 'description', 'status', 'priority', 'assignee',
      'dueDate', 'startDate', 'estimatedTime', 'actualTime', 'labels',
    ];
    const updates: Record<string, unknown> = {};
    allowed.forEach((f) => {
      if (req.body[f] !== undefined) updates[f] = req.body[f];
    });

    const updated = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('assignee', 'name avatar email')
      .populate('reporter', 'name avatar')
      .populate('labels', 'name color');

    await createActivity({
      projectId: task.projectId,
      user: new mongoose.Types.ObjectId(req.userId!),
      action: 'updated',
      entityType: 'task',
      entityId: task._id,
      entityTitle: task.title,
    });

    sendSuccess(res, 'Task updated', { task: updated });
  } catch (err) {
    next(err);
  }
};

// ─── Delete Task ──────────────────────────────────────────────────────────────

export const deleteTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new NotFoundError('Task');

    const { member } = await assertProjectMember(task.projectId.toString(), req.userId!);
    const isOwnerOrManager = ['owner', 'manager'].includes(member.role);
    const isReporter = task.reporter.toString() === req.userId;

    if (!isOwnerOrManager && !isReporter) {
      throw new ForbiddenError('Only task reporter or project manager can delete a task');
    }

    await Promise.all([
      Task.findByIdAndDelete(req.params.id),
      Comment.deleteMany({ taskId: task._id }),
    ]);

    sendSuccess(res, 'Task deleted');
  } catch (err) {
    next(err);
  }
};

// ─── Move Task (change board / reorder) ──────────────────────────────────────

export const moveTask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { boardId, position } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) throw new NotFoundError('Task');

    await assertProjectMember(task.projectId.toString(), req.userId!);

    if (boardId) {
      const board = await Board.findOne({ _id: boardId, projectId: task.projectId });
      if (!board) throw new NotFoundError('Board');
    }

    const updates: Record<string, unknown> = {};
    if (boardId !== undefined) updates.boardId = boardId;
    if (position !== undefined) updates.position = position;

    const updated = await Task.findByIdAndUpdate(req.params.id, updates, {
      new: true,
    });

    await createActivity({
      projectId: task.projectId,
      user: new mongoose.Types.ObjectId(req.userId!),
      action: 'moved',
      entityType: 'task',
      entityId: task._id,
      entityTitle: task.title,
    });

    sendSuccess(res, 'Task moved', { task: updated });
  } catch (err) {
    next(err);
  }
};

// ─── Checklist Operations ─────────────────────────────────────────────────────

export const addChecklistItem = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { text } = req.body;
    const task = await Task.findById(req.params.id);
    if (!task) throw new NotFoundError('Task');
    await assertProjectMember(task.projectId.toString(), req.userId!);

    task.checklist.push({ _id: new mongoose.Types.ObjectId(), text, completed: false });
    await task.save();

    sendSuccess(res, 'Checklist item added', { checklist: task.checklist });
  } catch (err) {
    next(err);
  }
};

export const toggleChecklistItem = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new NotFoundError('Task');
    await assertProjectMember(task.projectId.toString(), req.userId!);

    const item = (task.checklist as any).id(req.params.itemId);
    if (!item) throw new NotFoundError('Checklist item');

    item.completed = !item.completed;
    item.completedAt = item.completed ? new Date() : undefined;
    item.completedBy = item.completed
      ? new mongoose.Types.ObjectId(req.userId!)
      : undefined;

    await task.save();
    sendSuccess(res, 'Checklist item updated', { checklist: task.checklist });
  } catch (err) {
    next(err);
  }
};

export const deleteChecklistItem = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new NotFoundError('Task');
    await assertProjectMember(task.projectId.toString(), req.userId!);

    task.checklist = task.checklist.filter(
      (item) => item._id.toString() !== req.params.itemId
    );
    await task.save();
    sendSuccess(res, 'Checklist item deleted', { checklist: task.checklist });
  } catch (err) {
    next(err);
  }
};

// ─── Subtask Operations ───────────────────────────────────────────────────────

export const addSubtask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new NotFoundError('Task');
    await assertProjectMember(task.projectId.toString(), req.userId!);

    task.subtasks.push({
      _id: new mongoose.Types.ObjectId(),
      title: req.body.title,
      status: req.body.status || 'todo',
      assignee: req.body.assignee,
      dueDate: req.body.dueDate,
    });
    await task.save();
    sendSuccess(res, 'Subtask added', { subtasks: task.subtasks });
  } catch (err) {
    next(err);
  }
};

export const updateSubtask = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) throw new NotFoundError('Task');
    await assertProjectMember(task.projectId.toString(), req.userId!);

    const subtask = (task.subtasks as any).id(req.params.subtaskId);
    if (!subtask) throw new NotFoundError('Subtask');

    if (req.body.title !== undefined) subtask.title = req.body.title;
    if (req.body.status !== undefined) subtask.status = req.body.status;
    if (req.body.assignee !== undefined) subtask.assignee = req.body.assignee;
    if (req.body.dueDate !== undefined) subtask.dueDate = req.body.dueDate;

    await task.save();
    sendSuccess(res, 'Subtask updated', { subtasks: task.subtasks });
  } catch (err) {
    next(err);
  }
};
