import React, { useState } from 'react';
import { User, Mail, Calendar, LogOut, Trash2, Edit3, Save, X } from 'lucide-react';
import { authService } from '../services/authService';

interface UserProfileProps {
  user: any;
  onSignOut: () => void;
  onAccountDeleted: () => void;
}

const UserProfile: React.FC<UserProfileProps> = ({ user, onSignOut, onAccountDeleted }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(user.name);
  const [isUpdating, setIsUpdating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleUpdateProfile = async () => {
    if (!editName.trim()) {
      setError('Name cannot be empty');
      return;
    }

    setIsUpdating(true);
    setError(null);

    const result = await authService.updateProfile({ name: editName.trim() });
    
    if (result.success) {
      setSuccess('Profile updated successfully!');
      setIsEditing(false);
      setTimeout(() => setSuccess(null), 3000);
      // Update the user object
      user.name = editName.trim();
    } else {
      setError(result.error || 'Failed to update profile');
    }
    
    setIsUpdating(false);
  };

  const handleDeleteAccount = async () => {
    const confirmed = window.confirm(
      'Are you sure you want to delete your account? This will permanently delete all your pet data and cannot be undone.'
    );
    
    if (!confirmed) return;

    const doubleConfirm = window.confirm(
      'This action is irreversible. Type "DELETE" to confirm account deletion.'
    );
    
    if (!doubleConfirm) return;

    const result = await authService.deleteAccount();
    
    if (result.success) {
      onAccountDeleted();
    } else {
      setError(result.error || 'Failed to delete account');
    }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setEditName(user.name);
    setError(null);
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-white" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-800">Profile Settings</h3>
            <p className="text-gray-600 text-sm">Manage your account information</p>
          </div>
        </div>
      </div>

      {success && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg text-green-700 text-sm">
          {success}
        </div>
      )}

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
          {error}
        </div>
      )}

      <div className="space-y-4">
        {/* Name Field */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Name</label>
          {isEditing ? (
            <div className="flex items-center space-x-2">
              <input
                type="text"
                value={editName}
                onChange={(e) => {
                  setEditName(e.target.value);
                  if (error) setError(null);
                }}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
                disabled={isUpdating}
              />
              <button
                onClick={handleUpdateProfile}
                disabled={isUpdating || !editName.trim()}
                className="p-2 bg-green-500 text-white rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors"
              >
                {isUpdating ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Save className="w-4 h-4" />
                )}
              </button>
              <button
                onClick={cancelEdit}
                disabled={isUpdating}
                className="p-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 disabled:opacity-50 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <span className="text-gray-800">{user.name}</span>
              <button
                onClick={() => setIsEditing(true)}
                className="p-1 text-gray-500 hover:text-gray-700 transition-colors"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>

        {/* Email Field */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
          <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
            <Mail className="w-4 h-4 text-gray-500" />
            <span className="text-gray-800">{user.email}</span>
          </div>
        </div>

        {/* Account Info */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Member Since</label>
          <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-gray-800">
              {new Date(user.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric'
              })}
            </span>
          </div>
        </div>

        {/* Last Login */}
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Last Login</label>
          <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-lg">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-gray-800">
              {new Date(user.lastLogin).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 pt-6 border-t border-gray-200 space-y-3">
        <button
          onClick={onSignOut}
          className="w-full flex items-center justify-center space-x-2 bg-gray-100 text-gray-700 py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>

        <button
          onClick={handleDeleteAccount}
          className="w-full flex items-center justify-center space-x-2 bg-red-50 text-red-600 py-3 px-4 rounded-lg hover:bg-red-100 transition-colors border border-red-200"
        >
          <Trash2 className="w-4 h-4" />
          <span>Delete Account</span>
        </button>
      </div>
    </div>
  );
};

export default UserProfile;