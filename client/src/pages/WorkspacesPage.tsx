import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../services/api';

interface WorkspaceData {
  _id: string;
  name: string;
  description: string;
  coverColor?: string;
  logo?: string;
  members?: any[];
}

const defaultWorkspaces = [
  { name: 'Engineering', description: 'All engineering teams, cycles, and services', logo: 'developer_mode', coverColor: 'var(--primary)' },
  { name: 'Design Studio', description: 'UX, branding, and creative design systems', logo: 'palette', coverColor: 'var(--tertiary)' },
  { name: 'Marketing', description: 'Growth, campaigns, analytics, and content', logo: 'campaign', coverColor: 'var(--secondary)' },
];

const workspaceColors = ['var(--primary)', 'var(--secondary)', 'var(--tertiary)', '#15803d', '#b45309', '#6d28d9'];
const workspaceLogos = ['developer_mode', 'palette', 'campaign', 'cloud_queue', 'layers', 'security'];

export default function WorkspacesPage() {
  const [workspaces, setWorkspaces] = useState<WorkspaceData[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [form, setForm] = useState({ name: '', description: '' });

  const fetchWorkspaces = async () => {
    try {
      setIsLoading(true);
      const { data } = await api.get('/workspaces');
      let list = data.data || [];

      // If empty in DB, auto-seed the default workspaces to database
      if (list.length === 0) {
        const seededList: WorkspaceData[] = [];
        for (const item of defaultWorkspaces) {
          const res = await api.post('/workspaces', item);
          seededList.push(res.data.data.workspace);
        }
        list = seededList;
      }
      setWorkspaces(list);
    } catch (err) {
      toast.error('Failed to load workspaces');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkspaces();
  }, []);

  const handleCreateWorkspace = async () => {
    if (!form.name.trim()) return;

    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim() || 'Custom created team workspace',
        coverColor: workspaceColors[workspaces.length % workspaceColors.length],
        logo: workspaceLogos[workspaces.length % workspaceLogos.length],
      };

      const { data } = await api.post('/workspaces', payload);
      const newWs = data.data.workspace;

      setWorkspaces((prev) => [newWs, ...prev]);
      toast.success('Workspace created and files initialized!');
      setForm({ name: '', description: '' });
      setShowCreate(false);
    } catch (err) {
      toast.error('Failed to create workspace');
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <p style={{ fontSize: 12, fontWeight: 500, color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>
            Organization
          </p>
          <h1 style={{ fontSize: 28, fontWeight: 600, color: 'var(--on-surface)' }}>Workspaces</h1>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}>
          <span className="material-symbols-outlined" style={{ fontSize: 16 }}>add</span>
          New Workspace
        </button>
      </div>

      {isLoading ? (
        <div style={{ display: 'flex', justifyContent: 'center', padding: '48px 0' }}>
          <span className="spinner" style={{ borderColor: 'rgba(0, 74, 198, 0.2)', borderTopColor: 'var(--primary)', width: 28, height: 28, borderWidth: 3 }} />
        </div>
      ) : (
        /* Workspace Grid */
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 20 }}>
          {workspaces.map((ws) => (
            <Link key={ws._id} to={`/projects?workspace=${ws._id}`} style={{ textDecoration: 'none' }}>
              <div className="glass-card" style={{
                cursor: 'pointer',
                position: 'relative',
                overflow: 'hidden',
                padding: 0,
                display: 'flex',
                flexDirection: 'column',
                height: '100%',
              }}
              >
                {/* Color Accent Bar */}
                <div style={{ height: 4, background: ws.coverColor || 'var(--primary)' }} />

                <div style={{ padding: 20, display: 'flex', flexDirection: 'column', flex: 1, justifyContent: 'space-between' }}>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
                      <div style={{
                        width: 42, height: 42, borderRadius: 'var(--radius)',
                        background: 'rgba(0, 74, 198, 0.06)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <span className="material-symbols-outlined" style={{ color: 'var(--primary)', fontSize: 22 }}>
                          {ws.logo || 'layers'}
                        </span>
                      </div>
                      <div>
                        <div style={{ fontWeight: 600, color: 'var(--on-surface)', fontSize: 15 }}>{ws.name}</div>
                        <div style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>
                          {ws.members?.length || 1} members
                        </div>
                      </div>
                    </div>
                    <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', lineHeight: 1.5, marginBottom: 16 }}>
                      {ws.description}
                    </p>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid rgba(195,198,215,0.2)' }}>
                    <div style={{ display: 'flex', gap: -6 }}>
                      {['JD', 'AK', 'SR'].slice(0, ws.members?.length || 1).map((init, i) => (
                        <div
                          key={init}
                          className="avatar avatar-sm"
                          style={{
                            marginLeft: i > 0 ? -8 : 0,
                            border: '2px solid var(--surface-container-lowest)',
                            fontSize: 8,
                            fontWeight: 700,
                          }}
                        >
                          {init}
                        </div>
                      ))}
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--primary)', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 2 }}>
                      Open
                      <span className="material-symbols-outlined" style={{ fontSize: 14 }}>arrow_forward</span>
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))}

          {/* Create Workspace dotted placeholder */}
          <div
            className="glass-card"
            style={{
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: 180,
              border: '2px dashed rgba(195, 198, 215, 0.7)',
              background: 'transparent',
              boxShadow: 'none',
              gap: 12,
            }}
            onClick={() => setShowCreate(true)}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = 'var(--primary)';
              (e.currentTarget as HTMLElement).style.background = 'rgba(0, 74, 198, 0.02)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLElement).style.borderColor = 'rgba(195, 198, 215, 0.7)';
              (e.currentTarget as HTMLElement).style.background = 'transparent';
            }}
          >
            <div style={{
              width: 44, height: 44, borderRadius: 'var(--radius)',
              background: 'var(--surface-container)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: 'var(--outline)',
            }}>
              <span className="material-symbols-outlined" style={{ fontSize: 22 }}>add</span>
            </div>
            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--on-surface-variant)' }}>Create Workspace</span>
          </div>
        </div>
      )}

      {/* Create Workspace Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div style={{ padding: 24 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                <h3 style={{ fontSize: 18, fontWeight: 600 }}>Create Workspace</h3>
                <button className="btn btn-ghost btn-icon" onClick={() => setShowCreate(false)} style={{ padding: 4 }}>
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div className="input-group">
                  <label className="label">Workspace Name</label>
                  <input
                    className="standalone"
                    placeholder="e.g. Engineering, Design, Marketing"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    autoFocus
                  />
                </div>
                <div className="input-group">
                  <label className="label">Description (optional)</label>
                  <textarea
                    className="standalone"
                    placeholder="What is this workspace for?"
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                  />
                </div>

                <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 8 }}>
                  <button className="btn btn-secondary" onClick={() => setShowCreate(false)}>Cancel</button>
                  <button className="btn btn-primary" onClick={handleCreateWorkspace} disabled={!form.name.trim()}>
                    Create Workspace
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
