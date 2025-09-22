import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateUserProfile, getUserStats, uploadProfilePhoto, changePassword, downloadUserData, deleteAccount, type User } from '../utils/api';
import { User as UserIcon, Edit3, Save, X, Mail, Phone, Calendar, MessageSquare, BarChart3, Shield, Camera } from 'lucide-react';
import Toast from '../components/Toast';

const ProfilePage: React.FC = () => {
  const { user, setUser } = useAuth();
  const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000';
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [stats, setStats] = useState<{
    conversation_count: number;
    message_count: number;
    feedback_count: number;
  } | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    full_name: (user as any)?.full_name || '',
    bio: (user as any)?.bio || '',
    phone_number: (user as any)?.phone_number || ''
  });

  // Quick Actions state
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [deletePassword, setDeletePassword] = useState('');
  const [actionLoading, setActionLoading] = useState(false);

  // File input ref for photo upload
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (user) {
      fetchUserStats();
    }
  }, [user]);

  const fetchUserStats = async () => {
    try {
      const userStats = await getUserStats();
      setStats(userStats);
    } catch (error) {
      console.error('Failed to fetch user stats:', error);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const updatedUser = await updateUserProfile(formData);
      setUser(updatedUser);
      setIsEditing(false);
      setToastMessage('Profile updated successfully!');
    } catch (error) {
      console.error('Failed to update profile:', error);
      setToastMessage('Failed to update profile. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleCancelEdit = () => {
    setFormData({
      full_name: (user as any)?.full_name || '',
      bio: (user as any)?.bio || '',
      phone_number: (user as any)?.phone_number || ''
    });
    setIsEditing(false);
  };

  const handlePhotoClick = () => {
    fileInputRef.current?.click();
  };

  const handlePhotoChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setToastMessage('Please select a valid image file (JPEG, PNG, GIF, or WebP).');
      return;
    }

    // Validate file size (5MB max)
    if (file.size > 5 * 1024 * 1024) {
      setToastMessage('File size must be less than 5MB.');
      return;
    }

    setPhotoUploading(true);
    try {
      const updatedUser = await uploadProfilePhoto(file);
      setUser(updatedUser);
      setToastMessage('Profile photo updated successfully!');
    } catch (error) {
      console.error('Failed to upload profile photo:', error);
      setToastMessage('Failed to upload profile photo. Please try again.');
    } finally {
      setPhotoUploading(false);
      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // Quick Actions handlers
  const handleChangePassword = async () => {
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      setToastMessage('New passwords do not match.');
      return;
    }

    if (passwordForm.newPassword.length < 8) {
      setToastMessage('New password must be at least 8 characters long.');
      return;
    }

    setActionLoading(true);
    try {
      await changePassword(passwordForm.currentPassword, passwordForm.newPassword);
      setToastMessage('Password changed successfully!');
      setShowChangePasswordModal(false);
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error('Failed to change password:', error);
      setToastMessage(error instanceof Error ? error.message : 'Failed to change password. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDownloadData = async () => {
    setActionLoading(true);
    try {
      await downloadUserData();
      setToastMessage('Data download started successfully!');
    } catch (error) {
      console.error('Failed to download data:', error);
      setToastMessage(error instanceof Error ? error.message : 'Failed to download data. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword) {
      setToastMessage('Please enter your password to confirm account deletion.');
      return;
    }

    setActionLoading(true);
    try {
      await deleteAccount(deletePassword);
      setToastMessage('Account deleted successfully. You will be logged out.');
      // Redirect to login page after a short delay
      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (error) {
      console.error('Failed to delete account:', error);
      setToastMessage(error instanceof Error ? error.message : 'Failed to delete account. Please try again.');
    } finally {
      setActionLoading(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-900 via-black to-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 bg-gray-700/50 rounded-full flex items-center justify-center mx-auto mb-4">
            <UserIcon className="w-8 h-8 text-gray-400" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Please log in</h2>
          <p className="text-gray-400">You need to be logged in to view your profile.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-black to-gray-900">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {toastMessage && <Toast message={toastMessage} onClose={() => setToastMessage(null)} />}

        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">My Profile</h1>
          <p className="text-gray-400">Manage your account settings and view your activity</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Profile Card */}
          <div className="lg:col-span-2 space-y-6">
            <div className="card-elegant p-8">
              <div className="flex items-start justify-between mb-6">
                <div className="flex items-center space-x-4">
                  <div className="relative">
                    <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                      {(user as any).avatar_url ? (
                        <img
                          src={`${API_BASE_URL}${(user as any).avatar_url}`}
                          alt="Profile"
                          className="w-full h-full rounded-full object-cover"
                          onError={(e) => {
                            // Fallback to default icon if image fails to load
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            const parent = target.parentElement;
                            if (parent) {
                              const fallbackIcon = document.createElement('div');
                              fallbackIcon.innerHTML = '<svg class="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>';
                              parent.appendChild(fallbackIcon.firstChild as Node);
                            }
                          }}
                        />
                      ) : (
                        <UserIcon className="w-10 h-10 text-white" />
                      )}
                    </div>
                    <button
                      onClick={handlePhotoClick}
                      disabled={photoUploading}
                      className="absolute bottom-0 right-0 w-6 h-6 bg-gray-700 rounded-full flex items-center justify-center border-2 border-gray-900 hover:bg-gray-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                      title="Change profile photo"
                    >
                      {photoUploading ? (
                        <div className="w-3 h-3 border border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Camera className="w-3 h-3 text-white" />
                      )}
                    </button>
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-white">{(user as any).full_name || 'User'}</h2>
                    <p className="text-gray-400 flex items-center">
                      <Mail className="w-4 h-4 mr-2" />
                      {user.email}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="p-3 rounded-xl bg-gray-700/50 hover:bg-gray-600/50 transition-all duration-200 hover:scale-105"
                  title={isEditing ? "Cancel Edit" : "Edit Profile"}
                >
                  <Edit3 className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Profile Form */}
              <div className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Full Name</label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => handleInputChange('full_name', e.target.value)}
                        className="input-field"
                        placeholder="Enter your full name"
                      />
                    ) : (
                      <p className="text-white py-3 px-4 bg-gray-800/30 rounded-lg border border-gray-700/50 font-sans">
                        {(user as any).full_name || 'Not provided'}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">Phone Number</label>
                    {isEditing ? (
                      <input
                        type="tel"
                        value={formData.phone_number}
                        onChange={(e) => handleInputChange('phone_number', e.target.value)}
                        className="input-field"
                        placeholder="Enter your phone number"
                      />
                    ) : (
                      <p className="text-white py-3 px-4 bg-gray-800/30 rounded-lg border border-gray-700/50 font-sans">
                        {(user as any).phone_number || 'Not provided'}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Bio</label>
                  {isEditing ? (
                    <textarea
                      value={formData.bio}
                      onChange={(e) => handleInputChange('bio', e.target.value)}
                      rows={4}
                      className="input-field resize-none"
                      placeholder="Tell us about yourself..."
                    />
                  ) : (
                    <p className="text-white py-3 px-4 bg-gray-800/30 rounded-lg border border-gray-700/50 min-h-[100px] font-sans">
                      {(user as any).bio || 'No bio provided'}
                    </p>
                  )}
                </div>

                {/* Action Buttons */}
                {isEditing && (
                  <div className="flex justify-end space-x-3 pt-4">
                    <button
                      onClick={handleCancelEdit}
                      className="btn-secondary"
                    >
                      <X className="w-4 h-4" />
                      <span className="font-sans">Cancel</span>
                    </button>
                    <button
                      onClick={handleSaveProfile}
                      disabled={loading}
                      className="btn-primary"
                    >
                      {loading ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <Save className="w-4 h-4" />
                      )}
                      <span className="font-sans">{loading ? 'Saving...' : 'Save Changes'}</span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Account Information */}
            <div className="card-elegant p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <Shield className="w-5 h-5 mr-3 text-blue-400" />
                Account Information
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3 p-3 bg-gray-800/30 rounded-lg">
                  <Calendar className="w-5 h-5 text-green-400" />
                  <div>
                    <p className="text-sm text-gray-400">Member since</p>
                    <p className="text-white font-medium">{new Date((user as any).created_at || user.created_at).toLocaleDateString('en-IN', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 p-3 bg-gray-800/30 rounded-lg">
                  <Mail className="w-5 h-5 text-blue-400" />
                  <div>
                    <p className="text-sm text-gray-400">Email status</p>
                    <p className="text-white font-medium">{(user as any).email_verified !== undefined ? ((user as any).email_verified ? 'Verified' : 'Unverified') : 'Verified'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Statistics Sidebar */}
          <div className="space-y-6">
            <div className="card-elegant p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center">
                <BarChart3 className="w-5 h-5 mr-3 text-purple-400" />
                Activity Statistics
              </h3>
              {stats ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <MessageSquare className="w-5 h-5 text-blue-400" />
                      <span className="text-gray-300">Conversations</span>
                    </div>
                    <span className="text-white font-bold text-lg">{stats.conversation_count}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <MessageSquare className="w-5 h-5 text-green-400" />
                      <span className="text-gray-300">Messages</span>
                    </div>
                    <span className="text-white font-bold text-lg">{stats.message_count}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-gray-800/30 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <BarChart3 className="w-5 h-5 text-yellow-400" />
                      <span className="text-gray-300">Feedback</span>
                    </div>
                    <span className="text-white font-bold text-lg">{stats.feedback_count}</span>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white/70 mx-auto mb-4"></div>
                  <p className="text-gray-400">Loading statistics...</p>
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div className="card-elegant p-6">
              <h3 className="text-xl font-bold text-white mb-4">Quick Actions</h3>
              <div className="space-y-3">
                <button
                  onClick={() => setShowChangePasswordModal(true)}
                  className="w-full p-3 bg-gray-700/50 hover:bg-gray-600/50 text-white rounded-xl transition-all duration-200 text-left font-medium"
                >
                  Change Password
                </button>
                <button
                  onClick={handleDownloadData}
                  disabled={actionLoading}
                  className="w-full p-3 bg-gray-700/50 hover:bg-gray-600/50 text-white rounded-xl transition-all duration-200 text-left font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {actionLoading ? 'Downloading...' : 'Download Data'}
                </button>
                <button
                  onClick={() => setShowDeleteAccountModal(true)}
                  className="w-full p-3 bg-red-600/20 hover:bg-red-600/30 text-red-400 rounded-xl transition-all duration-200 text-left font-medium border border-red-500/30"
                >
                  Delete Account
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Hidden file input for photo upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/gif,image/webp"
        onChange={handlePhotoChange}
        className="hidden"
        aria-label="Upload profile photo"
      />

      {/* Change Password Modal */}
      {showChangePasswordModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-white mb-4">Change Password</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Current Password</label>
                <input
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, currentPassword: e.target.value }))}
                  className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter current password"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">New Password</label>
                <input
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, newPassword: e.target.value }))}
                  className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter new password"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Confirm New Password</label>
                <input
                  type="password"
                  value={passwordForm.confirmPassword}
                  onChange={(e) => setPasswordForm(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Confirm new password"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowChangePasswordModal(false);
                  setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
                }}
                className="btn-secondary"
              >
                <span className="font-sans">Cancel</span>
              </button>
              <button
                onClick={handleChangePassword}
                disabled={actionLoading}
                className="btn-primary"
              >
                <span className="font-sans">{actionLoading ? 'Changing...' : 'Change Password'}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Account Modal */}
      {showDeleteAccountModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-gray-800 rounded-xl p-6 w-full max-w-md mx-4">
            <h3 className="text-xl font-bold text-red-400 mb-4">Delete Account</h3>
            <p className="text-gray-300 mb-4">
              This action cannot be undone. All your data, conversations, and feedback will be permanently deleted.
            </p>
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Enter your password to confirm</label>
              <input
                type="password"
                value={deletePassword}
                onChange={(e) => setDeletePassword(e.target.value)}
                className="w-full px-4 py-3 bg-gray-700/50 border border-gray-600 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-red-500"
                placeholder="Enter your password"
              />
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowDeleteAccountModal(false);
                  setDeletePassword('');
                }}
                className="btn-secondary"
              >
                <span className="font-sans">Cancel</span>
              </button>
              <button
                onClick={handleDeleteAccount}
                disabled={actionLoading || !deletePassword}
                className="btn-primary hover:bg-red-600 hover:border-red-600"
              >
                <span className="font-sans">{actionLoading ? 'Deleting...' : 'Delete Account'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;