import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';

interface Subtask {
  id: string;
  text: string;
  done: boolean;
}

interface TaskComment {
  id: string;
  author: string;
  avatar: string;
  text: string;
  time: string;
}

interface Task {
  id: string;
  identifier: string;
  title: string;
  project: string;
  priority: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'To Do' | 'In Progress' | 'Review' | 'Done';
  progress: number;
  dueDate: string;
  assigneeName: string;
  assigneeInitials: string;
  estimatedTime: string;
  commentsCount: number;
  attachmentsCount: number;
  description: string;
  labels: string[];
  checklist: Subtask[];
  comments: TaskComment[];
}

interface Workspace {
  _id: string;
  name: string;
  description: string;
}

export default function MyTasksPage() {
  // Navigation / View states
  const [currentView, setCurrentView] = useState<'kanban' | 'list' | 'calendar' | 'analytics' | 'empty' | 'loading' | 'error'>('kanban');
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [newCommentText, setNewCommentText] = useState('');

  // Workspaces state
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [selectedWorkspace, setSelectedWorkspace] = useState<string>('all');

  // Primary dataset
  const [tasks, setTasks] = useState<Task[]>([
    {
      id: 't1',
      identifier: 'PV-101',
      title: 'Build Global Search API',
      project: 'TaskForge',
      priority: 'High',
      status: 'To Do',
      progress: 0,
      dueDate: 'Tomorrow',
      assigneeName: 'Alex Chen',
      assigneeInitials: 'AC',
      estimatedTime: '6 Hours',
      commentsCount: 3,
      attachmentsCount: 1,
      description: 'Implement a fuzzy search algorithm across all workspaces, developers, and discussions. Need to ensure response times are under 50ms using Redis caching.',
      labels: ['Backend', 'API', 'Search'],
      checklist: [
        { id: 'c1', text: 'Set up Elasticsearch indices', done: false },
        { id: 'c2', text: 'Write database fuzzy query middleware', done: false },
        { id: 'c3', text: 'Connect Redis edge caching', done: false },
      ],
      comments: [
        { id: 'co1', author: 'Sarah Williams', avatar: 'SW', text: 'Should we support auto-suggestions as they type?', time: '3 hours ago' },
        { id: 'co2', author: 'Alex Chen', avatar: 'AC', text: 'Yes, that is planned in the search suggestions subtask.', time: '2 hours ago' },
      ],
    },
    {
      id: 't2',
      identifier: 'PV-102',
      title: 'Real-time Messaging System',
      project: 'TaskForge',
      priority: 'Critical',
      status: 'In Progress',
      progress: 82,
      dueDate: 'Today',
      assigneeName: 'Alex Chen',
      assigneeInitials: 'AC',
      estimatedTime: '12 Hours',
      commentsCount: 14,
      attachmentsCount: 3,
      description: 'Connect Socket.io connections for direct channels, instant status receipts, typing events, and file sharing integration.',
      labels: ['Backend', 'Socket.io', 'Frontend'],
      checklist: [
        { id: 'ch1', text: 'Socket Connection setup', done: true },
        { id: 'ch2', text: 'Typing Indicator logic', done: true },
        { id: 'ch3', text: 'Read Receipts & Delivery status', done: true },
        { id: 'ch4', text: 'File Upload pipeline', done: false },
        { id: 'ch5', text: 'Message Reactions triggers', done: false },
      ],
      comments: [
        { id: 'co3', author: 'Rahul Sharma', avatar: 'RS', text: 'Let me know if you need backend database schema optimization for message persistence.', time: '1 hour ago' },
      ],
    },
    {
      id: 't3',
      identifier: 'PV-103',
      title: 'Design Mobile Navigation',
      project: 'TaskForge',
      priority: 'Medium',
      status: 'To Do',
      progress: 10,
      dueDate: 'Jun 30',
      assigneeName: 'Emily Johnson',
      assigneeInitials: 'EJ',
      estimatedTime: '4 Hours',
      commentsCount: 1,
      attachmentsCount: 2,
      description: 'Create low and high-fidelity prototypes in Figma for the collapsible mobile drawer, gestures swipe interactions, and persistent bottom tabs.',
      labels: ['UI/UX', 'Mobile', 'Design'],
      checklist: [
        { id: 'ch6', text: 'Figma layout wireframe creation', done: true },
        { id: 'ch7', text: 'Dark & Light prototyping switchers', done: false },
      ],
      comments: [],
    },
    {
      id: 't4',
      identifier: 'PV-104',
      title: 'Project Analytics Dashboard',
      project: 'TaskForge',
      priority: 'High',
      status: 'In Progress',
      progress: 74,
      dueDate: 'Friday',
      assigneeName: 'Sarah Williams',
      assigneeInitials: 'SW',
      estimatedTime: '8 Hours',
      commentsCount: 6,
      attachmentsCount: 0,
      description: 'Design and build the analytics widgets using SVG charts to show sprint velocity, project views, and engagement metrics.',
      labels: ['Charts', 'Dashboard', 'Frontend'],
      checklist: [
        { id: 'ch8', text: 'Configure custom SVG line graphs', done: true },
        { id: 'ch9', text: 'Integrate metrics endpoint API calls', done: false },
      ],
      comments: [],
    },
    {
      id: 't5',
      identifier: 'PV-105',
      title: 'Google OAuth Integration',
      project: 'TaskForge',
      priority: 'High',
      status: 'Review',
      progress: 95,
      dueDate: 'Yesterday',
      assigneeName: 'Michael Brown',
      assigneeInitials: 'MB',
      estimatedTime: '5 Hours',
      commentsCount: 2,
      attachmentsCount: 1,
      description: 'Waiting for OAuth credentials client approval on Google Cloud Console. Logic is fully tested and ready to merge.',
      labels: ['Authentication', 'Security'],
      checklist: [
        { id: 'ch10', text: 'Write passport strategy module', done: true },
        { id: 'ch11', text: 'Configure client secrets vault', done: true },
      ],
      comments: [],
    },
    {
      id: 't6',
      identifier: 'PV-106',
      title: 'JWT Authentication Flow',
      project: 'TaskForge',
      priority: 'High',
      status: 'Done',
      progress: 100,
      dueDate: 'Completed',
      assigneeName: 'Alex Chen',
      assigneeInitials: 'AC',
      estimatedTime: '8 Hours',
      commentsCount: 9,
      attachmentsCount: 0,
      description: 'Implemented access and refresh token authentication with secure HttpOnly cookies storage.',
      labels: ['Authentication', 'Security', 'Backend'],
      checklist: [
        { id: 'ch12', text: 'Configure cookie encryption keys', done: true },
        { id: 'ch13', text: 'Setup interceptor routes whitelist', done: true },
      ],
      comments: [],
    },
  ]);

  // Load workspaces dynamically
  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        const { data } = await api.get('/workspaces');
        setWorkspaces(data.data || []);
      } catch (err) {
        console.error('Failed to load workspaces in tasks', err);
      }
    };
    fetchWorkspaces();
  }, []);

  // Map task categories to workspaces dynamically
  const getWorkspaceIdByName = (nameKeyword: string) => {
    const found = workspaces.find((ws) =>
      ws.name.toLowerCase().includes(nameKeyword.toLowerCase())
    );
    return found ? found._id : 'all';
  };

  const filteredTasks = tasks.filter((t) => {
    if (selectedWorkspace === 'all') return true;

    // Classify task relevance
    let taskWorkspaceKeyword = 'engineering'; // Default to Engineering
    if (
      t.title.toLowerCase().includes('design') ||
      t.title.toLowerCase().includes('mobile') ||
      t.title.toLowerCase().includes('analytics')
    ) {
      taskWorkspaceKeyword = 'design';
    } else if (
      t.title.toLowerCase().includes('marketing') ||
      t.labels.some((l) => l.toLowerCase().includes('marketing'))
    ) {
      taskWorkspaceKeyword = 'marketing';
    }

    const targetWsId = getWorkspaceIdByName(taskWorkspaceKeyword);
    return targetWsId === selectedWorkspace;
  });

  // Calculate statistics from filtered tasks
  const stats = {
    total: filteredTasks.length,
    completed: filteredTasks.filter((t) => t.status === 'Done').length,
    inProgress: filteredTasks.filter((t) => t.status === 'In Progress').length,
    todo: filteredTasks.filter((t) => t.status === 'To Do').length,
    blocked: filteredTasks.filter((t) => t.status === 'Review').length, // Treated Review as pending/blocked actions
    progress:
      filteredTasks.length > 0
        ? Math.round(
            (filteredTasks.filter((t) => t.status === 'Done').length /
              filteredTasks.length) *
              100
          )
        : 0,
  };

  // Quick Goal list
  const [goals, setGoals] = useState([
    { text: 'Review Pull Requests', done: true },
    { text: 'Complete Messaging API', done: true },
    { text: 'Finish Search Endpoint', done: false },
    { text: 'Merge Dashboard Improvements', done: false },
    { text: 'Respond to Contributor Applications', done: false },
  ]);

  const toggleGoal = (idx: number) => {
    const updated = [...goals];
    updated[idx].done = !updated[idx].done;
    setGoals(updated);
    toast.success('Sprint goal updated');
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
    setIsDrawerOpen(true);
  };

  const handleToggleSubtask = (subtaskId: string) => {
    if (!selectedTask) return;
    const updatedChecklist = selectedTask.checklist.map((item) =>
      item.id === subtaskId ? { ...item, done: !item.done } : item
    );
    const completedCount = updatedChecklist.filter((c) => c.done).length;
    const newProgress = Math.round((completedCount / updatedChecklist.length) * 100);

    const updatedTask = {
      ...selectedTask,
      checklist: updatedChecklist,
      progress: newProgress,
      status: newProgress === 100 ? ('Done' as const) : selectedTask.status,
    };

    setSelectedTask(updatedTask);
    setTasks(tasks.map((t) => (t.id === selectedTask.id ? updatedTask : t)));
    toast.success('Subtask updated');
  };

  const handleAddComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim() || !selectedTask) return;

    const newComment: TaskComment = {
      id: `c_${Date.now()}`,
      author: 'Alex Chen (You)',
      avatar: 'AC',
      text: newCommentText.trim(),
      time: 'Just now',
    };

    const updatedTask: Task = {
      ...selectedTask,
      commentsCount: selectedTask.commentsCount + 1,
      comments: [...selectedTask.comments, newComment],
    };

    setSelectedTask(updatedTask);
    setTasks(tasks.map((t) => (t.id === selectedTask.id ? updatedTask : t)));
    setNewCommentText('');
    toast.success('Comment added');
  };

  const handleCreateTask = () => {
    const newT: Task = {
      id: `t_${Date.now()}`,
      identifier: `PV-${100 + tasks.length + 1}`,
      title: 'New High Priority Task',
      project: 'TaskForge',
      priority: 'High',
      status: 'To Do',
      progress: 0,
      dueDate: 'Tomorrow',
      assigneeName: 'Alex Chen',
      assigneeInitials: 'AC',
      estimatedTime: '2 Hours',
      commentsCount: 0,
      attachmentsCount: 0,
      description: 'Brand new task created via top navigation builder.',
      labels: ['New', 'Frontend'],
      checklist: [],
      comments: [],
    };
    setTasks([newT, ...tasks]);
    toast.success('New task created successfully!');
  };

  const priorityColors = {
    Critical: { label: 'Critical', bg: '#fee2e2', text: '#ef4444', dot: '#ef4444' },
    High: { label: 'High', bg: '#ffedd5', text: '#f97316', dot: '#f97316' },
    Medium: { label: 'Medium', bg: '#fef9c3', text: '#eab308', dot: '#eab308' },
    Low: { label: 'Low', bg: '#f3f4f6', text: '#6b7280', dot: '#6b7280' },
  };

  return (
    <div style={{
      fontFamily: "'Inter', sans-serif",
      background: '#ffffff',
      color: '#0f172a',
      minHeight: '100vh',
      display: 'flex',
      flexDirection: 'column',
      position: 'relative',
      overflowX: 'hidden'
    }}>
      
      {/* CSS overrides for global Vercel/Linear light-theme feel */}
      <style dangerouslySetInnerHTML={{ __html: `
        :root {
          --surface-container-lowest: #ffffff !important;
          --background: #ffffff !important;
          --on-background: #0f172a !important;
          --surface: #ffffff !important;
        }
        body {
          background-color: #ffffff !important;
          color: #0f172a !important;
        }
        .linear-header {
          border-bottom: 1px solid #e2e8f0;
          padding: 16px 24px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }
        .linear-card {
          background: #ffffff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px;
          transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.05);
        }
        .linear-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 4px 12px 0 rgba(0, 0, 0, 0.08);
          border-color: #cbd5e1;
        }
        .view-btn {
          background: none;
          border: none;
          color: #64748b;
          font-weight: 500;
          font-size: 13px;
          padding: 6px 12px;
          border-radius: 6px;
          cursor: pointer;
          transition: all 0.15s ease;
          display: flex;
          align-items: center;
          gap: 6px;
        }
        .view-btn.active {
          color: #0f172a;
          background: #f1f5f9;
        }
        .view-btn:hover:not(.active) {
          background: #f8fafc;
          color: #0f172a;
        }
        .drawer-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(15, 23, 42, 0.2);
          backdrop-filter: blur(2px);
          z-index: 1000;
          opacity: 0;
          pointer-events: none;
          transition: opacity 0.2s ease;
        }
        .drawer-overlay.open {
          opacity: 1;
          pointer-events: auto;
        }
        .drawer {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 500px;
          max-width: 90%;
          background: #ffffff;
          box-shadow: -4px 0 24px rgba(15, 23, 42, 0.12);
          z-index: 1001;
          transform: translateX(100%);
          transition: transform 0.2s cubic-bezier(0.4, 0, 0.2, 1);
          display: flex;
          flex-direction: column;
        }
        .drawer.open {
          transform: translateX(0);
        }
        .skeleton-line {
          height: 12px;
          background: #e2e8f0;
          border-radius: 4px;
          animation: pulse 1.5s infinite;
        }
        @keyframes pulse {
          0% { opacity: 0.6; }
          50% { opacity: 1; }
          100% { opacity: 0.6; }
        }
      ` }} />

      {/* Top Navigation Row (Vercel Style) */}
      <nav className="linear-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, width: '60%' }}>
          {/* Active Workspace Selector Dropdown */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #e2e8f0', padding: '4px 12px', borderRadius: 8, background: '#f8fafc' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#64748b' }}>workspaces</span>
            <select
              value={selectedWorkspace}
              onChange={(e) => {
                setSelectedWorkspace(e.target.value);
                toast.success('Workspace filter updated');
              }}
              style={{
                border: 'none', background: 'transparent', outline: 'none',
                fontSize: 13, fontWeight: 600, color: '#0f172a', cursor: 'pointer',
                paddingRight: 6
              }}
            >
              <option value="all">All Workspaces</option>
              {workspaces.map((ws) => (
                <option key={ws._id} value={ws._id}>
                  {ws.name}
                </option>
              ))}
            </select>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #e2e8f0', borderRadius: 8, padding: '4px 10px', width: 280, background: '#ffffff' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#94a3b8' }}>search</span>
            <input type="text" placeholder="Search tasks, issues, roadmap..." style={{ border: 'none', outline: 'none', fontSize: 12, width: '100%' }} />
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button onClick={handleCreateTask} className="btn btn-primary btn-sm" style={{ height: 36, background: '#3b82f6', color: '#ffffff', border: 'none', borderRadius: 8, padding: '0 16px', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>add</span>
            Create Task
          </button>
          <div className="avatar avatar-sm" style={{ background: '#3b82f6', color: '#ffffff', fontWeight: 700 }}>
            AC
          </div>
        </div>
      </nav>

      {/* Header and Filter bar */}
      <header style={{ padding: '24px 24px 12px 24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 16 }}>
          <div>
            <h1 style={{ fontSize: 24, fontWeight: 700, letterSpacing: '-0.02em', color: '#0f172a', margin: 0 }}>My Tasks</h1>
            <p style={{ fontSize: 13, color: '#64748b', marginTop: 4, marginBottom: 0 }}>Track your work, manage priorities, and ship features faster.</p>
          </div>

          {/* View Toggles (Kanban, List, Calendar, Analytics) & Testing states */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, background: '#f8fafc', padding: 4, borderRadius: 8, border: '1px solid #e2e8f0' }}>
            <button onClick={() => setCurrentView('kanban')} className={`view-btn ${currentView === 'kanban' ? 'active' : ''}`}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>view_week</span> Kanban
            </button>
            <button onClick={() => setCurrentView('list')} className={`view-btn ${currentView === 'list' ? 'active' : ''}`}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>format_list_bulleted</span> List
            </button>
            <button onClick={() => setCurrentView('calendar')} className={`view-btn ${currentView === 'calendar' ? 'active' : ''}`}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>calendar_month</span> Calendar
            </button>
            <button onClick={() => setCurrentView('analytics')} className={`view-btn ${currentView === 'analytics' ? 'active' : ''}`}>
              <span className="material-symbols-outlined" style={{ fontSize: 16 }}>analytics</span> Analytics & Workload
            </button>
            <div style={{ width: 1, background: '#cbd5e1', margin: '4px 2px' }} />
            <button onClick={() => setCurrentView('empty')} className={`view-btn ${currentView === 'empty' ? 'active' : ''}`} style={{ fontSize: 11, padding: '4px 8px' }}>
              Empty State
            </button>
            <button onClick={() => setCurrentView('loading')} className={`view-btn ${currentView === 'loading' ? 'active' : ''}`} style={{ fontSize: 11, padding: '4px 8px' }}>
              Loading State
            </button>
            <button onClick={() => setCurrentView('error')} className={`view-btn ${currentView === 'error' ? 'active' : ''}`} style={{ fontSize: 11, padding: '4px 8px' }}>
              Error State
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main style={{ flex: 1, padding: '12px 24px 24px 24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
        
        {/* KPI Row (Linear Style) */}
        {currentView !== 'loading' && currentView !== 'error' && currentView !== 'empty' && (
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 14 }}>
            {[
              { label: 'Active Tasks', value: stats.total, change: 'Across filtered', icon: 'bolt', color: '#3b82f6' },
              { label: 'Completed Tasks', value: stats.completed, change: 'Done status', icon: 'check_circle', color: '#10b981' },
              { label: 'Overdue Tasks', value: filteredTasks.filter(t => t.dueDate === 'Yesterday').length, change: 'Requires focus', icon: 'error', color: '#ef4444' },
              { label: 'Blocked Tasks', value: stats.blocked, change: 'Waiting Review', icon: 'lock', color: '#f59e0b' },
              { label: 'Sprint Progress', value: `${stats.progress}%`, change: 'Sprint 14', icon: 'speed', color: '#8b5cf6' },
              { label: 'Productivity Score', value: '94 XP', change: 'Top 5%', icon: 'military_tech', color: '#3b82f6' }
            ].map((card) => (
              <div key={card.label} className="linear-card" style={{ padding: 14, display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 11, color: '#64748b', fontWeight: 600 }}>{card.label}</span>
                  <span className="material-symbols-outlined" style={{ fontSize: 16, color: card.color }}>{card.icon}</span>
                </div>
                <div>
                  <h3 style={{ fontSize: 22, fontWeight: 700, color: '#0f172a', margin: 0 }}>{card.value}</h3>
                  <span style={{ fontSize: 10, color: '#64748b' }}>{card.change}</span>
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ─── KANBAN VIEW ─── */}
        {currentView === 'kanban' && (
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, alignItems: 'start' }}>
            {/* Columns */}
            {['To Do', 'In Progress', 'Review', 'Done'].map((status) => {
              const statusTasks = filteredTasks.filter(t => t.status === status);
              return (
                <div key={status} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{
                        width: 8, height: 8, borderRadius: '50%',
                        background: status === 'To Do' ? '#94a3b8' : status === 'In Progress' ? '#3b82f6' : status === 'Review' ? '#f59e0b' : '#10b981'
                      }} />
                      {status}
                    </span>
                    <span style={{ fontSize: 11, background: '#f1f5f9', color: '#64748b', fontWeight: 600, padding: '2px 6px', borderRadius: 4 }}>
                      {statusTasks.length}
                    </span>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minHeight: 350 }}>
                    {statusTasks.map((t) => {
                      const pri = priorityColors[t.priority];
                      return (
                        <div
                          key={t.id}
                          onClick={() => handleTaskClick(t)}
                          className="linear-card"
                          style={{ cursor: 'pointer', padding: 12 }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                            <span style={{ fontSize: 10, fontWeight: 700, color: '#64748b' }}>{t.identifier}</span>
                            <span style={{
                              fontSize: 9, fontWeight: 700, color: pri.text, background: pri.bg,
                              padding: '2px 6px', borderRadius: 4
                            }}>{pri.label}</span>
                          </div>
                          <h4 style={{ fontSize: 13, fontWeight: 600, color: '#0f172a', margin: '0 0 6px 0', lineHeight: 1.4 }}>
                            {t.title}
                          </h4>

                          {/* Progress bar */}
                          {t.progress > 0 && t.progress < 100 && (
                            <div style={{ marginBottom: 8 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#64748b', marginBottom: 2 }}>
                                <span>Progress</span>
                                <span>{t.progress}%</span>
                              </div>
                              <div style={{ background: '#f1f5f9', height: 4, borderRadius: 2 }}>
                                <div style={{ background: '#3b82f6', height: 4, borderRadius: 2, width: `${t.progress}%` }} />
                              </div>
                            </div>
                          )}

                          {/* Labels */}
                          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 8 }}>
                            {t.labels.map(l => (
                              <span key={l} style={{ fontSize: 9, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', padding: '1px 5px', borderRadius: 3 }}>
                                {l}
                              </span>
                            ))}
                          </div>

                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: 8 }}>
                            <div style={{ display: 'flex', gap: 8, fontSize: 10, color: '#94a3b8', fontWeight: 500 }}>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 12 }}>calendar_today</span>
                                {t.dueDate}
                              </span>
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                                <span className="material-symbols-outlined" style={{ fontSize: 12 }}>chat_bubble</span>
                                {t.commentsCount}
                              </span>
                            </div>
                            <div className="avatar avatar-sm" style={{ width: 22, height: 22, fontSize: 9, background: '#3b82f6', color: '#ffffff' }}>
                              {t.assigneeInitials}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* ─── LIST VIEW ─── */}
        {currentView === 'list' && (
          <section className="linear-card" style={{ padding: 0, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                  <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>ID</th>
                  <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Task</th>
                  <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Status</th>
                  <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Priority</th>
                  <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Assignee</th>
                  <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Due Date</th>
                  <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Progress</th>
                  <th style={{ padding: '12px 16px', fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Labels</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((t) => {
                  const pri = priorityColors[t.priority];
                  return (
                    <tr
                      key={t.id}
                      onClick={() => handleTaskClick(t)}
                      style={{ borderBottom: '1px solid #f1f5f9', cursor: 'pointer', transition: 'background 0.1s' }}
                      onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
                      onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}
                    >
                      <td style={{ padding: '14px 16px', fontSize: 12, fontWeight: 700, color: '#64748b' }}>{t.identifier}</td>
                      <td style={{ padding: '14px 16px', fontSize: 13, fontWeight: 600, color: '#0f172a' }}>{t.title}</td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{
                          fontSize: 10, fontWeight: 700, background: '#f1f5f9', color: '#334155',
                          padding: '3px 8px', borderRadius: 6
                        }}>{t.status}</span>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <span style={{
                          fontSize: 10, fontWeight: 700, color: pri.text, background: pri.bg,
                          padding: '3px 8px', borderRadius: 6
                        }}>{pri.label}</span>
                      </td>
                      <td style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="avatar avatar-sm" style={{ width: 22, height: 22, fontSize: 9, background: '#3b82f6', color: '#ffffff' }}>
                          {t.assigneeInitials}
                        </div>
                        <span style={{ fontSize: 12, fontWeight: 500 }}>{t.assigneeName}</span>
                      </td>
                      <td style={{ padding: '14px 16px', fontSize: 12, color: '#64748b' }}>{t.dueDate}</td>
                      <td style={{ padding: '14px 16px', width: 140 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <div style={{ flex: 1, background: '#f1f5f9', height: 4, borderRadius: 2 }}>
                            <div style={{ background: '#3b82f6', height: 4, borderRadius: 2, width: `${t.progress}%` }} />
                          </div>
                          <span style={{ fontSize: 10, fontWeight: 600, color: '#64748b', minWidth: 26 }}>{t.progress}%</span>
                        </div>
                      </td>
                      <td style={{ padding: '14px 16px' }}>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {t.labels.map(l => (
                            <span key={l} style={{ fontSize: 9, background: '#f8fafc', border: '1px solid #e2e8f0', color: '#64748b', padding: '1px 5px', borderRadius: 3 }}>
                              {l}
                            </span>
                          ))}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </section>
        )}

        {/* ─── CALENDAR VIEW ─── */}
        {currentView === 'calendar' && (
          <section className="linear-card" style={{ padding: 18 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 700 }}>June 2026</h3>
              <div style={{ display: 'flex', gap: 6 }}>
                <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_left</span>
                </button>
                <button className="btn btn-secondary btn-sm" style={{ padding: '4px 8px' }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 16 }}>chevron_right</span>
                </button>
              </div>
            </div>

            {/* Calendar grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 8 }}>
              {/* Day headers */}
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                <div key={day} style={{ textAlign: 'center', fontSize: 11, fontWeight: 700, color: '#64748b', paddingBottom: 6 }}>
                  {day}
                </div>
              ))}

              {/* Dummy calendar dates with matching items */}
              {Array.from({ length: 30 }).map((_, idx) => {
                const dateNum = idx + 1;
                // Place PV-102 (Messaging) on Today (e.g. 28th)
                // Place PV-101 (Search) on Tomorrow (e.g. 29th)
                const dateTasks = dateNum === 28 ? filteredTasks.filter(t => t.identifier === 'PV-102') : dateNum === 29 ? filteredTasks.filter(t => t.identifier === 'PV-101') : [];

                return (
                  <div key={idx} style={{
                    minHeight: 80, border: '1px solid #e2e8f0', borderRadius: 8, padding: 6,
                    background: dateNum === 28 ? '#f0fdf4' : '#ffffff', display: 'flex', flexDirection: 'column', gap: 4
                  }}>
                    <span style={{ fontSize: 10, fontWeight: 700, color: dateNum === 28 ? '#15803d' : '#64748b' }}>{dateNum}</span>
                    {dateTasks.map(t => (
                      <div
                        key={t.id}
                        onClick={() => handleTaskClick(t)}
                        style={{
                          fontSize: 9, background: '#3b82f6', color: '#ffffff', padding: '2px 4px',
                          borderRadius: 4, cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
                        }}
                      >
                        {t.identifier}: {t.title}
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ─── ANALYTICS & WORKLOAD VIEW ─── */}
        {currentView === 'analytics' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
            {/* Left: Charts & Productivity */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              {/* Productivity widget */}
              <div className="linear-card" style={{ padding: 18 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Sprint Velocity & Completion</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                  {/* Progress chart representation */}
                  <div style={{ flex: 1, minWidth: 260 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#64748b', marginBottom: 6 }}>
                      <span>Velocity completion rate</span>
                      <span>{stats.progress}% completed</span>
                    </div>
                    <div style={{ height: 16, background: '#f1f5f9', borderRadius: 8, overflow: 'hidden' }}>
                      <div style={{ background: '#3b82f6', height: '100%', width: `${stats.progress}%` }} />
                    </div>
                  </div>

                  {/* Circle analytics */}
                  <div style={{ display: 'flex', gap: 14 }}>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#10b981' }}>{stats.completed}</div>
                      <div style={{ fontSize: 9, color: '#64748b' }}>Completed</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#3b82f6' }}>{stats.inProgress}</div>
                      <div style={{ fontSize: 9, color: '#64748b' }}>In Progress</div>
                    </div>
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 18, fontWeight: 700, color: '#f59e0b' }}>{stats.todo}</div>
                      <div style={{ fontSize: 9, color: '#64748b' }}>To Do</div>
                    </div>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid #f1f5f9', marginTop: 16, paddingTop: 14 }}>
                  <h4 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 10 }}>Sprint Goals Checklist</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {goals.map((g, idx) => (
                      <div key={idx} onClick={() => toggleGoal(idx)} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12, cursor: 'pointer' }}>
                        <span className="material-symbols-outlined" style={{ fontSize: 16, color: g.done ? '#10b981' : '#94a3b8' }}>
                          {g.done ? 'check_circle' : 'circle'}
                        </span>
                        <span style={{ textDecoration: g.done ? 'line-through' : 'none', color: g.done ? '#94a3b8' : '#0f172a', fontWeight: 500 }}>{g.text}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sprint Workload Distribution list */}
              <div className="linear-card" style={{ padding: 18 }}>
                <h3 style={{ fontSize: 14, fontWeight: 700, marginBottom: 12 }}>Team Workload & Capacity</h3>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
                  {[
                    { name: 'Alex Chen', role: 'Owner', active: filteredTasks.filter(t => t.assigneeName === 'Alex Chen').length, capacity: '90%', progress: 90, initials: 'AC' },
                    { name: 'Sarah Williams', role: 'Frontend Engineer', active: filteredTasks.filter(t => t.assigneeName === 'Sarah Williams').length, capacity: '60%', progress: 60, initials: 'SW' },
                    { name: 'Rahul Sharma', role: 'Backend Engineer', active: filteredTasks.filter(t => t.assigneeName === 'Rahul Sharma').length, capacity: '50%', progress: 50, initials: 'RS' }
                  ].map(member => (
                    <div key={member.name} style={{ padding: 12, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10 }}>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 8 }}>
                        <div className="avatar avatar-sm" style={{ width: 26, height: 26, background: '#3b82f6', color: '#ffffff', fontSize: 10 }}>{member.initials}</div>
                        <div>
                          <h4 style={{ fontSize: 11, fontWeight: 600, margin: 0 }}>{member.name}</h4>
                          <span style={{ fontSize: 8, color: '#64748b' }}>{member.role}</span>
                        </div>
                      </div>
                      <div style={{ fontSize: 10, color: '#475569', marginBottom: 4 }}>Active: <strong>{member.active} tasks</strong></div>
                      <div style={{ background: '#e2e8f0', height: 3, borderRadius: 2 }}>
                        <div style={{ background: '#3b82f6', height: 3, borderRadius: 2, width: `${member.progress}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Panel: Upcoming Deadlines & Activity Feed */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Upcoming Deadlines */}
              <div className="linear-card" style={{ padding: 16 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Upcoming Deadlines</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { day: 'Today', task: 'Finish Messaging System', priority: 'Critical' },
                    { day: 'Tomorrow', task: 'Complete Search API', priority: 'High' },
                    { day: 'Friday', task: 'Deploy Backend v1.4', priority: 'High' }
                  ].map((dl, idx) => (
                    <div key={idx} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                      <div>
                        <strong style={{ display: 'block', fontSize: 11, color: '#ef4444' }}>{dl.day}</strong>
                        <span style={{ color: '#0f172a' }}>{dl.task}</span>
                      </div>
                      <span style={{ fontSize: 9, fontWeight: 700, background: '#ffedd5', color: '#f97316', padding: '1px 6px', borderRadius: 4 }}>
                        {dl.priority}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Productivity Insights */}
              <div className="linear-card" style={{ padding: 16 }}>
                <h3 style={{ fontSize: 13, fontWeight: 700, marginBottom: 12 }}>Productivity Insights</h3>
                <div style={{ fontSize: 12, lineHeight: 1.5, color: '#334155' }}>
                  <div>Most Productive Day: <strong>Wednesday</strong></div>
                  <div>Average Tasks Completed: <strong>4 per day</strong></div>
                  <div>Current Coding Streak: <strong>🔥 27 Days</strong></div>
                  <div style={{ marginTop: 8, padding: 8, background: '#eff6ff', borderRadius: 6, color: '#1e40af', fontWeight: 600 }}>
                    Focus Recommendation:<br/>
                    <span style={{ fontWeight: 400, fontSize: 11 }}>Finish all High Priority tasks before starting new features.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ─── EMPTY STATE VIEW ─── */}
        {currentView === 'empty' && (
          <section className="linear-card" style={{ padding: '64px 20px', textAlign: 'center', maxWidth: 600, margin: '40px auto' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 64, color: '#94a3b8', marginBottom: 14 }}>assignment_turned_in</span>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 6 }}>All caught up!</h2>
            <p style={{ fontSize: 13, color: '#64748b', maxWidth: 360, margin: '0 auto 16px auto', lineHeight: 1.5 }}>
              No tasks currently assigned to you in Sprint 14. Create a new task to get started on your backlog.
            </p>
            <button onClick={handleCreateTask} className="btn btn-primary" style={{ background: '#3b82f6', color: '#ffffff', border: 'none', padding: '8px 20px', borderRadius: 8, fontWeight: 600 }}>
              Create a Task
            </button>
          </section>
        )}

        {/* ─── LOADING STATE VIEW ─── */}
        {currentView === 'loading' && (
          <section style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16 }}>
            {['To Do', 'In Progress', 'Review', 'Done'].map((status) => (
              <div key={status} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0 4px' }}>
                  <div className="skeleton-line" style={{ width: 80 }} />
                  <div className="skeleton-line" style={{ width: 20 }} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {Array.from({ length: 3 }).map((_, idx) => (
                    <div key={idx} className="linear-card" style={{ display: 'flex', flexDirection: 'column', gap: 8, pointerEvents: 'none' }}>
                      <div className="skeleton-line" style={{ width: '40%' }} />
                      <div className="skeleton-line" style={{ width: '90%' }} />
                      <div className="skeleton-line" style={{ width: '70%' }} />
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
                        <div className="skeleton-line" style={{ width: 40 }} />
                        <div className="skeleton-line" style={{ width: 16, height: 16, borderRadius: '50%' }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        )}

        {/* ─── ERROR STATE VIEW ─── */}
        {currentView === 'error' && (
          <section className="linear-card" style={{ padding: '64px 20px', textAlign: 'center', maxWidth: 500, margin: '40px auto', border: '1px solid #fee2e2', background: '#fff5f5' }}>
            <span className="material-symbols-outlined" style={{ fontSize: 64, color: '#ef4444', marginBottom: 14 }}>cloud_off</span>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#ef4444', marginBottom: 6 }}>Connection Lost</h2>
            <p style={{ fontSize: 13, color: '#7f1d1d', maxWidth: 360, margin: '0 auto 16px auto', lineHeight: 1.5 }}>
              We were unable to sync your tasks with the server workspace. Check your internet connection or try again.
            </p>
            <button onClick={() => { setCurrentView('kanban'); toast.success('Tasks synced successfully!'); }} className="btn" style={{ background: '#ef4444', color: '#ffffff', border: 'none', padding: '8px 24px', borderRadius: 8, fontWeight: 600 }}>
              Retry Sync
            </button>
          </section>
        )}

      </main>

      {/* Task Details Drawer Backdrop */}
      <div className={`drawer-overlay ${isDrawerOpen ? 'open' : ''}`} onClick={() => setIsDrawerOpen(false)} />

      {/* Task Details Drawer Panel (Linear / GitHub Style) */}
      <div className={`drawer ${isDrawerOpen ? 'open' : ''}`}>
        {selectedTask && (
          <>
            {/* Drawer Header */}
            <div style={{ padding: '16px 20px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: '#64748b' }}>{selectedTask.identifier} · {selectedTask.project}</span>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setIsDrawerOpen(false)} className="btn btn-ghost btn-icon btn-sm" style={{ padding: 4 }}>
                  <span className="material-symbols-outlined" style={{ fontSize: 20 }}>close</span>
                </button>
              </div>
            </div>

            {/* Drawer Body (Scrollable) */}
            <div style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', margin: '0 0 6px 0' }}>{selectedTask.title}</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '6px 0' }}>
                  {selectedTask.labels.map(l => (
                    <span key={l} style={{ fontSize: 10, background: '#f1f5f9', border: '1px solid #e2e8f0', color: '#475569', padding: '2px 8px', borderRadius: 4 }}>
                      {l}
                    </span>
                  ))}
                </div>
              </div>

              {/* Task Attributes Table */}
              <div style={{ display: 'grid', gridTemplateColumns: '120px 1fr', gap: 10, padding: 12, background: '#f8fafc', borderRadius: 8, fontSize: 12 }}>
                <span style={{ color: '#64748b' }}>Status</span>
                <span style={{ fontWeight: 600 }}>{selectedTask.status}</span>

                <span style={{ color: '#64748b' }}>Priority</span>
                <span style={{ fontWeight: 600, color: priorityColors[selectedTask.priority].text }}>{selectedTask.priority}</span>

                <span style={{ color: '#64748b' }}>Assignee</span>
                <span style={{ fontWeight: 600 }}>{selectedTask.assigneeName}</span>

                <span style={{ color: '#64748b' }}>Due Date</span>
                <span style={{ fontWeight: 600 }}>{selectedTask.dueDate}</span>

                <span style={{ color: '#64748b' }}>Estimate</span>
                <span style={{ fontWeight: 600 }}>{selectedTask.estimatedTime}</span>
              </div>

              {/* Description */}
              <div>
                <h4 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 6 }}>Description</h4>
                <p style={{ fontSize: 13, color: '#334155', lineHeight: 1.5, margin: 0 }}>{selectedTask.description}</p>
              </div>

              {/* Checklist / Subtasks */}
              {selectedTask.checklist.length > 0 && (
                <div>
                  <h4 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 8 }}>Subtasks Checklist</h4>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {selectedTask.checklist.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => handleToggleSubtask(item.id)}
                        style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, cursor: 'pointer' }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: 18, color: item.done ? '#10b981' : '#94a3b8' }}>
                          {item.done ? 'check_box' : 'check_box_outline_blank'}
                        </span>
                        <span style={{ textDecoration: item.done ? 'line-through' : 'none', color: item.done ? '#94a3b8' : '#0f172a' }}>
                          {item.text}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Comments Section */}
              <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 16 }}>
                <h4 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', color: '#64748b', marginBottom: 12 }}>Comments</h4>

                {/* Comment Box Form */}
                <form onSubmit={handleAddComment} style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
                  <textarea
                    placeholder="Write a response..."
                    value={newCommentText}
                    onChange={(e) => setNewCommentText(e.target.value)}
                    style={{
                      width: '100%', minHeight: 60, padding: 10, borderRadius: 8,
                      border: '1px solid #cbd5e1', outline: 'none', resize: 'none',
                      fontSize: 12, fontFamily: 'inherit'
                    }}
                  />
                  <button type="submit" className="btn btn-primary btn-sm" style={{ alignSelf: 'flex-end', height: 32, background: '#3b82f6' }}>
                    Comment
                  </button>
                </form>

                {/* Comments Stream */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {selectedTask.comments.map((comment) => (
                    <div key={comment.id} style={{ display: 'flex', gap: 10 }}>
                      <div className="avatar avatar-sm" style={{ width: 26, height: 26, background: '#e2e8f0', color: '#334155', fontSize: 10, fontWeight: 700 }}>
                        {comment.avatar}
                      </div>
                      <div style={{ flex: 1, background: '#f8fafc', padding: 10, borderRadius: 8, border: '1px solid #e2e8f0' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <strong style={{ fontSize: 11 }}>{comment.author}</strong>
                          <span style={{ fontSize: 9, color: '#94a3b8' }}>{comment.time}</span>
                        </div>
                        <p style={{ fontSize: 12, color: '#334155', margin: 0, lineHeight: 1.4 }}>{comment.text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div style={{ padding: '12px 20px', borderTop: '1px solid #e2e8f0', background: '#f8fafc', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
              <button onClick={() => {
                toast.success('Task properties edited');
              }} className="btn btn-secondary btn-sm">Edit Task</button>
              <button onClick={() => {
                setTasks(tasks.filter(t => t.id !== selectedTask.id));
                setIsDrawerOpen(false);
                toast.success('Task deleted successfully!');
              }} className="btn btn-sm" style={{ background: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: 8, fontWeight: 600 }}>Delete</button>
            </div>
          </>
        )}
      </div>

    </div>
  );
}
