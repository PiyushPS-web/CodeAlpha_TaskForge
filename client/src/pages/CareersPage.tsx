import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

interface Position {
  id: string;
  project: string;
  title: string;
  skills: string[];
  location: string;
  openCount: number;
}

interface CustomInvite {
  id: string;
  email: string;
  role: string;
  workspaceName: string;
}

export default function CareersPage() {
  const [positions] = useState<Position[]>([
    {
      id: 'pos1',
      project: 'TaskForge',
      title: 'Frontend Developer',
      skills: ['React', 'TypeScript', 'Tailwind CSS'],
      location: 'Remote',
      openCount: 2,
    },
    {
      id: 'pos2',
      project: 'TaskForge',
      title: 'Backend Engineer',
      skills: ['Node.js', 'MongoDB', 'Redis'],
      location: 'Remote',
      openCount: 1,
    },
    {
      id: 'pos3',
      project: 'TaskForge',
      title: 'UI/UX Designer',
      skills: ['Figma', 'Design Systems', 'Prototyping'],
      location: 'Remote',
      openCount: 1,
    },
  ]);

  const [invites, setInvites] = useState<CustomInvite[]>([]);
  const [selectedJob, setSelectedJob] = useState<Position | null>(null);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [applyForm, setApplyForm] = useState({ name: '', email: '', portfolio: '', coverLetter: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load custom invites on mount
  useEffect(() => {
    const raw = localStorage.getItem('taskforge_custom_invites');
    if (raw) {
      try {
        setInvites(JSON.parse(raw));
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const handleApplyClick = (job: Position) => {
    setSelectedJob(job);
    setShowApplyModal(true);
  };

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyForm.name || !applyForm.email) {
      toast.error('Please enter your name and email address');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      toast.success(`Application for ${selectedJob?.title} submitted successfully!`);
      setIsSubmitting(false);
      setShowApplyModal(false);
      setApplyForm({ name: '', email: '', portfolio: '', coverLetter: '' });
    }, 1200);
  };

  const handleCancelInvite = (inviteId: string) => {
    const updated = invites.filter(inv => inv.id !== inviteId);
    setInvites(updated);
    localStorage.setItem('taskforge_custom_invites', JSON.stringify(updated));
    toast.success('Invitation cancelled successfully');
  };

  return (
    <div style={{ maxWidth: 840, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <h1 style={{ fontSize: 24, fontWeight: 600, color: 'var(--on-surface)' }}>Open Positions</h1>
        <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', margin: 0 }}>Join TaskForge and help shape the future of collaborative development.</p>
      </div>

      {/* Job Cards */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {positions.map((job) => (
          <div key={job.id} className="glass-card" style={{ padding: 20, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div>
                <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--primary)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                  {job.project}
                </span>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)', marginTop: 2, marginBottom: 4 }}>
                  {job.title}
                </h3>
                <div style={{ display: 'flex', gap: 12, fontSize: 12, color: 'var(--outline)', fontWeight: 500 }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>place</span>
                    {job.location}
                  </span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <span className="material-symbols-outlined" style={{ fontSize: 14 }}>group</span>
                    {job.openCount} position{job.openCount > 1 ? 's' : ''} available
                  </span>
                </div>
              </div>

              {/* Skills tags */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
                {job.skills.map((skill) => (
                  <span key={skill} style={{
                    fontSize: 11, fontWeight: 600, color: 'var(--on-secondary-container)',
                    background: 'var(--secondary-container)', padding: '2px 8px', borderRadius: 4
                  }}>
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <button className="btn btn-primary" onClick={() => handleApplyClick(job)}>
              Apply Now
            </button>
          </div>
        ))}
      </div>

      {/* Custom Invites List */}
      {invites.length > 0 && (
        <div style={{ marginTop: 12 }}>
          <h2 style={{ fontSize: 16, fontWeight: 700, color: 'var(--on-surface)', marginBottom: 12 }}>
            Sent Contributor Invitations
          </h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {invites.map((inv) => (
              <div key={inv.id} className="glass-card" style={{ padding: '14px 18px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid var(--primary)' }}>
                <div>
                  <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--on-surface)', margin: '0 0 2px 0' }}>
                    {inv.email}
                  </h4>
                  <p style={{ fontSize: 11, color: 'var(--outline)', margin: 0 }}>
                    Workspace: <strong>{inv.workspaceName}</strong> · Role: <span className="badge" style={{ padding: '1px 5px', fontSize: 10 }}>{inv.role}</span>
                  </p>
                </div>
                <button className="btn btn-ghost btn-sm" onClick={() => handleCancelInvite(inv.id)} style={{ color: 'var(--error)' }}>
                  Cancel Invite
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Apply Modal */}
      {showApplyModal && selectedJob && (
        <div className="modal-overlay" onClick={() => setShowApplyModal(false)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()} style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)' }}>
                  Apply for Position
                </h3>
                <p style={{ fontSize: 12, color: 'var(--outline)', margin: 0 }}>
                  {selectedJob.title} · {selectedJob.project}
                </p>
              </div>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowApplyModal(false)} style={{ padding: 4 }}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            <form onSubmit={handleApplySubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="input-group">
                <label className="label">Full Name</label>
                <div className="input-wrap active-glow">
                  <input
                    className="input"
                    type="text"
                    placeholder="Alex Rivers"
                    value={applyForm.name}
                    onChange={(e) => setApplyForm({ ...applyForm, name: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="label">Email Address</label>
                <div className="input-wrap active-glow">
                  <input
                    className="input"
                    type="email"
                    placeholder="alex@example.com"
                    value={applyForm.email}
                    onChange={(e) => setApplyForm({ ...applyForm, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="label">Portfolio / GitHub Link</label>
                <div className="input-wrap active-glow">
                  <input
                    className="input"
                    type="url"
                    placeholder="https://github.com/alex"
                    value={applyForm.portfolio}
                    onChange={(e) => setApplyForm({ ...applyForm, portfolio: e.target.value })}
                  />
                </div>
              </div>

              <div className="input-group">
                <label className="label">Brief Cover Letter</label>
                <div className="input-wrap active-glow" style={{ padding: '8px 10px' }}>
                  <textarea
                    placeholder="Tell us why you would be a great fit..."
                    value={applyForm.coverLetter}
                    onChange={(e) => setApplyForm({ ...applyForm, coverLetter: e.target.value })}
                    style={{
                      background: 'transparent', border: 'none', outline: 'none',
                      width: '100%', minHeight: 70, resize: 'none',
                      fontFamily: 'inherit', fontSize: 13, color: 'var(--on-surface)'
                    }}
                  />
                </div>
              </div>

              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
                style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}
              >
                {isSubmitting ? <span className="spinner" /> : 'Submit Application'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
