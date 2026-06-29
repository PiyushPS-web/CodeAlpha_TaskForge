import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

interface KanbanTask {
  id: string;
  title: string;
  priority?: 'Critical' | 'High' | 'Medium' | 'Low';
  storyPoints?: number;
  assignee?: string;
  assigneeInitials?: string;
  dueDate?: string;
  progress?: number;
  labels?: string[];
  commentsCount?: number;
  attachmentsCount?: number;
  checklistProgress?: string;
}

interface Project {
  id: string;
  name: string;
  desc: string;
  status: 'Building' | 'Beta' | 'Launched' | 'Planning';
  followers: string;
  contributors: number;
  views: string;
  tasksCount: number;
  completedCount: number;
  progress: number;
  techStack: string[];
  team: { name: string; initials: string }[];
  lastUpdated: string;
  bannerGradient: string;
  logoColor: string;
  kanban: {
    backlog: KanbanTask[];
    todo: KanbanTask[];
    inProgress: KanbanTask[];
    review: KanbanTask[];
    done: KanbanTask[];
  };
}

interface ChangelogItem {
  version: string;
  added: string[];
  fixed: string[];
  improved: string[];
  date: string;
}

const defaultProjects: Project[] = [
  {
    id: 'p1',
    name: 'TaskForge',
    desc: 'A build-in-public platform where developers, designers, founders, and creators collaborate on open-source and startup projects.',
    status: 'Building',
    followers: '12,482',
    contributors: 18,
    views: '184,302',
    tasksCount: 47,
    completedCount: 31,
    progress: 74,
    techStack: ['React', 'Node.js', 'Express', 'MongoDB', 'Socket.io', 'Redis', 'TailwindCSS', 'TypeScript'],
    team: [
      { name: 'Alex Chen', initials: 'AC' },
      { name: 'Sarah Williams', initials: 'SW' },
      { name: 'Rahul Sharma', initials: 'RS' },
      { name: 'Emily Johnson', initials: 'EJ' },
      { name: 'David Kim', initials: 'DK' },
    ],
    lastUpdated: '12 min ago',
    bannerGradient: 'linear-gradient(135deg, #ff9900 0%, #ff5500 100%)',
    logoColor: '#ff5500',
    kanban: {
      backlog: [
        { id: 'pv-b1', title: 'Design AI Project Assistant', priority: 'Medium', storyPoints: 8, assignee: 'Emily Johnson', assigneeInitials: 'EJ', dueDate: 'Jul 15', commentsCount: 4, attachmentsCount: 2, checklistProgress: '1/3' },
        { id: 'pv-b2', title: 'Add GitLab Integration', priority: 'High', storyPoints: 13, assignee: 'Rahul Sharma', assigneeInitials: 'RS', commentsCount: 2, attachmentsCount: 0 },
        { id: 'pv-b3', title: 'Portfolio Showcase Redesign', priority: 'Low', storyPoints: 5, commentsCount: 0, attachmentsCount: 1 },
        { id: 'pv-b4', title: 'Community Challenges', priority: 'Medium', storyPoints: 8, commentsCount: 5, attachmentsCount: 0 },
        { id: 'pv-b5', title: 'Developer Leaderboard', priority: 'Low', storyPoints: 3, commentsCount: 1, attachmentsCount: 0 },
      ],
      todo: [
        { id: 'pv-t1', title: 'Build Global Search API', priority: 'Critical', dueDate: 'Tomorrow', labels: ['Backend', 'API'], commentsCount: 7, attachmentsCount: 1 },
        { id: 'pv-t2', title: 'Project Recommendation Engine', priority: 'High', commentsCount: 3, attachmentsCount: 0 },
        { id: 'pv-t3', title: 'Email Verification Service', priority: 'Medium', commentsCount: 1, attachmentsCount: 0 },
        { id: 'pv-t4', title: 'Markdown Editor', priority: 'Medium', commentsCount: 0, attachmentsCount: 2 },
        { id: 'pv-t5', title: 'User Badge System', priority: 'Medium', commentsCount: 4, attachmentsCount: 1 },
        { id: 'pv-t6', title: 'Analytics Export CSV', priority: 'Low', commentsCount: 0, attachmentsCount: 0 },
      ],
      inProgress: [
        { id: 'pv-ip1', title: 'Real-time Messaging', progress: 82, priority: 'Critical', assignee: 'Alex Chen', assigneeInitials: 'AC', dueDate: 'Today', commentsCount: 14, attachmentsCount: 3, checklistProgress: '4/6' },
        { id: 'pv-ip2', title: 'Notification Center', progress: 91, assignee: 'Rahul Sharma', assigneeInitials: 'RS', labels: ['Backend', 'Socket.io'], commentsCount: 8, attachmentsCount: 1 },
        { id: 'pv-ip3', title: 'Contributor Applications', progress: 66, commentsCount: 2, attachmentsCount: 2 },
        { id: 'pv-ip4', title: 'Dashboard Analytics', progress: 72, labels: ['Charts'], commentsCount: 5, attachmentsCount: 0 },
        { id: 'pv-ip5', title: 'Mobile Responsive Layout', progress: 55, commentsCount: 1, attachmentsCount: 1 },
      ],
      review: [
        { id: 'pv-r1', title: 'OAuth Authentication', priority: 'High', assignee: 'Sarah Williams', assigneeInitials: 'SW', commentsCount: 3, attachmentsCount: 1 },
        { id: 'pv-r2', title: 'Project Feed Optimization', priority: 'Medium', commentsCount: 2, attachmentsCount: 0 },
        { id: 'pv-r3', title: 'Skeleton Loading', priority: 'Low', commentsCount: 0, attachmentsCount: 1 },
      ],
      done: [
        { id: 'pv-d1', title: 'JWT Authentication', priority: 'High', commentsCount: 9, attachmentsCount: 1 },
        { id: 'pv-d2', title: 'User Profiles', priority: 'Medium', commentsCount: 12, attachmentsCount: 2 },
        { id: 'pv-d3', title: 'Follow Projects', priority: 'Low', commentsCount: 1, attachmentsCount: 0 },
        { id: 'pv-d4', title: 'Project CRUD', priority: 'High', commentsCount: 4, attachmentsCount: 0 },
        { id: 'pv-d5', title: 'Roadmap', priority: 'Medium', commentsCount: 3, attachmentsCount: 1 },
        { id: 'pv-d6', title: 'Dark Mode', priority: 'Low', commentsCount: 7, attachmentsCount: 0 },
        { id: 'pv-d7', title: 'Discussion Board', priority: 'Medium', commentsCount: 11, attachmentsCount: 2 },
        { id: 'pv-d8', title: 'Responsive Sidebar', priority: 'Low', commentsCount: 2, attachmentsCount: 0 },
        { id: 'pv-d9', title: 'Notifications API', priority: 'High', commentsCount: 5, attachmentsCount: 1 },
        { id: 'pv-d10', title: 'Dashboard Widgets', priority: 'Medium', commentsCount: 8, attachmentsCount: 0 },
      ],
    },
  },
  {
    id: 'p2',
    name: 'DevTrack',
    desc: 'Track coding activity, GitHub commits, and development productivity.',
    status: 'Beta',
    followers: '3,241',
    contributors: 7,
    views: '58,302',
    tasksCount: 10,
    completedCount: 9,
    progress: 91,
    techStack: ['React', 'Node', 'GitHub API', 'Chart.js'],
    team: [
      { name: 'Sarah Williams', initials: 'SW' },
      { name: 'David Kim', initials: 'DK' },
    ],
    lastUpdated: '1 hour ago',
    bannerGradient: 'linear-gradient(135deg, #7c3aed 0%, #4f46e5 100%)',
    logoColor: '#7c3aed',
    kanban: {
      backlog: [
        { id: 'dt-b1', title: 'GitLab Support', priority: 'Medium' },
        { id: 'dt-b2', title: 'Calendar View', priority: 'Low' },
      ],
      todo: [
        { id: 'dt-t1', title: 'Weekly Coding Report', priority: 'High' },
        { id: 'dt-t2', title: 'Dark Charts', priority: 'Medium' },
      ],
      inProgress: [
        { id: 'dt-ip1', title: 'GitHub Contribution Graph', progress: 67, priority: 'High' },
        { id: 'dt-ip2', title: 'Repository Analytics', progress: 83, priority: 'Medium' },
      ],
      review: [],
      done: [
        { id: 'dt-d1', title: 'Dashboard', priority: 'High' },
        { id: 'dt-d2', title: 'Authentication', priority: 'High' },
        { id: 'dt-d3', title: 'Charts', priority: 'Medium' },
        { id: 'dt-d4', title: 'GitHub Login', priority: 'High' },
      ],
    },
  },
  {
    id: 'p3',
    name: 'AI Interview Coach',
    desc: 'AI-powered coding interview preparation platform.',
    status: 'Launched',
    followers: '8,032',
    views: '132,401',
    contributors: 12,
    tasksCount: 6,
    completedCount: 6,
    progress: 100,
    techStack: ['Next.js', 'Python', 'OpenAI API'],
    team: [
      { name: 'Alex Chen', initials: 'AC' },
      { name: 'Emily Johnson', initials: 'EJ' },
    ],
    lastUpdated: '2 hours ago',
    bannerGradient: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
    logoColor: '#10b981',
    kanban: {
      backlog: [
        { id: 'ai-b1', title: 'Voice Interviews', priority: 'High' },
        { id: 'ai-b2', title: 'Behavioral Questions', priority: 'Medium' },
      ],
      todo: [
        { id: 'ai-t1', title: 'Resume Analyzer', priority: 'High' },
      ],
      inProgress: [
        { id: 'ai-ip1', title: 'Company Question Bank', progress: 71, priority: 'High' },
      ],
      review: [],
      done: [
        { id: 'ai-d1', title: 'Coding Playground', priority: 'High' },
        { id: 'ai-d2', title: 'AI Feedback', priority: 'Critical' },
        { id: 'ai-d3', title: 'Leaderboard', priority: 'Medium' },
        { id: 'ai-d4', title: 'Premium Subscription', priority: 'High' },
      ],
    },
  },
  {
    id: 'p4',
    name: 'CodeSync',
    desc: 'Real-time collaborative code editor with multiplayer editing.',
    status: 'Planning',
    followers: '1,042',
    views: '13,924',
    contributors: 5,
    tasksCount: 9,
    completedCount: 2,
    progress: 22,
    techStack: ['React', 'WebRTC', 'Yjs'],
    team: [
      { name: 'David Kim', initials: 'DK' },
      { name: 'Rahul Sharma', initials: 'RS' },
    ],
    lastUpdated: '3 hours ago',
    bannerGradient: 'linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%)',
    logoColor: '#3b82f6',
    kanban: {
      backlog: [
        { id: 'cs-b1', title: 'WebRTC Integration', priority: 'Critical' },
        { id: 'cs-b2', title: 'Video Calling', priority: 'Medium' },
        { id: 'cs-b3', title: 'Plugin Marketplace', priority: 'Low' },
        { id: 'cs-b4', title: 'Offline Editing', priority: 'Medium' },
      ],
      todo: [
        { id: 'cs-t1', title: 'Authentication', priority: 'High' },
        { id: 'cs-t2', title: 'Workspace Permissions', priority: 'Medium' },
      ],
      inProgress: [
        { id: 'cs-ip1', title: 'Editor Layout', progress: 38, priority: 'Medium' },
      ],
      review: [],
      done: [
        { id: 'cs-d1', title: 'Project Setup', priority: 'Medium' },
        { id: 'cs-d2', title: 'Repository Structure', priority: 'Low' },
      ],
    },
  },
];

