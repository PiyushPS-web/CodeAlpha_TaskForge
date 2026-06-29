import mongoose, { Document, Schema } from 'mongoose';

export type WorkspaceRole = 'owner' | 'admin' | 'manager' | 'member' | 'guest';

export interface IWorkspaceMember {
  user: mongoose.Types.ObjectId;
  role: WorkspaceRole;
  joinedAt: Date;
}

export interface IWorkspace extends Document {
  _id: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  owner: mongoose.Types.ObjectId;
  slug: string;
  logo?: string;
  coverColor?: string;
  members: IWorkspaceMember[];
  settings: {
    allowGuestAccess: boolean;
    defaultProjectVisibility: 'public' | 'private';
  };
  createdAt: Date;
  updatedAt: Date;
}

const WorkspaceMemberSchema = new Schema<IWorkspaceMember>({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role: {
    type: String,
    enum: ['owner', 'admin', 'manager', 'member', 'guest'],
    default: 'member',
  },
  joinedAt: { type: Date, default: Date.now },
});

const WorkspaceSchema = new Schema<IWorkspace>(
  {
    name: {
      type: String,
      required: [true, 'Workspace name is required'],
      trim: true,
      maxlength: [80, 'Workspace name cannot exceed 80 characters'],
    },
    description: {
      type: String,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    owner: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    slug: {
      type: String,
      unique: true,
      lowercase: true,
      trim: true,
    },
    logo: { type: String, default: '' },
    coverColor: { type: String, default: '#004ac6' },
    members: [WorkspaceMemberSchema],
    settings: {
      allowGuestAccess: { type: Boolean, default: false },
      defaultProjectVisibility: {
        type: String,
        enum: ['public', 'private'],
        default: 'private',
      },
    },
  },
  { timestamps: true, toJSON: { virtuals: true } }
);

// Auto-generate slug from name
WorkspaceSchema.pre('save', function (next) {
  if (this.isNew || this.isModified('name')) {
    this.slug =
      this.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') +
      '-' +
      Math.random().toString(36).substr(2, 5);
  }
  next();
});

WorkspaceSchema.index({ owner: 1 });
WorkspaceSchema.index({ 'members.user': 1 });
WorkspaceSchema.index({ slug: 1 });

const Workspace = mongoose.model<IWorkspace>('Workspace', WorkspaceSchema);
export default Workspace;
