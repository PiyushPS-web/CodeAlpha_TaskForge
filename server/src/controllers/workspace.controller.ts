import { Request, Response, NextFunction } from 'express';
import Workspace from '../models/Workspace.model';
import User from '../models/User.model';
import { sendSuccess, sendCreated, sendPaginated, buildPagination, getPaginationParams } from '../utils/apiResponse.utils';
import { AppError, NotFoundError, ForbiddenError } from '../utils/AppError';
import { createActivity } from '../utils/activityLog.utils';
import mongoose from 'mongoose';

import fs from 'fs';
import path from 'path';

export const createWorkspace = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId!);
    const workspace = await Workspace.create({
      ...req.body,
      owner: userId,
      members: [{ user: userId, role: 'owner' }],
    });

    await createActivity({
      workspaceId: workspace._id,
      user: userId,
      action: 'created',
      entityType: 'workspace',
      entityId: workspace._id,
      entityTitle: workspace.name,
    });

    // Automatically create a physical folder & projects.json file for this workspace on disk
    try {
      const sanitizedFolder = workspace.name.replace(/[^a-zA-Z0-9-_]/g, '_');
      const rootDir = path.resolve(__dirname, '..', '..', '..');
      const workspacesDir = path.join(rootDir, 'workspaces');
      const targetDir = path.join(workspacesDir, sanitizedFolder);

      if (!fs.existsSync(workspacesDir)) {
        fs.mkdirSync(workspacesDir, { recursive: true });
      }
      if (!fs.existsSync(targetDir)) {
        fs.mkdirSync(targetDir, { recursive: true });
      }

      const initialProjectFileContent = {
        workspaceId: workspace._id.toString(),
        workspaceName: workspace.name,
        createdDate: new Date().toISOString(),
        projects: [
          {
            projectId: `proj-${Date.now()}`,
            name: `${workspace.name} Core Project`,
            status: 'active',
          }
        ]
      };

      fs.writeFileSync(
        path.join(targetDir, 'projects.json'),
        JSON.stringify(initialProjectFileContent, null, 2),
        'utf-8'
      );
      console.log(`📁 Physical workspace folder created: workspaces/${sanitizedFolder}`);
    } catch (fsErr) {
      console.error('⚠️ Failed to write workspace folder/file:', fsErr);
    }

    sendCreated(res, 'Workspace created', { workspace });
  } catch (err) { next(err); }
};

export const getMyWorkspaces = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { page, limit, skip } = getPaginationParams(req.query as Record<string, string>);
    const filter = { 'members.user': req.userId };
    const [workspaces, total] = await Promise.all([
      Workspace.find(filter)
        .populate('owner', 'name avatar email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Workspace.countDocuments(filter),
    ]);
    sendPaginated(res, 'Workspaces fetched', workspaces, buildPagination(page, limit, total));
  } catch (err) { next(err); }
};

export const getWorkspace = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const workspace = await Workspace.findById(req.params.id)
      .populate('owner', 'name avatar email')
      .populate('members.user', 'name avatar email');
    if (!workspace) throw new NotFoundError('Workspace');

    // Check membership
    const isMember = workspace.members.some(
      (m) => m.user._id.toString() === req.userId
    );
    if (!isMember) throw new ForbiddenError('Not a member of this workspace');

    sendSuccess(res, 'Workspace fetched', { workspace });
  } catch (err) { next(err); }
};

export const updateWorkspace = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) throw new NotFoundError('Workspace');

    const member = workspace.members.find(
      (m) => m.user.toString() === req.userId
    );
    if (!member || !['owner', 'admin'].includes(member.role)) {
      throw new ForbiddenError('Insufficient workspace permissions');
    }

    const allowed = ['name', 'description', 'logo', 'coverColor', 'settings'];
    const updates: Record<string, unknown> = {};
    allowed.forEach((field) => {
      if (req.body[field] !== undefined) updates[field] = req.body[field];
    });

    const updated = await Workspace.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    ).populate('members.user', 'name avatar email');

    await createActivity({
      workspaceId: workspace._id,
      user: new mongoose.Types.ObjectId(req.userId!),
      action: 'updated',
      entityType: 'workspace',
      entityId: workspace._id,
      entityTitle: workspace.name,
    });

    sendSuccess(res, 'Workspace updated', { workspace: updated });
  } catch (err) { next(err); }
};

export const deleteWorkspace = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) throw new NotFoundError('Workspace');

    if (workspace.owner.toString() !== req.userId) {
      throw new ForbiddenError('Only the workspace owner can delete it');
    }

    await Workspace.findByIdAndDelete(req.params.id);
    sendSuccess(res, 'Workspace deleted');
  } catch (err) { next(err); }
};

export const inviteMember = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email, role = 'member' } = req.body;
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) throw new NotFoundError('Workspace');

    const inviterMember = workspace.members.find(
      (m) => m.user.toString() === req.userId
    );
    if (!inviterMember || !['owner', 'admin'].includes(inviterMember.role)) {
      throw new ForbiddenError('You cannot invite members to this workspace');
    }

    const invitee = await User.findOne({ email: email.toLowerCase() });
    if (!invitee) throw new NotFoundError('User with that email');

    const alreadyMember = workspace.members.some(
      (m) => m.user.toString() === invitee._id.toString()
    );
    if (alreadyMember) throw new AppError('User is already a member', 409);

    workspace.members.push({
      user: invitee._id,
      role,
      joinedAt: new Date(),
    });
    await workspace.save();

    sendSuccess(res, 'Member invited successfully');
  } catch (err) { next(err); }
};

export const removeMember = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { memberId } = req.params;
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) throw new NotFoundError('Workspace');

    const requesterMember = workspace.members.find(
      (m) => m.user.toString() === req.userId
    );
    if (!requesterMember || !['owner', 'admin'].includes(requesterMember.role)) {
      throw new ForbiddenError('Insufficient permissions');
    }

    if (workspace.owner.toString() === memberId) {
      throw new AppError('Cannot remove the workspace owner', 400);
    }

    workspace.members = workspace.members.filter(
      (m) => m.user.toString() !== memberId
    );
    await workspace.save();

    sendSuccess(res, 'Member removed');
  } catch (err) { next(err); }
};

export const leaveWorkspace = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) throw new NotFoundError('Workspace');

    if (workspace.owner.toString() === req.userId) {
      throw new AppError('Owner cannot leave. Transfer ownership first.', 400);
    }

    workspace.members = workspace.members.filter(
      (m) => m.user.toString() !== req.userId
    );
    await workspace.save();
    sendSuccess(res, 'Left workspace successfully');
  } catch (err) { next(err); }
};
