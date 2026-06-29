import { useState, useRef, useEffect } from 'react';

interface Message {
  id: string;
  sender: 'alex' | 'you';
  text: string;
  time: string;
}

export default function MessagesPage() {
  const [messages, setMessages] = useState<Message[]>([
    { id: 'm1', sender: 'alex', text: 'Hey! Thanks for applying to TaskForge.', time: '10:32 AM' },
    { id: 'm2', sender: 'you', text: 'Happy to help. Which module should I start with?', time: '10:35 AM' },
    { id: 'm3', sender: 'alex', text: 'The messaging system could use another backend developer.', time: '10:36 AM' },
  ]);

  const [inputText, setInputText] = useState('');
  const chatEndRef = useRef<HTMLDivElement>(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: `m_user_${Date.now()}`,
      sender: 'you',
      text: inputText.trim(),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText('');

    // Trigger mock auto-reply
    setTimeout(() => {
      const replyMessage: Message = {
        id: `m_alex_${Date.now()}`,
        sender: 'alex',
        text: "Sounds good! I'll invite you to the GitHub repository and share the onboarding documentation. Let's build something awesome together!",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, replyMessage]);
    }, 1500);
  };

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div style={{
      maxWidth: 960, margin: '0 auto', height: 'calc(100vh - 120px)',
      display: 'grid', gridTemplateColumns: '260px 1fr',
      border: '1px solid rgba(115, 118, 134, 0.15)',
      borderRadius: 'var(--radius-xl)', overflow: 'hidden',
      background: 'var(--surface-container-lowest)'
    }}>
      
      {/* Inbox list */}
      <div style={{
        borderRight: '1px solid rgba(115, 118, 134, 0.15)',
        background: 'var(--surface-container-low)',
        display: 'flex', flexDirection: 'column'
      }}>
        <div style={{ padding: '16px 20px', borderBottom: '1px solid rgba(115, 118, 134, 0.15)' }}>
          <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--on-surface)' }}>Direct Messages</h3>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', padding: 8 }}>
          {/* Channel / Contact item */}
          <div style={{
            display: 'flex', alignItems: 'center', gap: 12,
            padding: '10px 12px', borderRadius: 'var(--radius)',
            background: 'var(--surface-container-lowest)',
            border: '1px solid rgba(0, 74, 198, 0.12)',
            cursor: 'pointer'
          }}>
            <div className="avatar" style={{
              background: 'var(--primary-container)', color: 'var(--on-primary)',
              width: 38, height: 38, fontSize: 12, fontWeight: 700
            }}>
              AC
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h4 style={{ fontSize: 13, fontWeight: 600, color: 'var(--on-surface)', margin: 0 }}>Alex Chen</h4>
              <p style={{ fontSize: 11, color: 'var(--outline)', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {messages[messages.length - 1]?.text}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Chat pane */}
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Header */}
        <div style={{
          padding: '12px 20px',
          borderBottom: '1px solid rgba(115, 118, 134, 0.15)',
          display: 'flex', alignItems: 'center', gap: 12
        }}>
          <div className="avatar avatar-sm" style={{ background: 'var(--primary-container)', color: 'var(--on-primary)', fontWeight: 700 }}>
            AC
          </div>
          <div>
            <h4 style={{ fontSize: 14, fontWeight: 600, color: 'var(--on-surface)', margin: 0 }}>Alex Chen</h4>
            <span style={{ fontSize: 10, color: '#15803d', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
              <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#15803d' }}></span>
              Active Now
            </span>
          </div>
        </div>

        {/* Message bubble stream */}
        <div style={{
          flex: 1, overflowY: 'auto', padding: '20px 24px',
          display: 'flex', flexDirection: 'column', gap: 12,
          background: 'var(--background)'
        }}>
          {messages.map((m) => {
            const isMe = m.sender === 'you';
            return (
              <div
                key={m.id}
                style={{
                  display: 'flex',
                  justifyContent: isMe ? 'flex-end' : 'flex-start',
                }}
              >
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: isMe ? 'flex-end' : 'flex-start',
                  maxWidth: '70%',
                  gap: 4
                }}>
                  <div style={{
                    padding: '10px 14px',
                    borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                    background: isMe ? 'var(--primary)' : 'var(--surface-container-lowest)',
                    color: isMe ? 'var(--on-primary)' : 'var(--on-surface)',
                    boxShadow: 'var(--shadow-sm)',
                    fontSize: 13,
                    lineHeight: 1.5
                  }}>
                    {m.text}
                  </div>
                  <span style={{ fontSize: 9, color: 'var(--outline)', padding: '0 4px' }}>{m.time}</span>
                </div>
              </div>
            );
          })}
          <div ref={chatEndRef} />
        </div>

        {/* Input box */}
        <form onSubmit={handleSend} style={{
          padding: '12px 18px',
          borderTop: '1px solid rgba(115, 118, 134, 0.15)',
          background: 'var(--surface-container-lowest)',
          display: 'flex', gap: 10, alignItems: 'center'
        }}>
          <div className="input-wrap active-glow" style={{ flex: 1, padding: '6px 12px' }}>
            <input
              className="input"
              type="text"
              placeholder="Type your message to Alex..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              style={{ fontSize: 13, padding: '4px 0' }}
            />
          </div>
          <button type="submit" className="btn btn-primary" style={{ padding: '0 18px', height: 38 }}>
            <span className="material-symbols-outlined" style={{ fontSize: 18 }}>send</span>
            Send
          </button>
        </form>
      </div>

    </div>
  );
}
