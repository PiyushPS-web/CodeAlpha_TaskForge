import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd';
import type { DropResult } from '@hello-pangea/dnd';
import { format } from 'date-fns';
import api from '../../services/api';
import toast from 'react-hot-toast';

const mockBoards = [
  { _id: 'b1', title: 'Backlog', color: '#737686' },
  { _id: 'b2', title: 'Todo', color: '#004ac6' },
  { _id: 'b3', title: 'In Progress', color: '#2563eb' },
  { _id: 'b4', title: 'Done', color: '#15803d' },
];

interface Task {
  id: string;
  title: string;
  priority: 'low' | 'medium' | 'high' | 'urgent' | 'none';
  identifier: string;
  assigneeName: string;
  assigneeInitials: string;
  dueDate: string;
  progress?: number;
}

// Default board tasks templates
const defaultEngineeringTasks: Record<string, Task[]> = {
  b1: [
    { id: 't1', title: 'Optimize database queries for global edge nodes', priority: 'medium', identifier: 'HOR-1', assigneeName: 'JD', assigneeInitials: 'JD', dueDate: '2026-10-12' },
    { id: 't2', title: 'Update documentation for API v2 endpoints', priority: 'low', identifier: 'HOR-2', assigneeName: 'CW', assigneeInitials: 'CW', dueDate: '2026-06-25' },
  ],
  b2: [
    { id: 't3', title: 'Fix authentication leak in legacy mobile app', priority: 'high', identifier: 'HOR-3', assigneeName: 'AK', assigneeInitials: 'AK', dueDate: '2026-10-15' },
    { id: 't4', title: 'Write unit tests for core auth modules', priority: 'medium', identifier: 'HOR-4', assigneeName: 'TP', assigneeInitials: 'TP', dueDate: '2026-07-01' },
  ],
  b3: [
    { id: 't5', title: 'Redesign navigation shell for tablet viewports', priority: 'medium', identifier: 'HOR-5', assigneeName: 'SR', assigneeInitials: 'SR', dueDate: '2026-07-02', progress: 65 },
  ],
  b4: [
    { id: 't6', title: 'Drafting Q4 roadmap and vision statement', priority: 'none', identifier: 'HOR-6', assigneeName: 'JL', assigneeInitials: 'JL', dueDate: '2026-10-01' },
  ],
};

const defaultDesignTasks: Record<string, Task[]> = {
  b1: [
    { id: 't-d1', title: 'Conduct visual audit of competitor tools', priority: 'low', identifier: 'DSN-1', assigneeName: 'AK', assigneeInitials: 'AK', dueDate: '' },
  ],
  b2: [
    { id: 't-d2', title: 'Design low-fidelity mockups for settings panel', priority: 'medium', identifier: 'DSN-2', assigneeName: 'SR', assigneeInitials: 'SR', dueDate: '2026-07-15' },
  ],
  b3: [
    { id: 't-d3', title: 'Design high-fidelity dark/light components list', priority: 'high', identifier: 'DSN-3', assigneeName: 'AK', assigneeInitials: 'AK', dueDate: '2026-06-30', progress: 40 },
  ],
  b4: [
    { id: 't-d4', title: 'Define workspace logo library grids', priority: 'none', identifier: 'DSN-4', assigneeName: 'JL', assigneeInitials: 'JL', dueDate: '2026-06-10' },
  ],
};

const defaultMarketingTasks: Record<string, Task[]> = {
  b1: [
    { id: 't-m1', title: 'Write copy drafts for product launch email sequence', priority: 'medium', identifier: 'MKT-1', assigneeName: 'SR', assigneeInitials: 'SR', dueDate: '2026-07-20' },
  ],
  b2: [
    { id: 't-m2', title: 'Set up Google Analytics dashboards & custom properties', priority: 'high', identifier: 'MKT-2', assigneeName: 'JD', assigneeInitials: 'JD', dueDate: '2026-07-01' },
  ],
  b3: [
    { id: 't-m3', title: 'A/B test landing page headers for conversions', priority: 'medium', identifier: 'MKT-3', assigneeName: 'TP', assigneeInitials: 'TP', dueDate: '2026-07-05', progress: 80 },
  ],
  b4: [
    { id: 't-m4', title: 'Publish Q2 growth report announcement banner', priority: 'none', identifier: 'MKT-4', assigneeName: 'JL', assigneeInitials: 'JL', dueDate: '2026-06-15' },
  ],
};

