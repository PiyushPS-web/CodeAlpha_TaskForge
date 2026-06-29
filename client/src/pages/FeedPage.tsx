import { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

interface Comment {
  id: string;
  author: string;
  text: string;
  time: string;
}

interface Post {
  id: string;
  author: string;
  role: string;
  avatarInitials: string;
  content?: React.ReactNode;
  titleText?: string;
  contentText?: string;
  tags: string[];
  likes: number;
  hasLiked: boolean;
  comments: Comment[];
  timeLabel?: string;
}

const seedComments: Comment[] = [
  { id: 'c1', author: 'Sarah Williams', text: 'Looks fantastic! The UI feels incredibly polished.', time: '5m ago' },
  { id: 'c2', author: 'David Kim', text: 'I tried the live demo and performance is excellent.', time: '12m ago' },
  { id: 'c3', author: 'Emily Johnson', text: 'Would love to see GitLab integration.', time: '30m ago' },
  { id: 'c4', author: 'Alex Chen', text: 'Amazing work! Keep building.', time: '1h ago' },
  { id: 'c5', author: 'Marcus Aurelius', text: 'The roadmap feature is my favorite.', time: '2h ago' },
  { id: 'c6', author: 'Nova Thorne', text: 'The dashboard design is clean and intuitive.', time: '3h ago' },
  { id: 'c7', author: 'Terminal Alpha', text: 'Excellent documentation.', time: '5h ago' },
];

export default function FeedPage() {
  const [posts, setPosts] = useState<Post[]>([]);

  // Feed Composer Form State
  const [newPostTitle, setNewPostTitle] = useState('');
  const [newPostContent, setNewPostContent] = useState('');
  const [newPostTags, setNewPostTags] = useState('');

  // Comment inputs
  const [commentInputs, setCommentInputs] = useState<Record<string, string>>({});
  const [activeCommentBox, setActiveCommentBox] = useState<string | null>(null);

  const defaultPosts: Post[] = [
    {
      id: 'p1',
      author: 'Alex Chen',
      role: 'Full Stack Developer',
      avatarInitials: 'AC',
      content: (
        <div>
          <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 8, color: 'var(--on-surface)' }}>
            🚀 Progress Update — TaskForge v1.2
          </p>
          <p style={{ marginBottom: 8 }}>
            Today I finished implementing the real-time notification service using Socket.io.
          </p>
          <p style={{ fontWeight: 500, marginBottom: 4, fontSize: 13 }}>Completed:</p>
          <ul style={{ paddingLeft: 20, marginBottom: 8, fontSize: 13 }}>
            <li>Instant follow notifications</li>
            <li>Discussion mentions</li>
            <li>Message delivery status</li>
            <li>Read receipts</li>
          </ul>
          <p style={{ fontSize: 13 }}>
            <strong>Next milestone:</strong> Optimize Redis caching and reduce notification latency below 100ms.
          </p>
        </div>
      ),
      tags: ['#NodeJS', '#React', '#MongoDB', '#SocketIO', '#BuildInPublic'],
      likes: 324,
      hasLiked: false,
      comments: [seedComments[0], seedComments[2], seedComments[3]],
    },
    {
      id: 'p2',
      author: 'Sarah Williams',
      role: 'Frontend Engineer',
      avatarInitials: 'SW',
      content: (
        <div>
          <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 8, color: 'var(--on-surface)' }}>
            Finally launched my AI Resume Builder!
          </p>
          <p style={{ marginBottom: 8 }}>Tech Stack:</p>
          <ul style={{ paddingLeft: 20, marginBottom: 12, fontSize: 13 }}>
            <li>React</li>
            <li>Express</li>
            <li>OpenAI API</li>
            <li>PostgreSQL</li>
          </ul>
          <p style={{ marginBottom: 12, fontSize: 13 }}>
            Would love everyone's feedback on the UX and onboarding experience.
          </p>
          <a
            href="https://resumeflow.dev"
            target="_blank"
            rel="noopener noreferrer"
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'var(--primary-fixed)', color: 'var(--on-primary-fixed)',
              padding: '6px 12px', borderRadius: 'var(--radius)',
              textDecoration: 'none', fontWeight: 600, fontSize: 13,
            }}
          >
            <span className="material-symbols-outlined" style={{ fontSize: 16 }}>link</span>
            https://resumeflow.dev
          </a>
        </div>
      ),
      tags: ['#AI', '#OpenSource', '#React', '#NextJS'],
      likes: 512,
      hasLiked: false,
      comments: [seedComments[1], seedComments[5]],
    },
    {
      id: 'p3',
      author: 'David Kim',
      role: 'Backend Dev',
      avatarInitials: 'DK',
      content: (
        <div>
          <p style={{ margin: 0 }}>
            Spent three days debugging a race condition.
          </p>
          <p style={{ margin: '8px 0' }}>The culprit?</p>
          <p style={{ fontStyle: 'italic', fontWeight: 600, color: 'var(--primary)' }}>One missing "await".</p>
          <p style={{ margin: 0 }}>Programming keeps us humble.</p>
        </div>
      ),
      tags: ['#SystemDesign', '#DevOps', '#JavaScript'],
      likes: 1400,
      hasLiked: false,
      comments: [seedComments[4]],
    },
    {
      id: 'p4',
      author: 'Emily Johnson',
      role: 'Product Designer',
      avatarInitials: 'EJ',
      content: (
        <div>
          <p style={{ fontWeight: 600, color: 'var(--primary)', marginBottom: 8 }}>
            Looking for contributors!
          </p>
          <p style={{ fontWeight: 600, margin: 0 }}>Project:</p>
          <p style={{ marginBottom: 10 }}>Open Source Habit Tracker</p>
          <p style={{ fontWeight: 600, margin: 0 }}>Hiring:</p>
          <ul style={{ paddingLeft: 20, marginBottom: 8, fontSize: 13 }}>
            <li>React Developer</li>
            <li>UI Designer</li>
            <li>Backend Engineer</li>
          </ul>
          <p style={{ fontSize: 12, color: 'var(--outline)', margin: 0 }}>
            📍 Remote · Open Source
          </p>
        </div>
      ),
      tags: ['#OpenSource', '#TailwindCSS', '#TypeScript'],
      likes: 128,
      hasLiked: false,
      comments: [seedComments[6]],
    },
  ];

  // Load merged posts
  useEffect(() => {
    const raw = localStorage.getItem('taskforge_custom_posts');
    let customList: Post[] = [];
    if (raw) {
      try {
        customList = JSON.parse(raw);
      } catch (e) {
        console.error('Error loading custom posts from localStorage', e);
      }
    }
    setPosts([...customList, ...defaultPosts]);
  }, []);

  const syncCustomPosts = (updatedPosts: Post[]) => {
    const customOnly = updatedPosts.filter((p) => p.id.startsWith('p_custom_'));
    localStorage.setItem('taskforge_custom_posts', JSON.stringify(customOnly));
  };

  const handleLike = (postId: string) => {
    const updated = posts.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          likes: p.hasLiked ? p.likes - 1 : p.likes + 1,
          hasLiked: !p.hasLiked,
        };
      }
      return p;
    });
    setPosts(updated);
    syncCustomPosts(updated);
  };

  const handleAddComment = (postId: string) => {
    const text = commentInputs[postId]?.trim();
    if (!text) return;

    const newComment: Comment = {
      id: `c_user_${Date.now()}`,
      author: 'Alex Chen (You)',
      text,
      time: 'Just now',
    };

    const updated = posts.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [...p.comments, newComment],
        };
      }
      return p;
    });

    setPosts(updated);
    syncCustomPosts(updated);
    setCommentInputs({ ...commentInputs, [postId]: '' });
    toast.success('Comment posted successfully');
  };

  const handleCreateFeedPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim() || !newPostContent.trim()) return;

    const tagList = newPostTags
      .split(' ')
      .filter((t) => t.startsWith('#'))
      .map((t) => t.trim());

    const newPost: Post = {
      id: `p_custom_${Date.now()}`,
      author: 'Alex Chen (You)',
      role: 'Full Stack Developer',
      avatarInitials: 'AC',
      titleText: newPostTitle.trim(),
      contentText: newPostContent.trim(),
      tags: tagList.length > 0 ? tagList : ['#BuildInPublic', '#TaskForge'],
      likes: 0,
      hasLiked: false,
      comments: [],
      timeLabel: 'Just now',
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    syncCustomPosts(updated);

    setNewPostTitle('');
    setNewPostContent('');
    setNewPostTags('');
    toast.success('Post published to feed timeline!');
  };

  const suggestedTags = [
    '#React', '#NodeJS', '#TypeScript', '#MongoDB', '#NextJS',
    '#AI', '#OpenSource', '#WebDevelopment', '#JavaScript', '#Python',
    '#BuildInPublic', '#TailwindCSS', '#Docker', '#SystemDesign',
    '#DevOps', '#MachineLearning', '#Cloud', '#Startups', '#UIUX', '#MERN'
  ];

  const trendingSearches = [
    'React Dashboard', 'AI Projects', 'Open Source', 'Hackathon',
    'Portfolio', 'MERN Stack', 'Next.js', 'Developer Jobs',
    'Build in Public', 'TypeScript'
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20, maxWidth: 1200, margin: '0 auto' }}>
      
      {/* Left: Feed Posts & Composer */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        
        {/* Composer Card */}
        <div className="glass-card" style={{ padding: 18 }}>
          <h4 style={{ fontSize: 12, fontWeight: 700, color: 'var(--on-surface-variant)', marginBottom: 10, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
            Share a development update
          </h4>
          <form onSubmit={handleCreateFeedPost} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="input-wrap active-glow">
              <input
                className="input"
                type="text"
                placeholder="Title (e.g. Launched real-time notifications!)"
                value={newPostTitle}
                onChange={(e) => setNewPostTitle(e.target.value)}
                required
                style={{ fontSize: 13 }}
              />
            </div>
            <div className="input-wrap active-glow" style={{ padding: '6px 10px' }}>
              <textarea
                placeholder="What did you build today? Write markdown or plain text..."
                value={newPostContent}
                onChange={(e) => setNewPostContent(e.target.value)}
                required
                style={{
                  background: 'transparent', border: 'none', outline: 'none',
                  width: '100%', minHeight: 70, resize: 'none',
                  fontFamily: 'inherit', fontSize: 13, color: 'var(--on-surface)'
                }}
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 10 }}>
              <div className="input-wrap active-glow" style={{ width: 220, padding: '4px 8px' }}>
                <input
                  className="input"
                  type="text"
                  placeholder="Tags (e.g. #React #SocketIO)"
                  value={newPostTags}
                  onChange={(e) => setNewPostTags(e.target.value)}
                  style={{ fontSize: 11 }}
                />
              </div>
              <button type="submit" className="btn btn-primary btn-sm" style={{ padding: '0 16px', height: 32 }}>
                Publish Post
              </button>
            </div>
          </form>
        </div>

        {posts.map((post) => (
          <div key={post.id} className="glass-card" style={{ padding: 20 }}>
            {/* Post Header */}
            <div style={{ display: 'flex', gap: 12, alignItems: 'center', marginBottom: 14 }}>
              <div className="avatar" style={{
                background: 'var(--primary-fixed)', color: 'var(--on-primary-fixed)',
                width: 42, height: 42, fontSize: 14, fontWeight: 700
              }}>
                {post.avatarInitials}
              </div>
              <div>
                <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--on-surface)', marginBottom: 2 }}>
                  {post.author}
                </h4>
                <p style={{ fontSize: 11, color: 'var(--outline)', margin: 0 }}>
                  {post.role} {post.timeLabel ? `· ${post.timeLabel}` : ''}
                </p>
              </div>
            </div>

            {/* Post Content */}
            <div style={{ fontSize: 14, color: 'var(--on-surface-variant)', lineHeight: 1.6, marginBottom: 14 }}>
              {post.content ? post.content : (
                <div>
                  <p style={{ fontWeight: 600, fontSize: 15, marginBottom: 8, color: 'var(--on-surface)' }}>
                    {post.titleText}
                  </p>
                  <p style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                    {post.contentText}
                  </p>
                </div>
              )}
            </div>

            {/* Post Tags */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 16 }}>
              {post.tags.map((tag) => (
                <span key={tag} style={{
                  fontSize: 12, fontWeight: 600, color: 'var(--primary)',
                  background: 'rgba(0, 74, 198, 0.05)', padding: '2px 8px', borderRadius: 4
                }}>
                  {tag}
                </span>
              ))}
            </div>

            {/* Post Actions Bar */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 16,
              borderTop: '1px solid rgba(115, 118, 134, 0.1)',
              borderBottom: '1px solid rgba(115, 118, 134, 0.1)',
              padding: '8px 0', marginBottom: 12
            }}>
              <button
                onClick={() => handleLike(post.id)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: post.hasLiked ? 'var(--primary)' : 'var(--on-surface-variant)',
                  fontSize: 13, fontWeight: 600, transition: 'var(--transition)'
                }}
              >
                <span className="material-symbols-outlined" style={{
                  fontSize: 18, fontVariationSettings: post.hasLiked ? "'FILL' 1" : "'FILL' 0"
                }}>
                  thumb_up
                </span>
                {post.likes} Reactions
              </button>

              <button
                onClick={() => setActiveCommentBox(activeCommentBox === post.id ? null : post.id)}
                style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: activeCommentBox === post.id ? 'var(--primary)' : 'var(--on-surface-variant)',
                  fontSize: 13, fontWeight: 600
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 18 }}>
                  chat_bubble
                </span>
                {post.comments.length} Comments
              </button>
            </div>

            {/* Comments Section */}
            {activeCommentBox === post.id && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 12 }}>
                {/* Comments List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {post.comments.map((comment) => (
                    <div key={comment.id} style={{
                      background: 'var(--surface-container-low)',
                      padding: '10px 12px', borderRadius: 'var(--radius)',
                      display: 'flex', flexDirection: 'column', gap: 2
                    }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <strong style={{ fontSize: 12, color: 'var(--on-surface)' }}>{comment.author}</strong>
                        <span style={{ fontSize: 10, color: 'var(--outline)' }}>{comment.time}</span>
                      </div>
                      <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', margin: 0, lineHeight: 1.4 }}>
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Comment Input Form */}
                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  <div className="input-wrap active-glow" style={{ flex: 1, padding: '4px 10px' }}>
                    <input
                      className="input"
                      type="text"
                      placeholder="Write a comment..."
                      value={commentInputs[post.id] || ''}
                      onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') handleAddComment(post.id);
                      }}
                      style={{ fontSize: 12 }}
                    />
                  </div>
                  <button
                    onClick={() => handleAddComment(post.id)}
                    className="btn btn-primary btn-sm"
                    style={{ height: 32, padding: '0 12px' }}
                  >
                    Reply
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Right Sidebar: Tags & Searches */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
        
        {/* Trending Tags */}
        <div className="glass-card" style={{ padding: 18 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--on-surface)', marginBottom: 12 }}>Suggested Tags</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {suggestedTags.map((tag) => (
              <span
                key={tag}
                onClick={() => {
                  setNewPostTags(prev => prev ? `${prev} ${tag}` : tag);
                  toast.success(`Added ${tag} to draft tags`);
                }}
                style={{
                  fontSize: 11, fontWeight: 600, color: 'var(--outline)',
                  background: 'var(--surface-container-low)', padding: '4px 8px',
                  borderRadius: 'var(--radius)', border: '1px solid rgba(115, 118, 134, 0.1)',
                  cursor: 'pointer', transition: 'var(--transition)'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--primary)';
                  e.currentTarget.style.borderColor = 'var(--primary)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = 'var(--outline)';
                  e.currentTarget.style.borderColor = 'rgba(115, 118, 134, 0.1)';
                }}
              >
                {tag}
              </span>
            ))}
          </div>
        </div>

        {/* Trending Searches */}
        <div className="glass-card" style={{ padding: 18 }}>
          <h3 style={{ fontSize: 15, fontWeight: 700, color: 'var(--on-surface)', marginBottom: 12 }}>Trending Searches</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {trendingSearches.map((search, idx) => (
              <div
                key={idx}
                onClick={() => {
                  setNewPostTitle(search);
                  toast.success(`Set title draft to "${search}"`);
                }}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  fontSize: 13, color: 'var(--on-surface-variant)', fontWeight: 500,
                  cursor: 'pointer'
                }}
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--primary)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--on-surface-variant)'}
              >
                <span className="material-symbols-outlined" style={{ fontSize: 16, color: 'var(--outline)' }}>
                  trending_up
                </span>
                {search}
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}
