import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuthStore } from '../stores/authStore';

interface Workspace {
  _id: string;
  name: string;
  description: string;
}

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'analytics' | 'collaboration' | 'platform'>('overview');
  
  // Workspaces for dropdowns
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form states
  const [projectForm, setProjectForm] = useState({ name: '', description: '', visibility: 'public', workspaceId: '' });
  const [inviteForm, setInviteForm] = useState({ email: '', role: 'member', workspaceId: '' });
  const [postForm, setPostForm] = useState({ title: '', content: '', tags: '' });
  const [questionForm, setQuestionForm] = useState({ question: '', details: '' });
  const [discussionForm, setDiscussionForm] = useState({ title: '', category: 'GENERAL' });
  const [changelogForm, setChangelogForm] = useState({ version: 'v1.4.0', details: '' });

  // Load workspaces on component mount
  useEffect(() => {
    const fetchWorkspaces = async () => {
      try {
        const { data } = await api.get('/workspaces');
        const list = data.data || [];
        setWorkspaces(list);
        if (list.length > 0) {
          setProjectForm((prev) => ({ ...prev, workspaceId: list[0]._id }));
          setInviteForm((prev) => ({ ...prev, workspaceId: list[0]._id }));
        }
      } catch (err) {
        console.error('Failed to load workspaces for quick actions', err);
      }
    };
    fetchWorkspaces();
  }, []);

  // Stats data
  const overviewCards = [
    { label: 'Active Projects', value: '12', change: '+2 this month', trend: 'up', icon: 'folder', color: 'var(--primary)' },
    { label: 'Followers', value: '2,483', change: '+187 this week', trend: 'up', icon: 'group', color: 'var(--secondary)' },
    { label: 'Following', value: '512', change: 'Stable', trend: 'none', icon: 'person_add', color: 'var(--tertiary)' },
    { label: 'Profile Views', value: '18,947', change: '+12%', trend: 'up', icon: 'visibility', color: '#15803d' },
    { label: 'Project Views', value: '124,823', change: '+8.6%', trend: 'up', icon: 'insights', color: 'var(--primary)' },
    { label: 'Contributions', value: '184', change: '+16 this week', trend: 'up', icon: 'edit_calendar', color: 'var(--secondary)' },
    { label: 'Contributor Requests', value: '9', change: '9 Open', trend: 'none', icon: 'assignment_ind', color: 'var(--error)' },
    { label: 'Unread Messages', value: '7', change: '7 Unread', trend: 'up', icon: 'chat', color: '#15803d' },
    { label: 'Unread Notifications', value: '24', change: '24 Unread', trend: 'up', icon: 'notifications', color: 'var(--primary)' },
    { label: 'Saved Projects', value: '58', change: '58 Saved', trend: 'none', icon: 'bookmarks', color: 'var(--tertiary)' },
  ];

  const projectOverview = [
    { name: 'TaskForge', status: 'Building', progress: 82, followers: '12,482', contributors: 18, issues: 23, color: 'var(--primary)' },
    { name: 'DevTrack', status: 'Beta', progress: 95, followers: '3,241', contributors: 8, issues: 5, color: 'var(--secondary)' },
    { name: 'CodeSync', status: 'Planning', progress: 18, followers: '1,042', contributors: 2, issues: 14, color: 'var(--tertiary)' },
  ];

  const recentActivity = [
    { text: '✅ Pushed 12 commits to TaskForge', time: '10 min ago' },
    { text: '📝 Published a progress update', time: '40 min ago' },
    { text: '🎯 Completed Roadmap Milestone', time: '2 hours ago' },
    { text: '👤 Accepted contributor Rahul Sharma', time: '4 hours ago' },
    { text: '💬 Replied to discussion: "Authentication Architecture"', time: '1 day ago' },
    { text: '🚀 Released Version 1.3.0', time: '2 days ago' },
  ];

  const upcomingTasks = [
    { title: 'Finish Search API', priority: 'High', deadline: 'Tomorrow', color: 'var(--error)' },
    { title: 'Review Contributor Applications', priority: 'Medium', deadline: 'Today', color: 'var(--amber-700)' },
    { title: 'Deploy Backend v1.4', priority: 'High', deadline: 'Friday', color: 'var(--error)' },
    { title: 'Write Documentation', priority: 'Medium', deadline: 'Weekend', color: 'var(--outline)' },
  ];

  const roadmapStatus = [
    { title: 'Authentication', progress: 100, color: '#15803d' },
    { title: 'Project Management', progress: 100, color: '#15803d' },
    { title: 'Messaging', progress: 72, color: 'var(--primary)' },
    { title: 'Notifications', progress: 91, color: '#15803d' },
    { title: 'Developer Q&A', progress: 65, color: 'var(--secondary)' },
    { title: 'AI Assistant', progress: 18, color: 'var(--tertiary)' },
  ];

  const teamMembers = [
    { name: 'Alex Chen', role: 'Owner', initials: 'AC' },
    { name: 'Sarah Williams', role: 'Frontend Engineer', initials: 'SW' },
    { name: 'Rahul Sharma', role: 'Backend Engineer', initials: 'RS' },
    { name: 'Emily Johnson', role: 'UI/UX Designer', initials: 'EJ' },
    { name: 'David Kim', role: 'DevOps Engineer', initials: 'DK' },
  ];

  const openPositions = [
    { title: 'Frontend Developer', count: '2 Positions' },
    { title: 'Backend Developer', count: '1 Position' },
    { title: 'DevOps Engineer', count: '1 Position' },
  ];

  const recentDiscussions = [
    { title: 'Authentication Best Practices', replies: '54 Replies' },
    { title: 'Should we support GitLab?', replies: '89 Replies' },
    { title: 'Roadmap Feedback', replies: '23 Replies' },
  ];

  const recentQuestions = [
    'How should Socket.io scale horizontally?',
    'MongoDB aggregation optimization tips?',
    'Best deployment strategy for MERN?',
  ];

  const trendingProjects = [
    { name: 'AI Interview Coach', detail: '+421 Followers Today' },
    { name: 'CodeSync', detail: 'Trending #2' },
    { name: 'DevTrack', detail: 'Most Viewed' },
  ];

  const achievements = [
    { icon: 'emoji_events', text: '🏆 Top Contributor' },
    { icon: 'rocket_launch', text: '🚀 First Launch' },
    { icon: 'star', text: '⭐ Community Favorite' },
    { icon: 'lightbulb', text: '💡 Mentor' },
    { icon: 'local_fire_department', text: '🔥 25-Day Coding Streak' },
  ];

  const recommendedDevelopers = [
    { name: 'Rahul Sharma', role: 'Backend Engineer', skills: ['Node.js', 'MongoDB', 'Redis'], initials: 'RS' },
    { name: 'Sophia Lee', role: 'React Developer', skills: ['React', 'Next.js', 'TypeScript'], initials: 'SL' },
    { name: 'Michael Brown', role: 'DevOps Engineer', skills: ['AWS', 'Docker', 'Kubernetes'], initials: 'MB' },
  ];

  const systemStatus = [
    { name: 'API Status', status: 'Operational', dot: '#15803d' },
    { name: 'Database', status: 'Healthy', dot: '#15803d' },
    { name: 'Socket Server', status: 'Connected', dot: '#15803d' },
    { name: 'Storage', status: 'Healthy', dot: '#15803d' },
  ];

  const todaySummary = [
    { label: 'New Followers', value: '+32', color: 'var(--primary)' },
    { label: 'Project Views', value: '+1,842', color: 'var(--secondary)' },
    { label: 'Messages Received', value: '14', color: '#15803d' },
    { label: 'Notifications', value: '24', color: 'var(--tertiary)' },
    { label: 'Contributor Applications', value: '3', color: 'var(--error)' },
    { label: 'Completed Tasks', value: '5', color: '#15803d' },
  ];

  const footerInsights = [
    'Your projects are performing 18% better than last week.',
    'The "TaskForge v1.3.0 Release" post is currently your highest-performing update.',
    'Most visitors discovered your profile through the Trending Projects page.',
    'Suggested next action: Publish another development update to maintain engagement.'
  ];

  const handleQuickAction = (action: string) => {
    if (action === 'View Analytics') {
      setActiveSubTab('analytics');
      toast.success('Switched dashboard tab to Analytics Panel');
      return;
    }
    setActiveModal(action);
  };

  // Submit handers calling backend endpoints
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!projectForm.name || !projectForm.workspaceId) {
      toast.error('Project name and target workspace are required');
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post('/projects', {
        name: projectForm.name,
        description: projectForm.description,
        visibility: projectForm.visibility,
        workspaceId: projectForm.workspaceId,
      });

      // Save to localStorage so ProjectPage instantly updates
      const newProj = {
        id: `proj_custom_${Date.now()}`,
        name: projectForm.name,
        desc: projectForm.description || 'Custom collaborative development workspace.',
        status: 'Building',
        followers: '1',
        techStack: ['React', 'Node.js'],
      };

      const existingRaw = localStorage.getItem('taskforge_custom_projects');
      let existing: any[] = [];
      if (existingRaw) {
        try {
          existing = JSON.parse(existingRaw);
        } catch {}
      }
      localStorage.setItem('taskforge_custom_projects', JSON.stringify([newProj, ...existing]));

      toast.success(`Project "${projectForm.name}" created successfully!`);
      setProjectForm({ name: '', description: '', visibility: 'public', workspaceId: workspaces[0]?._id || '' });
      setActiveModal(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to create project in database');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInviteContributor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteForm.email || !inviteForm.workspaceId) {
      toast.error('Contributor email and workspace selection are required');
      return;
    }
    setIsSubmitting(true);
    try {
      await api.post(`/workspaces/${inviteForm.workspaceId}/invite`, {
        email: inviteForm.email,
        role: inviteForm.role,
      });

      // Add to simulated careers open positions / notification
      const newInvite = {
        id: `invite_${Date.now()}`,
        email: inviteForm.email,
        role: inviteForm.role,
        workspaceName: workspaces.find(w => w._id === inviteForm.workspaceId)?.name || 'Custom Team',
      };
      const existingRaw = localStorage.getItem('taskforge_custom_invites');
      let existing: any[] = [];
      if (existingRaw) {
        try {
          existing = JSON.parse(existingRaw);
        } catch {}
      }
      localStorage.setItem('taskforge_custom_invites', JSON.stringify([newInvite, ...existing]));

      toast.success(`Invitation successfully sent to ${inviteForm.email}!`);
      setInviteForm({ email: '', role: 'member', workspaceId: workspaces[0]?._id || '' });
      setActiveModal(null);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to send workspace invitation');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      const tagList = postForm.tags
        .split(' ')
        .filter((t) => t.startsWith('#'))
        .map((t) => t.trim());

      const newPost = {
        id: `p_custom_${Date.now()}`,
        author: user ? `${user.name} (You)` : 'Alex Chen (You)',
        role: 'Full Stack Developer',
        avatarInitials: 'AC',
        titleText: postForm.title,
        contentText: postForm.content,
        tags: tagList.length > 0 ? tagList : ['#BuildInPublic', '#TaskForge'],
        likes: 0,
        hasLiked: false,
        comments: [],
        timeLabel: 'Just now',
      };

      const existingRaw = localStorage.getItem('taskforge_custom_posts');
      let existing: any[] = [];
      if (existingRaw) {
        try {
          existing = JSON.parse(existingRaw);
        } catch {}
      }
      localStorage.setItem('taskforge_custom_posts', JSON.stringify([newPost, ...existing]));

      toast.success(`Post "${postForm.title}" published to community feed successfully!`);
      setPostForm({ title: '', content: '', tags: '' });
      setActiveModal(null);
      setIsSubmitting(false);
    }, 800);
  };

  const handleAskQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      const newQ = {
        id: `q_custom_${Date.now()}`,
        question: questionForm.question.trim(),
        author: user ? `${user.name} (You)` : 'Alex Chen (You)',
        upvotes: 1,
        hasUpvoted: true,
        answer: questionForm.details.trim() || 'No answer details provided yet.',
        isAccepted: false,
      };

      const existingRaw = localStorage.getItem('taskforge_custom_qas');
      let existing: any[] = [];
      if (existingRaw) {
        try {
          existing = JSON.parse(existingRaw);
        } catch {}
      }
      localStorage.setItem('taskforge_custom_qas', JSON.stringify([newQ, ...existing]));

      toast.success(`Question published to Q&A board!`);
      setQuestionForm({ question: '', details: '' });
      setActiveModal(null);
      setIsSubmitting(false);
    }, 800);
  };

  const handleStartDiscussion = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      const newDisc = {
        id: `d_custom_${Date.now()}`,
        category: discussionForm.category,
        title: discussionForm.title.trim(),
        author: user ? `${user.name} (You)` : 'Alex Chen (You)',
        time: 'Just now',
        replies: 0,
      };

      const existingRaw = localStorage.getItem('taskforge_custom_discussions');
      let existing: any[] = [];
      if (existingRaw) {
        try {
          existing = JSON.parse(existingRaw);
        } catch {}
      }
      localStorage.setItem('taskforge_custom_discussions', JSON.stringify([newDisc, ...existing]));

      toast.success(`Discussion topic started in category ${discussionForm.category}!`);
      setDiscussionForm({ title: '', category: 'GENERAL' });
      setActiveModal(null);
      setIsSubmitting(false);
    }, 800);
  };

  const handlePublishChangelog = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      const newChangelog = {
        version: changelogForm.version,
        added: changelogForm.details.split('\n').filter(line => line.trim().length > 0),
        fixed: [],
        improved: []
      };

      localStorage.setItem('taskforge_custom_changelog', JSON.stringify(newChangelog));

      toast.success(`Changelog ${changelogForm.version} successfully published to TaskForge!`);
      setChangelogForm({ version: 'v1.4.0', details: '' });
      setActiveModal(null);
      setIsSubmitting(false);
    }, 800);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 1200, margin: '0 auto' }}>
      
      {/* Welcome Banner */}
      <section style={{
        background: 'linear-gradient(135deg, var(--primary) 0%, #1e40af 100%)',
        color: '#ffffff',
        borderRadius: 'var(--radius-xl)',
        padding: '24px 32px',
        boxShadow: 'var(--shadow-md)',
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: 20
      }}>
        {/* Welcome Text */}
        <div style={{ zIndex: 10, minWidth: 280 }}>
          <p style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.8)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 6 }}>
            Developer Portal
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 700, color: '#ffffff', marginBottom: 6 }}>
            Good Morning, {user?.name || 'User'} 👋
          </h1>
          <p style={{ fontSize: 14, color: 'rgba(255,255,255,0.9)', margin: 0 }}>
            Welcome back! Here's what's happening across your projects today.
          </p>
        </div>

        {/* User Badges */}
        <div style={{ display: 'flex', gap: 16, zIndex: 10, flexWrap: 'wrap' }}>
          <div style={{
            background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)',
            padding: '8px 16px', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: 8
          }}>
            <span style={{ fontSize: 18 }}>🔥</span>
            <span style={{ fontSize: 13, fontWeight: 700 }}>27 Days Streak</span>
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)',
            padding: '8px 16px', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: 8
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#f59e0b' }}>military_tech</span>
            <span style={{ fontSize: 13, fontWeight: 700 }}>Expert Builder</span>
          </div>
          <div style={{
            background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)',
            padding: '8px 16px', borderRadius: 'var(--radius)', display: 'flex', alignItems: 'center', gap: 8
          }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18, color: '#f59e0b' }}>star</span>
            <span style={{ fontSize: 13, fontWeight: 700 }}>12,450 XP</span>
          </div>
        </div>
      </section>

      {/* Quick Actions Row */}
      <section style={{
        display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center',
        background: 'var(--surface-container-low)', padding: '10px 14px', borderRadius: 'var(--radius)'
      }}>
        <span style={{ fontSize: 12, fontWeight: 700, color: 'var(--outline)', textTransform: 'uppercase', paddingRight: 4 }}>
          Quick Actions:
        </span>
        {[
          { name: 'Create Project', icon: 'create_new_folder' },
          { name: 'Create Post', icon: 'rss_feed' },
          { name: 'Ask Question', icon: 'quiz' },
          { name: 'Start Discussion', icon: 'forum' },
          { name: 'Invite Contributors', icon: 'group_add' },
          { name: 'Publish Changelog', icon: 'new_releases' },
          { name: 'View Analytics', icon: 'bar_chart' }
        ].map((act) => (
          <button
            key={act.name}
            onClick={() => handleQuickAction(act.name)}
            className="btn btn-secondary btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12, padding: '5px 12px' }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 15 }}>{act.icon}</span>
            {act.name}
          </button>
        ))}
      </section>

      {/* Main Tab Switcher */}
      <div style={{
        display: 'flex', gap: 6, borderBottom: '1px solid rgba(115, 118, 134, 0.15)', paddingBottom: 0
      }}>
        {[
          { id: 'overview', label: 'Dashboard Overview', icon: 'dashboard' },
          { id: 'analytics', label: 'Analytics Panel', icon: 'bar_chart' },
          { id: 'collaboration', label: 'Collaboration & Tasks', icon: 'groups' },
          { id: 'platform', label: 'Platform & Status', icon: 'dns' }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveSubTab(tab.id as any)}
            style={{
              background: 'none', border: 'none', cursor: 'pointer',
              padding: '10px 18px', fontSize: 13, fontWeight: 600,
              display: 'flex', alignItems: 'center', gap: 6,
              color: activeSubTab === tab.id ? 'var(--primary)' : 'var(--outline)',
              borderBottom: activeSubTab === tab.id ? '2.5px solid var(--primary)' : '2.5px solid transparent',
              transition: 'var(--transition)'
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>{tab.icon}</span>
            {tab.label}
          </button>
        ))}
      </div>

      {/* Sub Tabs Panel Content */}
      <div style={{ minHeight: 400 }}>
        
        {/* TAB 1: OVERVIEW */}
        {activeSubTab === 'overview' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Overview cards grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 14 }}>
              {overviewCards.map((c) => (
                <div key={c.label} className="glass-card" style={{ padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="material-symbols-outlined" style={{ color: c.color, background: `${c.color}12`, padding: 6, borderRadius: 'var(--radius-sm)' }}>
                      {c.icon}
                    </span>
                    <span style={{ fontSize: 10, color: c.trend === 'up' ? '#15803d' : 'var(--outline)', fontWeight: 600 }}>{c.change}</span>
                  </div>
                  <div>
                    <h3 style={{ fontSize: 24, fontWeight: 700, margin: 0 }}>{c.value}</h3>
                    <p style={{ fontSize: 11, color: 'var(--on-surface-variant)', margin: 0, fontWeight: 500 }}>{c.label}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Asymmetric layout for projects list & activity */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20 }}>
              
              {/* Project overview list */}
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Active Projects Overview</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {projectOverview.map((p) => (
                    <div key={p.name} className="glass-card" style={{ padding: 16, display: 'flex', gap: 16, alignItems: 'center' }}>
                      <div style={{ width: 4, height: 40, borderRadius: 2, background: p.color }} />
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                          <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--on-surface)' }}>{p.name}</h4>
                          <span style={{
                            fontSize: 10, fontWeight: 700, color: p.status === 'Building' ? 'var(--primary)' : p.status === 'Beta' ? '#b45309' : 'var(--outline)'
                          }}>{p.status}</span>
                        </div>
                        <div className="progress-bar">
                          <div className="progress-fill" style={{ width: `${p.progress}%`, background: p.color }} />
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', minWidth: 90 }}>
                        <span style={{ fontSize: 13, fontWeight: 700, color: p.color }}>{p.progress}%</span>
                        <div style={{ fontSize: 10, color: 'var(--outline)' }}>{p.followers} followers</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Recent activities */}
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Recent Activities</h3>
                <div className="glass-card" style={{ padding: '8px 16px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {recentActivity.map((act, i) => (
                    <div key={i} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: i < recentActivity.length - 1 ? '1px solid rgba(115,118,134,0.08)' : 'none' }}>
                      <span style={{ fontSize: 12, color: 'var(--on-surface)', fontWeight: 500 }}>{act.text}</span>
                      <span style={{ fontSize: 10, color: 'var(--outline)' }}>{act.time}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          </div>
        )}

        {/* TAB 2: ANALYTICS */}
        {activeSubTab === 'analytics' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {/* Analytics grids */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              {/* Project Analytics */}
              <div className="glass-card" style={{ padding: 18 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--primary)' }}>Project Analytics</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { label: 'Total Views', value: '124,823' },
                    { label: 'Followers', value: '12,482' },
                    { label: 'Discussions', value: '321' },
                    { label: 'Posts', value: '146' },
                    { label: 'Contributors', value: '18' },
                    { label: 'Issues', value: '23' },
                    { label: 'Closed Issues', value: '198' },
                    { label: 'Roadmap Completion', value: '82%' }
                  ].map((stat) => (
                    <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, borderBottom: '1px solid rgba(115,118,134,0.06)', paddingBottom: 6 }}>
                      <span style={{ color: 'var(--on-surface-variant)', fontWeight: 500 }}>{stat.label}</span>
                      <span style={{ color: 'var(--on-surface)', fontWeight: 700 }}>{stat.value}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visitor Analytics */}
              <div className="glass-card" style={{ padding: 18 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: '#15803d' }}>Visitor Analytics</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 14 }}>
                  {[
                    { label: 'Today', value: '2,483 Visitors' },
                    { label: 'Yesterday', value: '2,215 Visitors' },
                    { label: 'Last 7 Days', value: '15,284 Visitors' },
                    { label: 'Last 30 Days', value: '71,842 Visitors' }
                  ].map((stat) => (
                    <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13 }}>
                      <span style={{ color: 'var(--on-surface-variant)', fontWeight: 500 }}>{stat.label}</span>
                      <span style={{ color: 'var(--on-surface)', fontWeight: 700 }}>{stat.value}</span>
                    </div>
                  ))}
                </div>

                {/* Country distribution */}
                <h4 style={{ fontSize: 12, fontWeight: 700, color: 'var(--outline)', textTransform: 'uppercase', marginBottom: 8 }}>Top Countries</h4>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {['India', 'United States', 'Germany', 'Canada', 'United Kingdom'].map((country) => (
                    <span key={country} style={{
                      fontSize: 11, fontWeight: 600, color: 'var(--on-surface)',
                      background: 'var(--surface-container-low)', padding: '4px 10px', borderRadius: 4,
                      border: '1px solid rgba(115,118,134,0.1)'
                    }}>
                      📍 {country}
                    </span>
                  ))}
                </div>
              </div>

              {/* Engagement Stats */}
              <div className="glass-card" style={{ padding: 18 }}>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14, color: 'var(--secondary)' }}>Engagement Analytics</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {[
                    { label: 'Post Likes', value: '18,452' },
                    { label: 'Comments', value: '4,621' },
                    { label: 'Shares', value: '1,304' },
                    { label: 'Bookmarks', value: '987' },
                    { label: 'Average Engagement Rate', value: '14.8%' }
                  ].map((stat) => (
                    <div key={stat.label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, borderBottom: '1px solid rgba(115,118,134,0.06)', paddingBottom: 6 }}>
                      <span style={{ color: 'var(--on-surface-variant)', fontWeight: 500 }}>{stat.label}</span>
                      <span style={{ color: 'var(--on-surface)', fontWeight: 700 }}>{stat.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: COLLABORATION & TASKS */}
        {activeSubTab === 'collaboration' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 16 }}>
            {/* Upcoming Tasks */}
            <div className="glass-card" style={{ padding: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Upcoming Deadlines</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {upcomingTasks.map((t) => (
                  <div key={t.title} style={{ padding: 10, background: 'var(--surface-container-low)', borderRadius: 'var(--radius)', display: 'flex', gap: 10 }}>
                    <div style={{ width: 4, background: t.color, borderRadius: 2 }} />
                    <div style={{ flex: 1 }}>
                      <h4 style={{ fontSize: 12, fontWeight: 600, margin: 0 }}>{t.title}</h4>
                      <p style={{ fontSize: 10, color: 'var(--outline)', margin: '2px 0 0 0' }}>{t.deadline} · {t.priority} Priority</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Team Members */}
            <div className="glass-card" style={{ padding: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Core Team</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {teamMembers.map((m) => (
                  <div key={m.name} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div className="avatar avatar-sm" style={{ background: 'var(--primary-container)', color: 'var(--on-primary)', fontSize: 10, fontWeight: 700 }}>
                      {m.initials}
                    </div>
                    <div>
                      <h4 style={{ fontSize: 12, fontWeight: 600, margin: 0 }}>{m.name}</h4>
                      <p style={{ fontSize: 10, color: 'var(--outline)', margin: 0 }}>{m.role}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Open positions */}
            <div className="glass-card" style={{ padding: 16 }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Open Positions</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {openPositions.map((pos) => (
                  <div key={pos.title} style={{ display: 'flex', justifyContent: 'space-between', padding: 8, background: 'var(--surface-container-low)', borderRadius: 'var(--radius)' }}>
                    <span style={{ fontSize: 12, fontWeight: 600 }}>{pos.title}</span>
                    <span className="badge" style={{ background: 'var(--primary-container)', color: 'var(--on-primary)', fontSize: 10, fontWeight: 700 }}>
                      {pos.count}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommended Developers */}
            <div className="glass-card" style={{ padding: 16, gridColumn: 'span 2' }}>
              <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 12 }}>Recommended Developers</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                {recommendedDevelopers.map((dev) => (
                  <div key={dev.name} style={{ padding: 12, border: '1px solid rgba(115,118,134,0.12)', borderRadius: 'var(--radius)', background: 'var(--surface-container-low)', display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                      <div className="avatar avatar-sm" style={{ background: 'var(--secondary-container)', color: 'var(--on-secondary-container)', fontSize: 10, fontWeight: 700 }}>
                        {dev.initials}
                      </div>
                      <div>
                        <h4 style={{ fontSize: 12, fontWeight: 600, margin: 0 }}>{dev.name}</h4>
                        <p style={{ fontSize: 9, color: 'var(--outline)', margin: 0 }}>{dev.role}</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginTop: 4 }}>
                      {dev.skills.map(s => (
                        <span key={s} style={{ fontSize: 9, padding: '2px 6px', background: 'var(--surface-container-lowest)', border: '1px solid rgba(115,118,134,0.1)', borderRadius: 3 }}>
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: PLATFORM STATUS */}
        {activeSubTab === 'platform' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 280px', gap: 20 }}>
            {/* Discussions & Questions */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Recent Discussions</h3>
                <div className="glass-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {recentDiscussions.map((d) => (
                    <div key={d.title} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, borderBottom: '1px solid rgba(115,118,134,0.06)', paddingBottom: 6 }}>
                      <span style={{ fontWeight: 600, color: 'var(--on-surface)' }}>{d.title}</span>
                      <span style={{ color: 'var(--primary)', fontWeight: 700 }}>{d.replies}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Recent Questions</h3>
                <div className="glass-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {recentQuestions.map((q) => (
                    <div key={q} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12, color: 'var(--on-surface-variant)', fontWeight: 500 }}>
                      <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--outline)' }}>help</span>
                      {q}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Trending Projects & Roadmap */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Trending Projects</h3>
                <div className="glass-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {trendingProjects.map((tp) => (
                    <div key={tp.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ fontWeight: 600 }}>{tp.name}</span>
                      <span className="badge badge-success" style={{
                        background: 'rgba(21, 128, 61, 0.1)', color: '#15803d', padding: '2px 6px', fontSize: 9, fontWeight: 700
                      }}>{tp.detail}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Roadmap Status</h3>
                <div className="glass-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {roadmapStatus.map((rm) => (
                    <div key={rm.title} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                      <span>{rm.title}</span>
                      <span style={{ color: rm.color, fontWeight: 700 }}>{rm.progress}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* System Status & Achievements */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>System Operations</h3>
                <div className="glass-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {systemStatus.map((sys) => (
                    <div key={sys.name} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
                      <span style={{ fontWeight: 500, color: 'var(--on-surface-variant)' }}>{sys.name}</span>
                      <span style={{ color: sys.dot, fontWeight: 700 }}>{sys.status}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 10 }}>Achievements</h3>
                <div className="glass-card" style={{ padding: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {achievements.map((ach) => (
                    <div key={ach.text} style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600 }}>
                      {ach.text}
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>
        )}

      </div>

      {/* Today's Summary Row */}
      <section className="glass-card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: 15, fontWeight: 700, marginBottom: 14 }}>Today's Statistics Summary</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 12 }}>
          {todaySummary.map((sum) => (
            <div key={sum.label} style={{
              background: 'var(--surface-container-low)', padding: 12, borderRadius: 'var(--radius)',
              textAlign: 'center', border: '1px solid rgba(115,118,134,0.08)'
            }}>
              <div style={{ fontSize: 20, fontWeight: 700, color: sum.color, marginBottom: 2 }}>{sum.value}</div>
              <div style={{ fontSize: 10, fontWeight: 600, color: 'var(--outline)' }}>{sum.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer Insights (Persists at bottom) */}
      <section className="glass-card" style={{
        background: 'var(--surface-container-low)',
        padding: '16px 20px',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        borderLeft: '4px solid var(--primary)'
      }}>
        <h4 style={{ fontSize: 12, fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.04em', margin: 0 }}>
          💡 AI Insights & Next Actions
        </h4>
        <ul style={{ paddingLeft: 20, fontSize: 13, color: 'var(--on-surface-variant)', lineHeight: 1.5, margin: 0 }}>
          {footerInsights.map((insight, idx) => (
            <li key={idx} style={{ marginBottom: idx < footerInsights.length - 1 ? 4 : 0 }}>{insight}</li>
          ))}
        </ul>
      </section>

      {/* ─── QUICK ACTION MODALS ─── */}
      {activeModal && (
        <div className="modal-overlay" onClick={() => setActiveModal(null)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()} style={{ padding: 22 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)', margin: 0 }}>{activeModal}</h3>
              <button className="btn btn-ghost btn-icon btn-sm" onClick={() => setActiveModal(null)} style={{ padding: 4 }}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {/* ACTION: CREATE PROJECT */}
            {activeModal === 'Create Project' && (
              <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="input-group">
                  <label className="label">Project Name</label>
                  <div className="input-wrap active-glow">
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. My Microservice"
                      value={projectForm.name}
                      onChange={(e) => setProjectForm({ ...projectForm, name: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Select Workspace</label>
                  <div className="input-wrap active-glow">
                    <select
                      className="input"
                      value={projectForm.workspaceId}
                      onChange={(e) => setProjectForm({ ...projectForm, workspaceId: e.target.value })}
                      style={{ background: 'transparent', border: 'none', width: '100%', fontSize: 13 }}
                      required
                    >
                      {workspaces.map(ws => <option key={ws._id} value={ws._id}>{ws.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Visibility</label>
                  <div className="input-wrap active-glow">
                    <select
                      className="input"
                      value={projectForm.visibility}
                      onChange={(e) => setProjectForm({ ...projectForm, visibility: e.target.value })}
                      style={{ background: 'transparent', border: 'none', width: '100%', fontSize: 13 }}
                    >
                      <option value="public">Public</option>
                      <option value="private">Private</option>
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Description</label>
                  <div className="input-wrap active-glow" style={{ padding: '8px 10px' }}>
                    <textarea
                      placeholder="Enter description..."
                      value={projectForm.description}
                      onChange={(e) => setProjectForm({ ...projectForm, description: e.target.value })}
                      style={{ background: 'transparent', border: 'none', outline: 'none', width: '100%', minHeight: 60, fontSize: 13, resize: 'none', color: 'var(--on-surface)' }}
                    />
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                  {isSubmitting ? <span className="spinner" /> : 'Create Project'}
                </button>
              </form>
            )}

            {/* ACTION: INVITE CONTRIBUTORS */}
            {activeModal === 'Invite Contributors' && (
              <form onSubmit={handleInviteContributor} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="input-group">
                  <label className="label">Contributor Email</label>
                  <div className="input-wrap active-glow">
                    <input
                      type="email"
                      className="input"
                      placeholder="dev@taskforge.com"
                      value={inviteForm.email}
                      onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Select Workspace</label>
                  <div className="input-wrap active-glow">
                    <select
                      className="input"
                      value={inviteForm.workspaceId}
                      onChange={(e) => setInviteForm({ ...inviteForm, workspaceId: e.target.value })}
                      style={{ background: 'transparent', border: 'none', width: '100%', fontSize: 13 }}
                      required
                    >
                      {workspaces.map(ws => <option key={ws._id} value={ws._id}>{ws.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Role</label>
                  <div className="input-wrap active-glow">
                    <select
                      className="input"
                      value={inviteForm.role}
                      onChange={(e) => setInviteForm({ ...inviteForm, role: e.target.value })}
                      style={{ background: 'transparent', border: 'none', width: '100%', fontSize: 13 }}
                    >
                      <option value="member">Member</option>
                      <option value="admin">Admin</option>
                      <option value="viewer">Viewer</option>
                    </select>
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                  {isSubmitting ? <span className="spinner" /> : 'Send Invite'}
                </button>
              </form>
            )}

            {/* ACTION: CREATE POST */}
            {activeModal === 'Create Post' && (
              <form onSubmit={handleCreatePost} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="input-group">
                  <label className="label">Post Title</label>
                  <div className="input-wrap active-glow">
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. Launched new auth service!"
                      value={postForm.title}
                      onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Content</label>
                  <div className="input-wrap active-glow" style={{ padding: '8px 10px' }}>
                    <textarea
                      placeholder="What is on your mind?"
                      value={postForm.content}
                      onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                      required
                      style={{ background: 'transparent', border: 'none', outline: 'none', width: '100%', minHeight: 80, fontSize: 13, resize: 'none', color: 'var(--on-surface)' }}
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Tags</label>
                  <div className="input-wrap active-glow">
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. #NodeJS #BuildInPublic"
                      value={postForm.tags}
                      onChange={(e) => setPostForm({ ...postForm, tags: e.target.value })}
                    />
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                  {isSubmitting ? <span className="spinner" /> : 'Publish Post'}
                </button>
              </form>
            )}

            {/* ACTION: ASK QUESTION */}
            {activeModal === 'Ask Question' && (
              <form onSubmit={handleAskQuestion} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="input-group">
                  <label className="label">Your Question</label>
                  <div className="input-wrap active-glow">
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. How to scale Socket.io?"
                      value={questionForm.question}
                      onChange={(e) => setQuestionForm({ ...questionForm, question: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Details</label>
                  <div className="input-wrap active-glow" style={{ padding: '8px 10px' }}>
                    <textarea
                      placeholder="Explain details here..."
                      value={questionForm.details}
                      onChange={(e) => setQuestionForm({ ...questionForm, details: e.target.value })}
                      required
                      style={{ background: 'transparent', border: 'none', outline: 'none', width: '100%', minHeight: 80, fontSize: 13, resize: 'none', color: 'var(--on-surface)' }}
                    />
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                  {isSubmitting ? <span className="spinner" /> : 'Ask Question'}
                </button>
              </form>
            )}

            {/* ACTION: START DISCUSSION */}
            {activeModal === 'Start Discussion' && (
              <form onSubmit={handleStartDiscussion} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="input-group">
                  <label className="label">Discussion Category</label>
                  <div className="input-wrap active-glow">
                    <select
                      className="input"
                      value={discussionForm.category}
                      onChange={(e: any) => setDiscussionForm({ ...discussionForm, category: e.target.value })}
                      style={{ background: 'transparent', border: 'none', width: '100%', fontSize: 13 }}
                    >
                      <option value="GENERAL">GENERAL</option>
                      <option value="FEATURE REQUEST">FEATURE REQUEST</option>
                      <option value="HELP">HELP</option>
                      <option value="IDEAS">IDEAS</option>
                      <option value="BUGS">BUGS</option>
                    </select>
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Topic Title</label>
                  <div className="input-wrap active-glow">
                    <input
                      type="text"
                      className="input"
                      placeholder="e.g. Best database options..."
                      value={discussionForm.title}
                      onChange={(e) => setDiscussionForm({ ...discussionForm, title: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                  {isSubmitting ? <span className="spinner" /> : 'Post Topic'}
                </button>
              </form>
            )}

            {/* ACTION: PUBLISH CHANGELOG */}
            {activeModal === 'Publish Changelog' && (
              <form onSubmit={handlePublishChangelog} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="input-group">
                  <label className="label">Version</label>
                  <div className="input-wrap active-glow">
                    <input
                      type="text"
                      className="input"
                      placeholder="v1.4.0"
                      value={changelogForm.version}
                      onChange={(e) => setChangelogForm({ ...changelogForm, version: e.target.value })}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Release Details</label>
                  <div className="input-wrap active-glow" style={{ padding: '8px 10px' }}>
                    <textarea
                      placeholder="Added... Fixed... Improved..."
                      value={changelogForm.details}
                      onChange={(e) => setChangelogForm({ ...changelogForm, details: e.target.value })}
                      required
                      style={{ background: 'transparent', border: 'none', outline: 'none', width: '100%', minHeight: 80, fontSize: 13, resize: 'none', color: 'var(--on-surface)' }}
                    />
                  </div>
                </div>

                <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                  {isSubmitting ? <span className="spinner" /> : 'Publish Changelog'}
                </button>
              </form>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