export default function ProjectPage() {
  const [activeTab, setActiveTab] = useState<'board' | 'roadmap' | 'changelog'>('board');
  const [selectedProjId, setSelectedProjId] = useState('p1');
  const [hoveredTooltip, setHoveredTooltip] = useState<string | null>(null);

  const [projects, setProjects] = useState<Project[]>(defaultProjects);
  const [changelogs, setChangelogs] = useState<ChangelogItem[]>([
    {
      version: 'Version 1.3.0',
      added: ['Project Discussions', 'Contributor Recruitment', 'Live Notifications'],
      fixed: ['Avatar upload issue', 'Profile caching', 'Notification duplication'],
      improved: ['Feed loading speed', 'Search indexing', 'API latency'],
      date: 'Released recently',
    }
  ]);

  // Load custom projects & changelogs from localStorage
  useEffect(() => {
    // 1. Projects
    const customProjsRaw = localStorage.getItem('taskforge_custom_projects');
    if (customProjsRaw) {
      try {
        const custom: Project[] = JSON.parse(customProjsRaw);
        // Build empty kanban templates for custom creations
        const customMapped: Project[] = custom.map((p) => ({
          ...p,
          status: p.status || 'Building',
          logoColor: '#6366f1',
          bannerGradient: 'linear-gradient(135deg, #6366f1 0%, #4338ca 100%)',
          lastUpdated: 'Just now',
          contributors: p.contributors || 1,
          views: p.views || '120',
          tasksCount: 1,
          completedCount: 0,
          progress: 0,
          team: [{ name: 'Alex Chen', initials: 'AC' }],
          kanban: p.kanban || { backlog: [], todo: [], inProgress: [], review: [], done: [] }
        }));
        setProjects([...customMapped, ...defaultProjects]);
      } catch (e) {
        console.error(e);
      }
    }

    // 2. Changelogs
    const customChangelogRaw = localStorage.getItem('taskforge_custom_changelog');
    if (customChangelogRaw) {
      try {
        const customChange = JSON.parse(customChangelogRaw);
        const newLog: ChangelogItem = {
          version: `Version ${customChange.version}`,
          added: customChange.added || [],
          fixed: customChange.fixed || [],
          improved: customChange.improved || [],
          date: 'Just now',
        };
        // Avoid adding duplicate version cards
        setChangelogs(prev => {
          if (prev.some(log => log.version.includes(customChange.version))) return prev;
          return [newLog, ...prev];
        });
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const selectedProj = projects.find((p) => p.id === selectedProjId) || projects[0];

  // Colors & badges configs
  const statusColors = {
    Planning: '#3b82f6',
    Building: '#f97316',
    Beta: '#8b5cf6',
    Launched: '#10b981',
    Archived: '#64748b'
  };

  const priorityColors = {
    Critical: { label: 'Critical', bg: '#fee2e2', text: '#ef4444', border: '#fca5a5' },
    High: { label: 'High', bg: '#ffedd5', text: '#f97316', border: '#fed7aa' },
    Medium: { label: 'Medium', bg: '#eff6ff', text: '#3b82f6', border: '#bfdbfe' },
    Low: { label: 'Low', bg: '#f3f4f6', text: '#6b7280', border: '#e5e7eb' },
  };

  // Card movement handlers (to simulate Kanban board progress updates)
  const handleTaskAction = (taskId: string, targetCol: 'backlog' | 'todo' | 'inProgress' | 'review' | 'done') => {
    const updated = projects.map((p) => {
      if (p.id === selectedProjId) {
        let foundTask: KanbanTask | null = null;
        // Search task and remove it
        const newKanban = { ...p.kanban };
        Object.entries(newKanban).forEach(([key, list]) => {
          const index = list.findIndex(t => t.id === taskId);
          if (index !== -1) {
            foundTask = list[index];
            list.splice(index, 1);
          }
        });

        if (foundTask) {
          // Adjust status/progress automatically
          const task = { ...(foundTask as KanbanTask) };
          if (targetCol === 'done') {
            task.progress = 100;
            toast.success(`Task completed! 🎉`);
          } else if (targetCol === 'inProgress') {
            task.progress = task.progress || 50;
          } else {
            task.progress = undefined;
          }
          newKanban[targetCol].push(task);
        }

        return { ...p, kanban: newKanban };
      }
      return p;
    });

    setProjects(updated);
  };

  const roadmapItems = [
    { title: 'Authentication', status: 'Completed', progress: 100, color: '#15803d' },
    { title: 'Messaging', status: 'In Progress', progress: 72, color: 'var(--primary)' },
    { title: 'AI Project Assistant', status: 'Planned', progress: 0, color: 'var(--outline)' },
    { title: 'Mobile Application', status: 'Planned', progress: 0, color: 'var(--outline)' },
  ];

  return (
    <div style={{
      display: 'grid',
      gridTemplateColumns: '280px 1fr 280px',
      gap: 20,
      height: 'calc(100vh - 120px)',
      overflow: 'hidden',
      maxWidth: 1400,
      margin: '0 auto',
      fontFamily: "'Inter', sans-serif"
    }}>
      
      {/* ─── COLUMN 1: LEFT PROJECT SELECTOR ─── */}
      <section style={{
        display: 'flex', flexDirection: 'column', gap: 14,
        background: '#ffffff', padding: 16,
        borderRadius: 16, border: '1px solid #e2e8f0',
        overflowY: 'auto'
      }}>
        <div>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>Showcase Projects</h3>
          <p style={{ fontSize: 11, color: '#64748b', margin: 0 }}>Select a project workspace.</p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 6 }}>
          {projects.map((proj) => {
            const isSelected = proj.id === selectedProjId;
            return (
              <div
                key={proj.id}
                onClick={() => setSelectedProjId(proj.id)}
                style={{
                  border: isSelected ? '1px solid #3b82f6' : '1px solid #e2e8f0',
                  borderRadius: 12,
                  overflow: 'hidden',
                  cursor: 'pointer',
                  boxShadow: isSelected ? '0 4px 12px rgba(59, 130, 246, 0.08)' : '0 1px 3px rgba(0,0,0,0.02)',
                  transition: 'all 0.2s ease',
                  background: '#ffffff'
                }}
              >
                {/* Banner */}
                <div style={{ height: 32, background: proj.bannerGradient }} />
                
                <div style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h4 style={{ fontSize: 13, fontWeight: 700, color: isSelected ? '#3b82f6' : '#0f172a', margin: 0 }}>
                      {proj.name}
                    </h4>
                    <span style={{
                      fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
                      background: `${statusColors[proj.status]}15`,
                      color: statusColors[proj.status]
                    }}>
                      {proj.status}
                    </span>
                  </div>

                  <p style={{ fontSize: 11, color: '#475569', margin: 0, lineHeight: 1.4, height: 32, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {proj.desc}
                  </p>

                  {/* Progress bar */}
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 9, color: '#64748b', marginBottom: 2 }}>
                      <span>Progress</span>
                      <span>{proj.progress}%</span>
                    </div>
                    <div style={{ background: '#f1f5f9', height: 4, borderRadius: 2 }}>
                      <div style={{ background: statusColors[proj.status], height: 4, borderRadius: 2, width: `${proj.progress}%` }} />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 10, color: '#94a3b8', fontWeight: 500, paddingTop: 4 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 2 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 12 }}>visibility</span>
                      {proj.views}
                    </span>
                    <span>{proj.lastUpdated}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* ─── COLUMN 2: CENTER KANBAN WORKSPACE ─── */}
      <section style={{
        display: 'flex', flexDirection: 'column', gap: 16,
        background: '#ffffff', borderRadius: 16,
        border: '1px solid #e2e8f0', padding: 20, overflow: 'hidden'
      }}>
        {/* Project Header & View Switcher */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', borderBottom: '1px solid #f1f5f9', paddingBottom: 14 }}>
          <div>
            <h2 style={{ fontSize: 18, fontWeight: 700, color: '#0f172a', marginBottom: 2 }}>{selectedProj.name}</h2>
            <p style={{ fontSize: 12, color: '#64748b', margin: 0 }}>{selectedProj.desc}</p>
          </div>

          <div style={{ display: 'flex', gap: 6, background: '#f8fafc', padding: 4, borderRadius: 8, border: '1px solid #e2e8f0' }}>
            {['board', 'roadmap', 'changelog'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`btn btn-sm ${activeTab === tab ? 'btn-primary' : 'btn-ghost'}`}
                style={{ padding: '5px 12px', fontSize: 11, background: activeTab === tab ? '#3b82f6' : 'none', color: activeTab === tab ? '#ffffff' : '#64748b' }}
              >
                {tab === 'board' ? 'Kanban Board' : tab === 'roadmap' ? 'Roadmap' : 'Changelog'}
              </button>
            ))}
          </div>
        </div>

        {/* View panels */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          
          {/* TAB: KANBAN BOARD */}
          {activeTab === 'board' && (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10, height: '100%', alignItems: 'start' }}>
              {/* Columns config */}
              {[
                { title: 'Backlog', key: 'backlog', color: '#64748b' },
                { title: 'To Do', key: 'todo', color: '#94a3b8' },
                { title: 'In Progress', key: 'inProgress', color: '#3b82f6' },
                { title: 'Review', key: 'review', color: '#f59e0b' },
                { title: 'Done', key: 'done', color: '#10b981' }
              ].map((col) => {
                const list = selectedProj.kanban[col.key as keyof typeof selectedProj.kanban] || [];
                return (
                  <div key={col.key} style={{ background: '#f8fafc', borderRadius: 10, padding: 8, display: 'flex', flexDirection: 'column', gap: 8, minHeight: 400 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2px 4px' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: '#334155', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <span style={{ width: 6, height: 6, borderRadius: '50%', background: col.color }} />
                        {col.title}
                      </span>
                      <span style={{ fontSize: 10, background: '#e2e8f0', color: '#475569', padding: '1px 5px', borderRadius: 4, fontWeight: 600 }}>{list.length}</span>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      {list.map((task) => (
                        <div
                          key={task.id}
                          style={{
                            background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: 8, padding: 10,
                            boxShadow: '0 1px 2px rgba(0,0,0,0.03)', position: 'relative'
                          }}
                        >
                          {/* Card Header attributes */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            {task.priority && (
                              <span style={{
                                fontSize: 8, fontWeight: 700,
                                color: priorityColors[task.priority].text,
                                background: priorityColors[task.priority].bg,
                                border: `1px solid ${priorityColors[task.priority].border}`,
                                padding: '1px 4px', borderRadius: 3
                              }}>{task.priority}</span>
                            )}
                            {task.storyPoints && (
                              <span style={{ fontSize: 8, color: '#64748b', fontWeight: 600 }}>{task.storyPoints} SP</span>
                            )}
                          </div>

                          <h4 style={{ fontSize: 11, fontWeight: 600, color: '#0f172a', margin: '4px 0', lineHeight: 1.4 }}>{task.title}</h4>

                          {/* Progress bar if active */}
                          {task.progress && (
                            <div style={{ marginBottom: 6 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 8, color: '#64748b' }}>
                                <span>Progress</span>
                                <span>{task.progress}%</span>
                              </div>
                              <div style={{ background: '#f1f5f9', height: 2, borderRadius: 1 }}>
                                <div style={{ background: '#3b82f6', height: 2, borderRadius: 1, width: `${task.progress}%` }} />
                              </div>
                            </div>
                          )}

                          {/* Labels */}
                          {task.labels && (
                            <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 6 }}>
                              {task.labels.map(l => (
                                <span key={l} style={{ fontSize: 8, background: '#f1f5f9', padding: '1px 4px', borderRadius: 3, color: '#64748b' }}>{l}</span>
                              ))}
                            </div>
                          )}

                          {/* Card Actions / Quick status mover */}
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid #f1f5f9', paddingTop: 6, marginTop: 4 }}>
                            <div style={{ display: 'flex', gap: 6, fontSize: 9, color: '#94a3b8' }}>
                              {task.dueDate && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 1, color: '#ef4444' }}>
                                  <span className="material-symbols-outlined" style={{ fontSize: 10 }}>calendar_today</span>
                                  {task.dueDate}
                                </span>
                              )}
                              {task.commentsCount !== undefined && (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 1 }}>
                                  <span className="material-symbols-outlined" style={{ fontSize: 10 }}>chat_bubble</span>
                                  {task.commentsCount}
                                </span>
                              )}
                            </div>

                            {/* Move Action selector */}
                            <select
                              value={col.key}
                              onChange={(e) => handleTaskAction(task.id, e.target.value as any)}
                              style={{ border: 'none', background: 'transparent', color: '#64748b', fontSize: 9, outline: 'none', cursor: 'pointer' }}
                            >
                              <option value="backlog">Move to Backlog</option>
                              <option value="todo">Move to Todo</option>
                              <option value="inProgress">Move to In Progress</option>
                              <option value="review">Move to Review</option>
                              <option value="done">Move to Done</option>
                            </select>
                          </div>
                        </div>
                      ))}

                      {list.length === 0 && (
                        <div style={{ textAlign: 'center', padding: '24px 0', border: '1px dashed #cbd5e1', borderRadius: 8, background: '#ffffff' }}>
                          <span style={{ fontSize: 9, color: '#94a3b8' }}>📁 No Tasks Yet</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* TAB: ROADMAP */}
          {activeTab === 'roadmap' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {roadmapItems.map((item) => (
                <div key={item.title} className="glass-card" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ flex: 1 }}>
                    <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 6 }}>{item.title}</h4>
                    <div className="progress-bar" style={{ maxWidth: 400 }}>
                      <div className="progress-fill" style={{ width: `${item.progress}%`, background: item.color }} />
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <span className="badge" style={{
                      background: item.status === 'Completed' ? 'rgba(21,128,61,0.1)' : 'rgba(37,99,235,0.1)',
                      color: item.status === 'Completed' ? '#15803d' : 'var(--primary)',
                      padding: '3px 8px', borderRadius: 'var(--radius)', fontSize: 11, fontWeight: 600
                    }}>
                      {item.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* TAB: CHANGELOG */}
          {activeTab === 'changelog' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {changelogs.map((log, index) => (
                <div key={index} className="glass-card" style={{ padding: 18 }}>
                  <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 2 }}>{log.version}</h3>
                  <span style={{ fontSize: 11, color: 'var(--outline)' }}>{log.date}</span>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 12 }}>
                    {log.added.length > 0 && (
                      <div>
                        <h4 style={{ fontSize: 12, fontWeight: 700, color: '#15803d', marginBottom: 4 }}>Added</h4>
                        <ul style={{ paddingLeft: 20, fontSize: 12, color: 'var(--on-surface-variant)' }}>
                          {log.added.map((add, idx) => <li key={idx}>{add}</li>)}
                        </ul>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>

      {/* ─── COLUMN 3: RIGHT PANEL ACTIVITY/ANALYTICS ─── */}
      <section style={{
        display: 'flex', flexDirection: 'column', gap: 16,
        background: '#ffffff', padding: 16,
        borderRadius: 16, border: '1px solid #e2e8f0',
        overflowY: 'auto'
      }}>
        {/* Workspace Analytics */}
        <div>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>Workspace Analytics</h3>
          
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {/* Completion with Tooltip */}
            <div
              onMouseEnter={() => setHoveredTooltip('progress')}
              onMouseLeave={() => setHoveredTooltip(null)}
              style={{ padding: 10, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, position: 'relative', cursor: 'pointer' }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: '#64748b', marginBottom: 4 }}>
                <span>Completion</span>
                <strong>74%</strong>
              </div>
              <div style={{ background: '#e2e8f0', height: 4, borderRadius: 2 }}>
                <div style={{ background: '#10b981', height: 4, borderRadius: 2, width: '74%' }} />
              </div>
              {hoveredTooltip === 'progress' && (
                <div style={{ position: 'absolute', top: -38, left: 10, background: '#0f172a', color: '#ffffff', padding: '4px 8px', borderRadius: 4, fontSize: 10, zIndex: 100, width: 200 }}>
                  Progress: Percentage of completed tasks.
                </div>
              )}
            </div>

            {/* Followers with Tooltip */}
            <div
              onMouseEnter={() => setHoveredTooltip('followers')}
              onMouseLeave={() => setHoveredTooltip(null)}
              style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 12, position: 'relative', cursor: 'pointer' }}
            >
              <span style={{ color: '#64748b' }}>Followers</span>
              <strong>{selectedProj.followers}</strong>
              {hoveredTooltip === 'followers' && (
                <div style={{ position: 'absolute', top: -38, left: 10, background: '#0f172a', color: '#ffffff', padding: '4px 8px', borderRadius: 4, fontSize: 10, zIndex: 100, width: 200 }}>
                  Followers: People following this project.
                </div>
              )}
            </div>

            {/* Velocity with Tooltip */}
            <div
              onMouseEnter={() => setHoveredTooltip('velocity')}
              onMouseLeave={() => setHoveredTooltip(null)}
              style={{ display: 'flex', justifyContent: 'space-between', padding: 10, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, fontSize: 12, position: 'relative', cursor: 'pointer' }}
            >
              <span style={{ color: '#64748b' }}>Velocity</span>
              <strong>28 SP</strong>
              {hoveredTooltip === 'velocity' && (
                <div style={{ position: 'absolute', top: -38, left: 10, background: '#0f172a', color: '#ffffff', padding: '4px 8px', borderRadius: 4, fontSize: 10, zIndex: 100, width: 200 }}>
                  Velocity: Average completed story points per sprint.
                </div>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              <div style={{ padding: 8, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>17</div>
                <div style={{ fontSize: 9, color: '#64748b' }}>Open Tasks</div>
              </div>
              <div style={{ padding: 8, background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, textAlign: 'center' }}>
                <div style={{ fontSize: 16, fontWeight: 700 }}>31</div>
                <div style={{ fontSize: 9, color: '#64748b' }}>Completed</div>
              </div>
            </div>
          </div>
        </div>

        {/* Sprint Info */}
        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 12 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 8 }}>Sprint Timeline</h3>
          <div style={{ padding: 10, background: '#eff6ff', borderLeft: '3px solid #3b82f6', borderRadius: '0 8px 8px 0', fontSize: 12 }}>
            <div style={{ fontWeight: 700, color: '#1e40af' }}>Sprint 14</div>
            <div style={{ fontSize: 10, color: '#64748b', marginTop: 2 }}>Ends in: 4 Days</div>
          </div>
        </div>

        {/* Recent Activity logs */}
        <div style={{ borderTop: '1px solid #f1f5f9', paddingTop: 12 }}>
          <h3 style={{ fontSize: 14, fontWeight: 700, color: '#0f172a', marginBottom: 10 }}>Recent Activity</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { text: 'Alex moved Messaging API to Review', time: '10m ago' },
              { text: 'Rahul completed Notification Service', time: '40m ago' },
              { text: 'Emily commented on Dashboard Redesign', time: '1h ago' },
              { text: 'Sarah created Search API', time: '2h ago' }
            ].map((act, idx) => (
              <div key={idx} style={{ fontSize: 11, lineHeight: 1.4, borderBottom: '1px solid #f8fafc', paddingBottom: 6 }}>
                <div style={{ color: '#334155' }}>{act.text}</div>
                <div style={{ fontSize: 9, color: '#94a3b8', marginTop: 1 }}>{act.time}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

    </div>
  );
}
