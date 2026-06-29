// Shared TypeScript types for the frontend

export interface User {
  _id: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  role: 'admin' | 'member';
  isVerified: boolean;
  lastActive?: string;
}

export interface Workspace {
  _id: string;
  name: string;
  description?: string;
  logo?: string;
  coverColor?: string;
  owner: User;
  members: WorkspaceMember[];
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceMember {
  user: User;
  role: 'owner' | 'admin' | 'member' | 'viewer';
  joinedAt: string;
}

export interface Project {
  _id: string;
  name: string;
  description?: string;
  workspaceId: string;
  owner: User;
  members: ProjectMember[];
  status: 'active' | 'archived' | 'completed';
  visibility: 'public' | 'private';
  cover?: string;
  coverColor?: string;
  emoji?: string;
  tags?: string[];
  deadline?: string;
  startDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectMember {
  user: User;
  role: 'owner' | 'manager' | 'developer' | 'viewer';
  joinedAt: string;
}

export interface Board {
  _id: string;
  projectId: string;
  title: string;
  position: number;
  color: string;
  isDefault: boolean;
}

export type TaskPriority = 'urgent' | 'high' | 'medium' | 'low' | 'none';
export type TaskStatus = 'backlog' | 'todo' | 'in_progress' | 'in_review' | 'done';

export interface Task {
  _id: string;
  projectId: string;
  boardId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  labels: Label[];
  assignee?: User;
  reporter: User;
  dueDate?: string;
  startDate?: string;
  estimatedTime?: number;
  actualTime?: number;
  attachments?: Attachment[];
  checklist: ChecklistItem[];
  subtasks: Subtask[];
  position: number;
  identifier?: string;
  completedAt?: string;
  checklistProgress: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChecklistItem {
  _id: string;
  text: string;
  completed: boolean;
  completedAt?: string;
  completedBy?: User;
}

export interface Subtask {
  _id: string;
  title: string;
  status: TaskStatus;
  assignee?: User;
  dueDate?: string;
}

export interface Label {
  _id: string;
  name: string;
  color: string;
}

export interface Attachment {
  _id: string;
  filename: string;
  url: string;
  size: number;
  mimetype: string;
  uploadedBy: User;
  createdAt: string;
}

export interface Comment {
  _id: string;
  taskId: string;
  author: User;
  message: string;
  parentComment?: string;
  mentions: User[];
  edited: boolean;
  editedAt?: string;
  reactions: { emoji: string; users: User[] }[];
  replies?: Comment[];
  createdAt: string;
  updatedAt: string;
}

export interface ActivityLog {
  _id: string;
  user: User;
  action: string;
  entityType: string;
  entityTitle: string;
  createdAt: string;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNext: boolean;
  hasPrev: boolean;
}

export interface ApiResponse<T> {
  status: string;
  message: string;
  data: T;
}

export interface PaginatedResponse<T> {
  status: string;
  message: string;
  data: T[];
  pagination: PaginationMeta;
}
