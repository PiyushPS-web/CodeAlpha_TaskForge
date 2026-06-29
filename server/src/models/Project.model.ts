import mongoose, { Document, Schema } from 'mongoose';

export type ProjectStatus = 'active' | 'archived' | 'completed' | 'on-hold';
export type ProjectVisibility = 'public' | 'private' | 'workspace';
export type ProjectMemberRole = 'owner' | 'manager' | 'member' | 'guest';

export interface IProjectMember {
  user: mongoose.Types.ObjectId;
  role: ProjectMemberRole;
  joinedAt: Date;
}

export interface IProject extends Document {
  _id: mongoose.Types.ObjectId;
  workspaceId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  owner: mongoose.Types.ObjectId;
  members: IProjectMember[];
  status: ProjectStatus;
  visibility: ProjectVisibility;
  cover?: string;
  coverColor?: string;
  identifier: string; // e.g., "PROJ"
  deadline?: Date;
  startDate?: Date;
  emoji?: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const ProjectMemberSchema = new Schema<IProjectMember>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role: {
    type: String,
    enum: ['owner', 'manager', 'member', 'guest'],
    default: 'member',
  },
  joinedAt: { type: Date, default: Date.now },
});

const ProjectSchema = new Schema<IProject>(
  {
    workspaceId: {
      type: Schema.Types.ObjectId,
      ref: 'Workspace',
      required: true,
    },
    name: {
      type: String,
      required: [true, 'Project name is required'],
      trim: true,
      maxlength: [100, 'Project name cannot exceed 100 characters'],
    },
    description: {
      type: String,
      maxlength: [2000, 'Description cannot exceed 2000 characters'],
      default: '',
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    members: [ProjectMemberSchema],
    status: {
      type: String,
      enum: ['active', 'archived', 'completed', 'on-hold'],
      default: 'active',
    },
    visibility: {
      type: String,
      enum: ['public', 'private', 'workspace'],
      default: 'workspace',
    },
    cover: { type: String, default: '' },
    coverColor: { type: String, default: '#004ac6' },
    identifier: {
      type: String,
      uppercase: true,
      trim: true,
      maxlength: 6,
    },
    deadline: { type: Date },
    startDate: { type: Date },
    emoji: { type: String, default: '📋' },
    tags: [{ type: String, trim: true }],
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
  }
);

// Auto-generate identifier from name
ProjectSchema.pre('save', async function (next) {
  if (this.isNew && !this.identifier) {
    const base = this.name
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '')
      .substring(0, 4);
    const rand = Math.random().toString(36).toUpperCase().substr(2, 2);
    this.identifier = `${base}${rand}`;
  }
  next();
});

ProjectSchema.index({ workspaceId: 1 });
ProjectSchema.index({ owner: 1 });
ProjectSchema.index({ 'members.user': 1 });
ProjectSchema.index({ status: 1 });
ProjectSchema.index({ name: 'text', description: 'text' });

const Project = mongoose.model<IProject>('Project', ProjectSchema);
export default Project;
