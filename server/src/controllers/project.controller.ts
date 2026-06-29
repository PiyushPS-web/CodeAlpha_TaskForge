import { Request, Response, NextFunction } from 'express';
import Project from '../models/Project.model';
import Board from '../models/Board.model';
import Workspace from '../models/Workspace.model';
import { sendSuccess, sendCreated, sendPaginated, buildPagination, getPaginationParams } from '../utils/apiResponse.utils';
import { NotFoundError, ForbiddenError } from '../utils/AppError';
import { createActivity } from '../utils/activityLog.utils';
import mongoose from 'mongoose';

const DEFAULT_BOARDS = [
  { title: 'Backlog', position: 0, color: '#737686', isDefault: true },
  { title: 'Todo', position: 1, color: '#004ac6', isDefault: true },
  { title: 'In Progress', position: 2, color: '#d97706', isDefault: true },
  { title: 'In Review', position: 3, color: '#7c3aed', isDefault: true },
  { title: 'Done', position: 4, color: '#16a34a', isDefault: true },
];

export const createProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId!);
    const { workspaceId } = req.body;

    // Verify workspace membership
    const workspace = await Workspace.findById(workspaceId);
    if (!workspace) throw new NotFoundError('Workspace');
    const isMember = workspace.members.some((m) => m.user.toString() === req.userId);
    if (!isMember) throw new ForbiddenError('Not a member of this workspace');

    const project = await Project.create({
      ...req.body,
      owner: userId,
      members: [{ user: userId, role: 'owner' }],
    });

    // Create default boards
    await Board.insertMany(
      DEFAULT_BOARDS.map((b) => ({ ...b, projectId: project._id }))
    );

    await createActivity({
      projectId: project._id,
      workspaceId: new mongoose.Types.ObjectId(workspaceId),
      user: userId,
      action: 'created',
      entityType: 'project',
      entityId: project._id,
      entityTitle: project.name,
    });

    const populated = await project.populate('owner', 'name avatar');
    sendCreated(res, 'Project created', { project: populated });
  } catch (err) { next(err); }
};

export const getProjects = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query as Record<string, string>);
    const { workspaceId, status, search } = req.query;

    const filter: mongoose.FilterQuery<typeof Project> = {
      'members.user': req.userId,
    };
    if (workspaceId) filter.workspaceId = workspaceId;
    if (status) filter.status = status;
    if (search) filter.$text = { $search: search as string };

    const [projects, total] = await Promise.all([
      Project.find(filter)
        .populate('owner', 'name avatar')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(limit),
      Project.countDocuments(filter),
    ]);

    sendPaginated(res, 'Projects fetched', projects, buildPagination(page, limit, total));
  } catch (err) { next(err); }
};

export const getProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name avatar email')
      .populate('members.user', 'name avatar email');
    if (!project) throw new NotFoundError('Project');

    const isMember = project.members.some(
      (m) => (m.user as mongoose.Types.ObjectId).toString() === req.userId
    );
    if (!isMember) throw new ForbiddenError('Not a project member');

    const boards = await Board.find({ projectId: project._id }).sort({ position: 1 });
    sendSuccess(res, 'Project fetched', { project, boards });
  } catch (err) { next(err); }
};

export const updateProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new NotFoundError('Project');

    const member = project.members.find(
      (m) => m.user.toString() === req.userId
    );
    if (!member || !['owner', 'manager'].includes(member.role)) {
      throw new ForbiddenError('Insufficient project permissions');
    }

    const allowed = ['name', 'description', 'cover', 'coverColor', 'deadline', 'startDate', 'visibility', 'emoji', 'tags'];
    const updates: Record<string, unknown> = {};
    allowed.forEach((f) => { if (req.body[f] !== undefined) updates[f] = req.body[f]; });

    const updated = await Project.findByIdAndUpdate(req.params.id, updates, {
      new: true, runValidators: true,
    }).populate('owner', 'name avatar');

    await createActivity({
      projectId: project._id,
      user: new mongoose.Types.ObjectId(req.userId!),
      action: 'updated',
      entityType: 'project',
      entityId: project._id,
      entityTitle: project.name,
    });

    sendSuccess(res, 'Project updated', { project: updated });
  } catch (err) { next(err); }
};

export const deleteProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new NotFoundError('Project');
    if (project.owner.toString() !== req.userId)
      throw new ForbiddenError('Only owner can delete');
    await Project.findByIdAndDelete(req.params.id);
    await Board.deleteMany({ projectId: project._id });
    sendSuccess(res, 'Project deleted');
  } catch (err) { next(err); }
};

export const archiveProject = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) throw new NotFoundError('Project');
    const member = project.members.find((m) => m.user.toString() === req.userId);
    if (!member || !['owner', 'manager'].includes(member.role))
      throw new ForbiddenError('Insufficient permissions');

    const newStatus = project.status === 'archived' ? 'active' : 'archived';
    await Project.findByIdAndUpdate(req.params.id, { status: newStatus });

    await createActivity({
      projectId: project._id,
      user: new mongoose.Types.ObjectId(req.userId!),
      action: newStatus === 'archived' ? 'archived' : 'restored',
      entityType: 'project',
      entityId: project._id,
      entityTitle: project.name,
    });

    sendSuccess(res, `Project ${newStatus === 'archived' ? 'archived' : 'restored'}`);
  } catch (err) { next(err); }
};
