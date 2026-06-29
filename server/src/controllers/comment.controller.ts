import { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import Comment from '../models/Comment.model';
import Task from '../models/Task.model';
import Project from '../models/Project.model';
import { sendSuccess, sendCreated } from '../utils/apiResponse.utils';
import { NotFoundError, ForbiddenError, AppError } from '../utils/AppError';

async function assertTaskAccess(taskId: string, userId: string) {
  const task = await Task.findById(taskId);
  if (!task) throw new NotFoundError('Task');
  const project = await Project.findById(task.projectId);
  if (!project) throw new NotFoundError('Project');
  const isMember = project.members.some((m) => m.user.toString() === userId);
  if (!isMember) throw new ForbiddenError('Not a project member');
  return { task, project };
}

export const getComments = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { taskId } = req.params as { taskId: string };
    await assertTaskAccess(taskId, req.userId!);

    const comments = await Comment.find({ taskId, parentComment: null })
      .populate('author', 'name avatar email')
      .populate({
        path: 'reactions.users',
        select: 'name avatar',
      })
      .sort({ createdAt: 1 });

    // Fetch replies
    const commentIds = comments.map((c) => c._id);
    const replies = await Comment.find({ parentComment: { $in: commentIds } })
      .populate('author', 'name avatar email')
      .sort({ createdAt: 1 });

    const commentsWithReplies = comments.map((comment) => ({
      ...comment.toJSON(),
      replies: replies.filter(
        (r) => r.parentComment?.toString() === comment._id.toString()
      ),
    }));

    sendSuccess(res, 'Comments fetched', { comments: commentsWithReplies });
  } catch (err) {
    next(err);
  }
};

export const createComment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { taskId } = req.params as { taskId: string };
    await assertTaskAccess(taskId, req.userId!);

    const comment = await Comment.create({
      taskId: new mongoose.Types.ObjectId(taskId),
      author: new mongoose.Types.ObjectId(req.userId!),
      message: req.body.message,
      parentComment: req.body.parentComment || null,
      mentions: req.body.mentions || [],
    });

    const populated = await comment.populate('author', 'name avatar email');
    sendCreated(res, 'Comment created', { comment: populated });
  } catch (err) {
    next(err);
  }
};

export const updateComment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) throw new NotFoundError('Comment');
    if (comment.author.toString() !== req.userId)
      throw new ForbiddenError('You can only edit your own comments');

    comment.message = req.body.message;
    comment.edited = true;
    comment.editedAt = new Date();
    await comment.save();

    const populated = await comment.populate('author', 'name avatar email');
    sendSuccess(res, 'Comment updated', { comment: populated });
  } catch (err) {
    next(err);
  }
};

export const deleteComment = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) throw new NotFoundError('Comment');

    const { task } = await assertTaskAccess(comment.taskId.toString(), req.userId!);
    const project = await Project.findById(task.projectId);
    const member = project!.members.find((m) => m.user.toString() === req.userId);
    const isOwnerOrManager = member && ['owner', 'manager'].includes(member.role);
    const isAuthor = comment.author.toString() === req.userId;

    if (!isAuthor && !isOwnerOrManager)
      throw new ForbiddenError('Cannot delete this comment');

    await Comment.findByIdAndDelete(req.params.commentId);
    // Delete replies too
    await Comment.deleteMany({ parentComment: comment._id });

    sendSuccess(res, 'Comment deleted');
  } catch (err) {
    next(err);
  }
};

export const toggleReaction = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { emoji } = req.body;
    if (!emoji) throw new AppError('Emoji is required', 400);

    const comment = await Comment.findById(req.params.commentId);
    if (!comment) throw new NotFoundError('Comment');
    await assertTaskAccess(comment.taskId.toString(), req.userId!);

    const userId = new mongoose.Types.ObjectId(req.userId!);
    const reactionIndex = comment.reactions.findIndex((r) => r.emoji === emoji);

    if (reactionIndex === -1) {
      // Add new reaction
      comment.reactions.push({ emoji, users: [userId] });
    } else {
      const reaction = comment.reactions[reactionIndex];
      const userIndex = reaction.users.findIndex((u) => u.toString() === req.userId);
      if (userIndex === -1) {
        // Add user to existing reaction
        reaction.users.push(userId);
      } else {
        // Remove user from reaction
        reaction.users.splice(userIndex, 1);
        if (reaction.users.length === 0) {
          comment.reactions.splice(reactionIndex, 1);
        }
      }
    }

    await comment.save();
    sendSuccess(res, 'Reaction toggled', { reactions: comment.reactions });
  } catch (err) {
    next(err);
  }
};
