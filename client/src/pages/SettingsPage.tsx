import { useState, useRef } from 'react';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';
import api from '../services/api';

export default function SettingsPage() {
  const { user, updateUser } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'profile' | 'password' | 'notifications'>('profile');
  const [isSaving, setIsSaving] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
  });
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  const getInitials = (name: string) =>
    name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2);

  const saveProfile = async () => {
    setIsSaving(true);
    try {
      const { data } = await api.patch('/users/me', profile);
      updateUser(data.data.user);
      toast.success('Profile updated successfully!');
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const file = files[0];
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size must be less than 2MB');
      return;
    }

    const reader = new FileReader();
    reader.onloadstart = () => setIsUploading(true);
    reader.onload = async () => {
      const base64Data = reader.result as string;
      try {
        const { data } = await api.patch('/users/me', { avatar: base64Data });
        updateUser(data.data.user);
        toast.success('Avatar updated successfully!');
      } catch (err: any) {
        toast.error(err?.response?.data?.message || 'Avatar upload failed');
      } finally {
        setIsUploading(false);
      }
    };
    reader.onerror = () => {
      toast.error('Failed to read image file');
      setIsUploading(false);
    };
    reader.readAsDataURL(file);
  };

  const changePassword = async () => {
    if (passwords.newPassword !== passwords.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }
    if (passwords.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setIsSaving(true);
    try {
      await api.patch('/users/me/password', {
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });
      toast.success('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to change password');
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: 'person' },
    { id: 'password', label: 'Password', icon: 'lock' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications' },
  ] as const;

  return (
    <div style={{ maxWidth: 800, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 24 }}>
      {/* Header */}
      <div>
        <p style={{ fontSize: 12, fontWeight: 500, color: 'var(--primary)', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 4 }}>
          Preferences
        </p>
        <h1 style={{ fontSize: 28, fontWeight: 600, color: 'var(--on-surface)' }}>Settings</h1>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '220px 1fr', gap: 24, alignItems: 'start' }}>
        {/* Navigation Tabs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`nav-item ${activeTab === tab.id ? 'active' : ''}`}
              style={{ padding: '10px 12px', textAlign: 'left' }}
            >
              <span className="nav-item-icon">
                <span className="material-symbols-outlined" style={{ fontSize: 20 }}>{tab.icon}</span>
              </span>
              <span style={{ fontWeight: 500 }}>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Form Container */}
        <div className="glass-card" style={{ padding: 24 }}>
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Profile Information</h3>
                <p>Update your account profile and public bio.</p>
              </div>

              {/* Avatar upload section */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div className="avatar avatar-lg" style={{ width: 56, height: 56, fontSize: 16 }}>
                  {isUploading ? (
                    <span className="spinner" style={{ borderWidth: 2 }} />
                  ) : user?.avatar ? (
                    <img src={user.avatar} alt={user.name} />
                  ) : (
                    getInitials(user?.name || 'U')
                  )}
                </div>
                <div>
                  {/* Hidden File Input */}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleAvatarChange}
                    accept="image/*"
                    style={{ display: 'none' }}
                  />
                  <button 
                    className="btn btn-secondary btn-sm"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isUploading}
                  >
                    {isUploading ? 'Uploading...' : 'Upload new photo'}
                  </button>
                  <p style={{ fontSize: 12, color: 'var(--on-surface-variant)', marginTop: 4 }}>
                    JPG or PNG · Max 2MB
                  </p>
                </div>
              </div>

              <div className="divider" />

              <div className="input-group">
                <label className="label">Full Name</label>
                <input
                  className="standalone"
                  value={profile.name}
                  onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label className="label">Terminal ID (Email Address)</label>
                <input
                  className="standalone"
                  value={user?.email || ''}
                  disabled
                  style={{ opacity: 0.6, cursor: 'not-allowed' }}
                />
                <p style={{ fontSize: 12, color: 'var(--outline)' }}>
                  Email addresses cannot be modified.
                </p>
              </div>

              <div className="input-group">
                <label className="label">Bio</label>
                <textarea
                  className="standalone"
                  placeholder="Tell your team a bit about yourself..."
                  value={profile.bio}
                  onChange={(e) => setProfile({ ...profile, bio: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn btn-primary" onClick={saveProfile} disabled={isSaving}>
                  {isSaving ? <span className="spinner" /> : 'Save Changes'}
                </button>
              </div>
            </div>
          )}

          {/* Password Tab */}
          {activeTab === 'password' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Change Password</h3>
                <p style={{ color: 'var(--on-surface-variant)' }}>Update your security key password to keep your account secure.</p>
              </div>

              <div className="input-group">
                <label className="label">Current Password</label>
                <input
                  type="password"
                  className="standalone"
                  value={passwords.currentPassword}
                  onChange={(e) => setPasswords({ ...passwords, currentPassword: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label className="label">New Password</label>
                <input
                  type="password"
                  className="standalone"
                  placeholder="Min. 8 characters"
                  value={passwords.newPassword}
                  onChange={(e) => setPasswords({ ...passwords, newPassword: e.target.value })}
                />
              </div>

              <div className="input-group">
                <label className="label">Confirm New Password</label>
                <input
                  type="password"
                  className="standalone"
                  value={passwords.confirmPassword}
                  onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
                />
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 8 }}>
                <button className="btn btn-primary" onClick={changePassword} disabled={isSaving}>
                  {isSaving ? <span className="spinner" /> : 'Update Password'}
                </button>
              </div>
            </div>
          )}

          {/* Notifications Tab */}
          {activeTab === 'notifications' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div>
                <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 4 }}>Notification Preferences</h3>
                <p>Configure which alerts you receive from the system.</p>
              </div>

              {[
                { label: 'Task assigned to you', desc: 'When someone assigns you a task', key: 'taskAssigned' },
                { label: 'Comments on your tasks', desc: 'When someone comments on a task you own', key: 'taskComments' },
                { label: 'Mentions', desc: 'When someone mentions you in a comment', key: 'mentions' },
                { label: 'Due date reminders', desc: '24 hours before a task is due', key: 'dueDateReminders' },
              ].map((pref) => (
                <div key={pref.key} style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '12px 0', borderBottom: '1px solid rgba(195,198,215,0.25)',
                }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--on-surface)' }}>{pref.label}</div>
                    <div style={{ fontSize: 12, color: 'var(--on-surface-variant)' }}>{pref.desc}</div>
                  </div>
                  {/* Styled Switch */}
                  <label style={{ position: 'relative', width: 42, height: 22, cursor: 'pointer' }}>
                    <input type="checkbox" defaultChecked style={{ opacity: 0, width: 0, height: 0 }} />
                    <span style={{
                      position: 'absolute', inset: 0,
                      background: 'var(--primary)',
                      borderRadius: 12, transition: 'var(--transition)',
                    }}>
                      <span style={{
                        position: 'absolute', left: 2, top: 2,
                        width: 18, height: 18, background: '#fff',
                        borderRadius: '50%', transition: 'var(--transition)',
                        transform: 'translateX(20px)',
                      }} />
                    </span>
                  </label>
                </div>
              ))}

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 12 }}>
                <button className="btn btn-primary">Save Preferences</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