const priorityConfig: Record<string, { label: string; bg: string; text: string; dot: string }> = {
  urgent: { label: 'Urgent', bg: '#fee2e2', text: '#b91c1c', dot: '#ba1a1a' },
  high:   { label: 'High',   bg: '#fee2e2', text: '#b91c1c', dot: '#ba1a1a' },
  medium: { label: 'Medium', bg: '#d0e1fb', text: '#004ac6', dot: '#004ac6' },
  low:    { label: 'Low',    bg: '#f2f4f6', text: '#434655', dot: '#737686' },
  none:   { label: 'Done',   bg: '#eceef0', text: '#434655', dot: '#15803d' },
};

interface BoardViewProps {
  projectId: string;
}

export default function BoardView({ projectId: _projectId }: BoardViewProps) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [workspaceName, setWorkspaceName] = useState('Loading...');
  const [tasks, setTasks] = useState<Record<string, Task[]>>({});
  const [isLoading, setIsLoading] = useState(true);

  // Filter states
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [showFilterDropdown, setShowFilterDropdown] = useState(false);

  // New Task Modal states
  const [showNewTaskModal, setShowNewTaskModal] = useState(false);
  const [showAddTask, setShowAddTask] = useState<string | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState('');
  
  const [newTaskForm, setNewTaskForm] = useState({
    title: '',
    columnId: 'b2',
    priority: 'medium',
    dueDate: '',
    assigneeInitials: 'AK',
  });

  const resolveWorkspace = async () => {
    try {
      setIsLoading(true);
      // Fetch workspaces list from MERN backend database
      const { data } = await api.get('/workspaces');
      const workspaces = data.data || [];

      let currentId = searchParams.get('workspace');
      let match = workspaces.find((w: any) => w._id === currentId);

      // If no valid workspaceId found in search params, fallback to first workspace
      if (!match && workspaces.length > 0) {
        match = workspaces[0];
        setSearchParams({ workspace: match._id });
        return;
      }

      if (match) {
        setWorkspaceName(match.name);
        loadWorkspaceTasks(match._id, match.name);
      } else {
        setWorkspaceName('New Team');
        loadWorkspaceTasks('new', 'New Team');
      }
    } catch (err) {
      toast.error('Failed to resolve workspace details');
    } finally {
      setIsLoading(false);
    }
  };

  const loadWorkspaceTasks = (wsId: string, name: string) => {
    const storageKey = `horizon_tasks_${wsId}`;
    const saved = localStorage.getItem(storageKey);
    if (saved) {
      try {
        setTasks(JSON.parse(saved));
        return;
      } catch { /* ignore */ }
    }

    // Seeding templates based on workspace name (Engineering, Design Studio, Marketing)
    let seeded: Record<string, Task[]>;
    if (name.toLowerCase().includes('engineering')) {
      seeded = defaultEngineeringTasks;
    } else if (name.toLowerCase().includes('design')) {
      seeded = defaultDesignTasks;
    } else if (name.toLowerCase().includes('marketing')) {
      seeded = defaultMarketingTasks;
    } else {
      seeded = {
        b1: [{ id: `t-seed-${Date.now()}`, title: 'First starter task in backlog', priority: 'medium', identifier: 'HOR-SEED', assigneeName: 'You', assigneeInitials: 'U', dueDate: '' }],
        b2: [], b3: [], b4: [],
      };
    }
    setTasks(seeded);
    localStorage.setItem(storageKey, JSON.stringify(seeded));
  };

  useEffect(() => {
    resolveWorkspace();
    setFilterPriority('all');
  }, [searchParams.get('workspace')]);

  const updateTasks = (newTasks: Record<string, Task[]>) => {
    const wsId = searchParams.get('workspace') || 'new';
    setTasks(newTasks);
    localStorage.setItem(`horizon_tasks_${wsId}`, JSON.stringify(newTasks));
  };

  const onDragEnd = (result: DropResult) => {
    if (!result.destination) return;
    const { source, destination } = result;
    if (source.droppableId === destination.droppableId && source.index === destination.index) return;

    const sourceBoard = [...(tasks[source.droppableId] || [])];
    const destBoard = source.droppableId === destination.droppableId
      ? sourceBoard
      : [...(tasks[destination.droppableId] || [])];

    const [moved] = sourceBoard.splice(source.index, 1);
    destBoard.splice(destination.index, 0, moved);

    const updated = {
      ...tasks,
      [source.droppableId]: sourceBoard,
      [destination.droppableId]: destBoard,
    };
    updateTasks(updated);
  };

  const handleAddInlineTask = (boardId: string) => {
    if (!newTaskTitle.trim()) return;
    const newTask: Task = {
      id: `t-${Date.now()}`,
      title: newTaskTitle.trim(),
      priority: 'none',
      identifier: `HOR-${Math.floor(Math.random() * 100) + 10}`,
      assigneeName: 'User',
      assigneeInitials: 'U',
      dueDate: '',
    };
    const updated = {
      ...tasks,
      [boardId]: [...(tasks[boardId] || []), newTask],
    };
    updateTasks(updated);
    setNewTaskTitle('');
    setShowAddTask(null);
  };

  const handleCreateTaskFromModal = () => {
    if (!newTaskForm.title.trim()) return;
    const newTask: Task = {
      id: `t-${Date.now()}`,
      title: newTaskForm.title.trim(),
      priority: newTaskForm.priority as any,
      identifier: `HOR-${Math.floor(Math.random() * 100) + 10}`,
      assigneeName: 'User',
      assigneeInitials: newTaskForm.assigneeInitials,
      dueDate: newTaskForm.dueDate,
    };
    const updated = {
      ...tasks,
      [newTaskForm.columnId]: [...(tasks[newTaskForm.columnId] || []), newTask],
    };
    updateTasks(updated);
    setNewTaskForm({
      title: '',
      columnId: 'b2',
      priority: 'medium',
      dueDate: '',
      assigneeInitials: 'AK',
    });
    setShowNewTaskModal(false);
  };

  const totalTasks = Object.values(tasks).reduce((acc, arr) => acc + arr.length, 0);

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
        <span className="spinner" style={{ borderColor: 'rgba(0, 74, 198, 0.2)', borderTopColor: 'var(--primary)', width: 28, height: 28, borderWidth: 3 }} />
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', gap: 20, position: 'relative' }}>
      {/* Board Header Info */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
            <span style={{
              fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em',
              background: 'rgba(0, 74, 198, 0.08)', color: 'var(--primary)',
              padding: '2px 8px', borderRadius: 'var(--radius-sm)'
            }}>
              Workspace: {workspaceName}
            </span>
          </div>
          
          <h2 style={{ fontSize: 24, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 2 }}>
            {workspaceName.toLowerCase().includes('engineering') ? 'Product Development Cycle 4 🚀' : 
             workspaceName.toLowerCase().includes('design') ? 'Creative Branding Sprint 🎨' :
             workspaceName.toLowerCase().includes('marketing') ? 'Q3 Product Launch Campaign 📣' :
             `${workspaceName} Project Board`}
          </h2>
          <p style={{ fontSize: 14, color: 'var(--on-surface-variant)' }}>
            Active Tasks: {totalTasks}
          </p>
        </div>

        {/* Member Avatars and Action Bar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{ display: 'flex', gap: -6 }}>
            {['AK', 'SR', 'JL'].map((init, idx) => (
              <div
                key={init}
                className="avatar avatar-sm"
                style={{
                  marginLeft: idx > 0 ? -8 : 0,
                  border: '2px solid var(--surface-container-lowest)',
                  fontSize: 10,
                  fontWeight: 700,
                }}
              >
                {init}
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 8, position: 'relative' }}>
            {/* Filter Toggle Button */}
            <button 
              className={`btn btn-secondary btn-sm ${filterPriority !== 'all' ? 'active-glow' : ''}`}
              onClick={() => setShowFilterDropdown(!showFilterDropdown)}
              style={{ borderColor: filterPriority !== 'all' ? 'var(--primary)' : undefined }}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>filter_list</span>
              Filter
            </button>

            {/* Filter Dropdown Popover */}
            {showFilterDropdown && (
              <div className="glass-card" style={{
                position: 'absolute', top: '100%', right: 100, marginTop: 6,
                zIndex: 90, width: 180, padding: 6, display: 'flex', flexDirection: 'column', gap: 2,
              }}>
                <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--outline)', padding: '6px 8px 4px', textTransform: 'uppercase' }}>
                  Filter by Priority
                </div>
                {[
                  { value: 'all', label: 'All Priorities' },
                  { value: 'low', label: 'Low Only' },
                  { value: 'medium', label: 'Medium Only' },
                  { value: 'high', label: 'High Only' },
                  { value: 'urgent', label: 'Urgent Only' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    onClick={() => {
                      setFilterPriority(opt.value);
                      setShowFilterDropdown(false);
                    }}
                    style={{
                      background: filterPriority === opt.value ? 'rgba(0, 74, 198, 0.08)' : 'transparent',
                      border: 'none', color: filterPriority === opt.value ? 'var(--primary)' : 'var(--on-surface-variant)',
                      padding: '8px 10px', fontSize: 13, borderRadius: 'var(--radius)', textAlign: 'left',
                      cursor: 'pointer', fontWeight: filterPriority === opt.value ? 600 : 500,
                      width: '100%',
                    }}
                    onMouseEnter={(e) => {
                      if (filterPriority !== opt.value) e.currentTarget.style.background = 'var(--surface-container-low)';
                    }}
                    onMouseLeave={(e) => {
                      if (filterPriority !== opt.value) e.currentTarget.style.background = 'transparent';
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}

            {/* Main New Task Button */}
            <button 
              className="btn btn-primary btn-sm"
              onClick={() => setShowNewTaskModal(true)}
            >
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
              New Task
            </button>
          </div>
        </div>
      </div>

      {/* Kanban Board Container */}
      <DragDropContext onDragEnd={onDragEnd}>
        <div className="board-container scroll-hide">
          {mockBoards.map((board) => {
            const rawTasks = tasks[board._id] || [];
            const boardTasks = rawTasks.filter(task => 
              filterPriority === 'all' || task.priority === filterPriority
            );

            return (
              <div key={board._id} className="board-column">
                {/* Column Header */}
                <div className="board-column-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <div className="board-column-dot" style={{ background: board.color }} />
                    <span style={{ fontWeight: 600, fontSize: 14, color: 'var(--on-surface)' }}>{board.title}</span>
                    <span
                      style={{
                        padding: '1px 8px',
                        background: 'var(--surface-container)',
                        color: 'var(--on-surface-variant)',
                        borderRadius: 'var(--radius-full)',
                        fontSize: 11,
                        fontWeight: 600,
                      }}
                    >
                      {boardTasks.length}
                    </span>
                  </div>
                  <button
                    className="btn btn-ghost btn-icon"
                    onClick={() => setShowAddTask(board._id)}
                    style={{ padding: 4 }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: 18, color: 'var(--outline)' }}>
                      add
                    </span>
                  </button>
                </div>

                {/* Droppable Task Area */}
                <Droppable droppableId={board._id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className="board-tasks"
                      style={{
                        background: snapshot.isDraggingOver ? 'rgba(0, 74, 198, 0.02)' : 'transparent',
                        transition: 'background 0.2s ease',
                      }}
                    >
                      {boardTasks.map((task, index) => {
                        const pConf = priorityConfig[task.priority] || priorityConfig.none;
                        const isOverdue = task.dueDate && new Date(task.dueDate) < new Date() && task.priority !== 'none';
                        const isCompleted = board.title === 'Done';

                        return (
                          <Draggable key={task.id} draggableId={task.id} index={index}>
                            {(dragProvided, dragSnapshot) => (
                              <div
                                ref={dragProvided.innerRef}
                                {...dragProvided.draggableProps}
                                {...dragProvided.dragHandleProps}
                                className={`glass-card task-card ${isCompleted ? 'done-task' : ''}`}
                                style={{
                                  ...dragProvided.draggableProps.style,
                                  opacity: dragSnapshot.isDragging ? 0.95 : isCompleted ? 0.6 : 1,
                                  boxShadow: dragSnapshot.isDragging ? 'var(--shadow-md)' : 'var(--shadow-sm)',
                                  borderLeft: task.priority === 'high' || task.priority === 'urgent'
                                    ? '4px solid var(--error)'
                                    : dragSnapshot.isDragging
                                    ? '1px solid var(--primary)'
                                    : '1px solid rgba(195, 198, 215, 0.3)',
                                }}
                              >
                                {/* Priority badge and handle */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                  <span
                                    className="badge"
                                    style={{
                                      background: pConf.bg,
                                      color: pConf.text,
                                      fontSize: 10,
                                      fontWeight: 700,
                                      textTransform: 'uppercase',
                                      letterSpacing: '0.04em',
                                      padding: '2px 6px',
                                    }}
                                  >
                                    {pConf.label}
                                  </span>
                                  <span
                                    className="material-symbols-outlined"
                                    style={{
                                      fontSize: 18,
                                      color: 'var(--outline)',
                                      opacity: 0.3,
                                      cursor: 'grab',
                                    }}
                                  >
                                    drag_indicator
                                  </span>
                                </div>

                                {/* Title */}
                                <h4
                                  style={{
                                    fontSize: 13,
                                    fontWeight: 500,
                                    color: 'var(--on-surface)',
                                    lineHeight: 1.4,
                                    textDecoration: isCompleted ? 'line-through' : 'none',
                                  }}
                                >
                                  {task.title}
                                </h4>

                                {/* Progress Bar if present */}
                                {task.progress !== undefined && (
                                  <div style={{ marginTop: 2, marginBottom: 4 }}>
                                    <div className="progress-bar" style={{ height: 5 }}>
                                      <div className="progress-fill" style={{ width: `${task.progress}%`, background: 'var(--primary)' }} />
                                    </div>
                                  </div>
                                )}

                                {/* Meta section */}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 4 }}>
                                  {isCompleted ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--primary)' }}>
                                      <span className="material-symbols-outlined" style={{ fontSize: 16, fontVariationSettings: "'FILL' 1" }}>
                                        check_circle
                                      </span>
                                      <span style={{ fontSize: 11, fontWeight: 600 }}>Completed</span>
                                    </div>
                                  ) : task.progress !== undefined ? (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--primary)', fontWeight: 600 }}>
                                      <span className="material-symbols-outlined" style={{ fontSize: 16 }}>timer</span>
                                      <span style={{ fontSize: 11 }}>{task.progress}% Done</span>
                                    </div>
                                  ) : task.dueDate ? (
                                    <div
                                      style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 4,
                                        color: isOverdue ? 'var(--error)' : 'var(--on-surface-variant)',
                                      }}
                                    >
                                      <span className="material-symbols-outlined" style={{ fontSize: 15 }}>
                                        {isOverdue ? 'event_busy' : 'calendar_today'}
                                      </span>
                                      <span style={{ fontSize: 11, fontWeight: 500 }}>
                                        {isOverdue ? 'Overdue' : format(new Date(task.dueDate), 'MMM dd')}
                                      </span>
                                    </div>
                                  ) : (
                                    <div />
                                  )}

                                  {/* Assignee Avatar */}
                                  <div className="avatar avatar-sm" style={{ width: 22, height: 22, fontSize: 8 }}>
                                    {task.assigneeInitials}
                                  </div>
                                </div>
                              </div>
                            )}
                          </Draggable>
                        );
                      })}
                      {provided.placeholder}

                      {/* Inline task creator */}
                      {showAddTask === board._id && (
                        <div style={{ padding: 4 }}>
                          <input
                            autoFocus
                            className="standalone"
                            placeholder="Optimize edge network sync..."
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleAddInlineTask(board._id);
                              if (e.key === 'Escape') setShowAddTask(null);
                            }}
                            style={{ padding: '8px 10px', fontSize: 13, marginBottom: 6 }}
                          />
                          <div style={{ display: 'flex', gap: 4 }}>
                            <button className="btn btn-primary btn-sm" onClick={() => handleAddInlineTask(board._id)}>Add</button>
                            <button className="btn btn-ghost btn-sm" onClick={() => setShowAddTask(null)}>Cancel</button>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            );
          })}
        </div>
      </DragDropContext>

      {/* Main New Task Creator Modal */}
      {showNewTaskModal && (
        <div className="modal-overlay" onClick={() => setShowNewTaskModal(false)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 600 }}>Create New Task</h3>
                <button className="btn btn-ghost btn-icon" onClick={() => setShowNewTaskModal(false)} style={{ padding: 4 }}>
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="input-group">
                  <label className="label">Task Title</label>
                  <input
                    autoFocus
                    className="standalone"
                    placeholder="e.g. Write integration test suites"
                    value={newTaskForm.title}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, title: e.target.value })}
                  />
                </div>

                <div className="input-group">
                  <label className="label">Stage / Column</label>
                  <select
                    className="standalone"
                    value={newTaskForm.columnId}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, columnId: e.target.value })}
                    style={{ background: 'var(--surface-container-low)', padding: '10px var(--space-md)', borderRadius: 'var(--radius)', border: '1px solid rgba(195,198,215,0.5)', width: '100%' }}
                  >
                    {mockBoards.map((b) => (
                      <option key={b._id} value={b._id}>{b.title}</option>
                    ))}
                  </select>
                </div>

                <div className="input-group">
                  <label className="label">Priority</label>
                  <select
                    className="standalone"
                    value={newTaskForm.priority}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, priority: e.target.value })}
                    style={{ background: 'var(--surface-container-low)', padding: '10px var(--space-md)', borderRadius: 'var(--radius)', border: '1px solid rgba(195,198,215,0.5)', width: '100%' }}
                  >
                    <option value="none">None (Done)</option>
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>

                <div className="input-group">
                  <label className="label">Due Date</label>
                  <input
                    type="date"
                    className="standalone"
                    value={newTaskForm.dueDate}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, dueDate: e.target.value })}
                  />
                </div>

                <div className="input-group">
                  <label className="label">Assignee</label>
                  <select
                    className="standalone"
                    value={newTaskForm.assigneeInitials}
                    onChange={(e) => setNewTaskForm({ ...newTaskForm, assigneeInitials: e.target.value })}
                    style={{ background: 'var(--surface-container-low)', padding: '10px var(--space-md)', borderRadius: 'var(--radius)', border: '1px solid rgba(195,198,215,0.5)', width: '100%' }}
                  >
                    <option value="AK">Alex Kim (AK)</option>
                    <option value="SR">Sam Rivera (SR)</option>
                    <option value="JL">Jordan Lee (JL)</option>
                    <option value="U">You (U)</option>
                  </select>
                </div>

                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                  <button className="btn btn-secondary" onClick={() => setShowNewTaskModal(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={handleCreateTaskFromModal} disabled={!newTaskForm.title.trim()}>
                    Create Task
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
