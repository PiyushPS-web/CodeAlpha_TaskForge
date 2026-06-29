import { useState, useEffect } from 'react';

interface Discussion {
  id: string;
  category: 'GENERAL' | 'FEATURE REQUEST' | 'HELP' | 'IDEAS' | 'BUGS';
  title: string;
  author: string;
  time: string;
  replies: number;
}

interface QA {
  id: string;
  question: string;
  author: string;
  upvotes: number;
  hasUpvoted: boolean;
  answer: string;
  isAccepted: boolean;
}

export default function DiscussionsPage() {
  const [activeTab, setActiveTab] = useState<'discussions' | 'qa'>('discussions');

  const defaultDiscussions: Discussion[] = [
    { id: 'd1', category: 'GENERAL', title: 'How do you stay motivated during long software projects?', author: 'Sarah Williams', time: '1h ago', replies: 14 },
    { id: 'd2', category: 'FEATURE REQUEST', title: 'Support GitLab repositories in addition to GitHub.', author: 'Alex Chen', time: '3h ago', replies: 8 },
    { id: 'd3', category: 'HELP', title: 'Anyone familiar with deploying Socket.io behind Nginx?', author: 'David Kim', time: '5h ago', replies: 21 },
    { id: 'd4', category: 'IDEAS', title: 'Should TaskForge include project templates?', author: 'Emily Johnson', time: '1d ago', replies: 5 },
    { id: 'd5', category: 'BUGS', title: 'Profile image upload fails for PNG files larger than 8MB.', author: 'Nova Thorne', time: '2d ago', replies: 12 },
  ];

  const defaultQas: QA[] = [
    {
      id: 'q1',
      question: 'How should I structure a MERN application for scalability?',
      author: 'David Kim',
      upvotes: 245,
      hasUpvoted: false,
      answer: 'Separate the application into: Controllers, Services, Repositories, Middleware, Validators. Avoid placing business logic inside controllers.',
      isAccepted: true,
    },
    {
      id: 'q2',
      question: 'JWT or Sessions?',
      author: 'Sarah Williams',
      upvotes: 82,
      hasUpvoted: false,
      answer: 'JWT works well for APIs. Use Refresh Tokens. Rotate Refresh Tokens regularly. Store them inside secure HttpOnly cookies.',
      isAccepted: false,
    },
    {
      id: 'q3',
      question: 'Redux Toolkit vs Context API?',
      author: 'Alex Chen',
      upvotes: 56,
      hasUpvoted: false,
      answer: 'Use Context API for small global state. Use Redux Toolkit for: Authentication, Notifications, Messaging, API caching, and Complex application state.',
      isAccepted: false,
    },
  ];

  const [discussions, setDiscussions] = useState<Discussion[]>(defaultDiscussions);
  const [qas, setQas] = useState<QA[]>(defaultQas);

  // Form states
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'GENERAL' | 'FEATURE REQUEST' | 'HELP' | 'IDEAS' | 'BUGS'>('GENERAL');
  const [newQAQuestion, setNewQAQuestion] = useState('');
  const [newQAAnswer, setNewQAAnswer] = useState('');

  // Load custom data on mount
  useEffect(() => {
    // 1. Discussions
    const customDiscsRaw = localStorage.getItem('taskforge_custom_discussions');
    let customDiscs: Discussion[] = [];
    if (customDiscsRaw) {
      try {
        customDiscs = JSON.parse(customDiscsRaw);
      } catch (e) {
        console.error(e);
      }
    }
    setDiscussions([...customDiscs, ...defaultDiscussions]);

    // 2. Q&As
    const customQasRaw = localStorage.getItem('taskforge_custom_qas');
    let customQas: QA[] = [];
    if (customQasRaw) {
      try {
        customQas = JSON.parse(customQasRaw);
      } catch (e) {
        console.error(e);
      }
    }
    setQas([...customQas, ...defaultQas]);
  }, []);

  const syncCustomDiscussions = (updated: Discussion[]) => {
    const customOnly = updated.filter(d => d.id.startsWith('d_custom_') || d.id.startsWith('d_'));
    localStorage.setItem('taskforge_custom_discussions', JSON.stringify(customOnly));
  };

  const syncCustomQas = (updated: QA[]) => {
    const customOnly = updated.filter(q => q.id.startsWith('q_custom_') || q.id.startsWith('q_'));
    localStorage.setItem('taskforge_custom_qas', JSON.stringify(customOnly));
  };

  const handleUpvote = (qaId: string) => {
    const updated = qas.map((q) => {
      if (q.id === qaId) {
        return {
          ...q,
          upvotes: q.hasUpvoted ? q.upvotes - 1 : q.upvotes + 1,
          hasUpvoted: !q.hasUpvoted,
        };
      }
      return q;
    });
    setQas(updated);
    syncCustomQas(updated);
  };

  const handleCreateDiscussion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const newDisc: Discussion = {
      id: `d_custom_${Date.now()}`,
      category: newCategory,
      title: newTitle.trim(),
      author: 'Alex Chen (You)',
      time: 'Just now',
      replies: 0,
    };

    const updated = [newDisc, ...discussions];
    setDiscussions(updated);
    syncCustomDiscussions(updated);

    setNewTitle('');
    setShowAddModal(false);
  };

  const handleCreateQA = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQAQuestion.trim() || !newQAAnswer.trim()) return;

    const newQ: QA = {
      id: `q_custom_${Date.now()}`,
      question: newQAQuestion.trim(),
      author: 'Alex Chen (You)',
      upvotes: 1,
      hasUpvoted: true,
      answer: newQAAnswer.trim(),
      isAccepted: false,
    };

    const updated = [newQ, ...qas];
    setQas(updated);
    syncCustomQas(updated);

    setNewQAQuestion('');
    setNewQAAnswer('');
    setShowAddModal(false);
  };

  const categoryColors: Record<string, string> = {
    GENERAL: 'var(--primary)',
    'FEATURE REQUEST': 'var(--purple-700)',
    HELP: 'var(--error)',
    IDEAS: 'var(--amber-700)',
    BUGS: 'var(--secondary)',
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div>
          <h1 style={{ fontSize: 24, fontWeight: 600, color: 'var(--on-surface)' }}>Discussions & Q&A</h1>
          <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', margin: 0 }}>Engage with the TaskForge developer network.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          <span className="material-symbols-outlined">add</span>
          New Topic
        </button>
      </div>

      {/* Tabs */}
      <div style={{
        display: 'flex', gap: 8, borderBottom: '1px solid rgba(115, 118, 134, 0.15)', paddingBottom: 0
      }}>
        <button
          onClick={() => setActiveTab('discussions')}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '10px 16px', fontSize: 14, fontWeight: 600,
            color: activeTab === 'discussions' ? 'var(--primary)' : 'var(--outline)',
            borderBottom: activeTab === 'discussions' ? '2px solid var(--primary)' : '2px solid transparent',
            transition: 'var(--transition)'
          }}
        >
          Discussions
        </button>
        <button
          onClick={() => setActiveTab('qa')}
          style={{
            background: 'none', border: 'none', cursor: 'pointer',
            padding: '10px 16px', fontSize: 14, fontWeight: 600,
            color: activeTab === 'qa' ? 'var(--primary)' : 'var(--outline)',
            borderBottom: activeTab === 'qa' ? '2px solid var(--primary)' : '2px solid transparent',
            transition: 'var(--transition)'
          }}
        >
          Questions & Answers
        </button>
      </div>

      {/* Content */}
      {activeTab === 'discussions' ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {discussions.map((d) => (
            <div key={d.id} className="glass-card" style={{ padding: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                  <span style={{
                    fontSize: 9, fontWeight: 700, padding: '2px 6px', borderRadius: 4,
                    background: `${categoryColors[d.category] || 'var(--primary)'}15`,
                    color: categoryColors[d.category] || 'var(--primary)'
                  }}>
                    {d.category}
                  </span>
                  <span style={{ fontSize: 11, color: 'var(--outline)' }}>Posted by {d.author} · {d.time}</span>
                </div>
                <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--on-surface)', margin: 0 }}>
                  {d.title}
                </h4>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--outline)' }}>
                <span className="material-symbols-outlined" style={{ fontSize: 16 }}>forum</span>
                <span style={{ fontSize: 12, fontWeight: 600 }}>{d.replies} replies</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {qas.map((q) => (
            <div key={q.id} className="glass-card" style={{ padding: 18, display: 'flex', gap: 16 }}>
              {/* Vote column */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <button
                  onClick={() => handleUpvote(q.id)}
                  style={{
                    background: 'none', border: 'none', cursor: 'pointer',
                    color: q.hasUpvoted ? 'var(--primary)' : 'var(--outline)',
                    display: 'flex', padding: 4, borderRadius: 4, transition: 'var(--transition)'
                  }}
                >
                  <span className="material-symbols-outlined" style={{ fontSize: 24, fontVariationSettings: q.hasUpvoted ? "'FILL' 1" : "'FILL' 0" }}>
                    arrow_drop_up
                  </span>
                </button>
                <span style={{ fontSize: 14, fontWeight: 700, color: 'var(--on-surface)' }}>{q.upvotes}</span>
              </div>

              {/* QA Details */}
              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 10 }}>
                <div>
                  <h4 style={{ fontSize: 15, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 2 }}>
                    QUESTION: {q.question}
                  </h4>
                  <span style={{ fontSize: 11, color: 'var(--outline)' }}>Asked by {q.author}</span>
                </div>

                <div style={{
                  background: 'var(--surface-container-low)',
                  borderLeft: q.isAccepted ? '4px solid #15803d' : '4px solid var(--outline-variant)',
                  padding: '10px 14px', borderRadius: '0 var(--radius) var(--radius) 0'
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                    {q.isAccepted ? (
                      <>
                        <span className="material-symbols-outlined" style={{ color: '#15803d', fontSize: 18 }}>check_circle</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: '#15803d', textTransform: 'uppercase' }}>Accepted Answer</span>
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined" style={{ color: 'var(--outline)', fontSize: 18 }}>chat_bubble</span>
                        <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--outline)', textTransform: 'uppercase' }}>Answer</span>
                      </>
                    )}
                  </div>
                  <p style={{ fontSize: 13, color: 'var(--on-surface-variant)', margin: 0, lineHeight: 1.5 }}>
                    {q.answer}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()} style={{ padding: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)' }}>
                Create New {activeTab === 'discussions' ? 'Discussion' : 'Q&A'}
              </h3>
              <button className="btn btn-ghost btn-icon" onClick={() => setShowAddModal(false)} style={{ padding: 4 }}>
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>

            {activeTab === 'discussions' ? (
              <form onSubmit={handleCreateDiscussion} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="input-group">
                  <label className="label">Category</label>
                  <div className="input-wrap active-glow">
                    <select
                      className="input"
                      value={newCategory}
                      onChange={(e: any) => setNewCategory(e.target.value)}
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
                      className="input"
                      type="text"
                      placeholder="e.g. How to structure code..."
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                  Post Discussion
                </button>
              </form>
            ) : (
              <form onSubmit={handleCreateQA} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div className="input-group">
                  <label className="label">Question Details</label>
                  <div className="input-wrap active-glow">
                    <input
                      className="input"
                      type="text"
                      placeholder="e.g. JWT vs Sessions?"
                      value={newQAQuestion}
                      onChange={(e) => setNewQAQuestion(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="input-group">
                  <label className="label">Your Answer / Details</label>
                  <div className="input-wrap active-glow" style={{ padding: '8px 10px' }}>
                    <textarea
                      placeholder="Provide answer details..."
                      value={newQAAnswer}
                      onChange={(e) => setNewQAAnswer(e.target.value)}
                      required
                      style={{
                        background: 'transparent', border: 'none', outline: 'none',
                        width: '100%', minHeight: 80, resize: 'none',
                        fontFamily: 'inherit', fontSize: 13, color: 'var(--on-surface)'
                      }}
                    />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 4 }}>
                  Post Question
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
