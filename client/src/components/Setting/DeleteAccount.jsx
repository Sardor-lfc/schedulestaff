import React from 'react';
import { Trash2, AlertTriangle, X, Download, Shield, AlertCircle, UserCheck } from 'lucide-react';
import { useUserContext } from '../../UserContext';
import { useNavigate } from 'react-router-dom';
import { apiDelete } from '../../utils/api';
import { showNotification } from './settingsHelpers';
import { API_ENDPOINTS, MESSAGES } from './settingsConstants';

// Features displayed in security section
const SECURITY_FEATURES = [
  {
    title: 'Data Backup',
    description: 'Download all your important information before proceeding',
    icon: Download,
  },
  {
    title: 'Identity Verification',
    description: 'Multi-step authentication required for security',
    icon: UserCheck,
  },
  {
    title: 'Privacy Protection',
    description: 'Complete data removal within 30 days',
    icon: Shield,
  },
];

// Warning messages for account deletion
const DELETION_WARNINGS = [
  'All personal data will be permanently deleted',
  'Active subscriptions will be cancelled immediately',
  "You'll lose access to all saved content and settings",
  'This action cannot be undone or reversed',
];

function DeleteAccount() {
  const context = useUserContext();
  const navigate = useNavigate();
  const [open, setOpen] = React.useState(false);
  const [deleting, setDeleting] = React.useState(false);
  const [error, setError] = React.useState('');
  const [password, setPassword] = React.useState('');

  // OAuth and guest accounts have no password to confirm, and the client can't
  // tell which kind this is from the user context. So we try the delete, and if
  // the server comes back asking for a password we show the field and retry.
  const [needsPassword, setNeedsPassword] = React.useState(false);

  const handleOpen = () => {
    setOpen(true);
    setError('');
    setPassword('');
    setNeedsPassword(false);
  };

  const handleClose = () => {
    setOpen(false);
    setError('');
    setPassword('');
    setNeedsPassword(false);
  };

  const handleDelete = async () => {
    if (needsPassword && !password) {
      setError('Enter your password to confirm');
      return;
    }

    setDeleting(true);
    setError('');

    try {
      // the server re-checks the password before deleting, so a stolen session
      // cookie on its own isn't enough to destroy someone's account
      await apiDelete(API_ENDPOINTS.deleteAccount, password ? { password } : undefined);

      // Clear user context
      context.setUserInfo(null);

      // Show success notification and redirect
      showNotification(MESSAGES.accountDeleted, 'success');

      setTimeout(() => {
        window.location.href = '/login';
      }, 2000);
    } catch (error) {
      console.error('Error deleting account:', error);
      const message = error instanceof Error ? error.message : MESSAGES.accountDeleteFailed;

      // the server asks for the password when the account has one
      if (/password/i.test(message)) setNeedsPassword(true);

      setError(message);
      setDeleting(false);
    }
  };


  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
          Account Security & Deletion
        </h2>
        <p className="text-gray-600 dark:text-gray-400">
          Manage sensitive account operations and security settings
        </p>
      </div>

      {/* Security Features Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SECURITY_FEATURES.map((feature, index) => {
          const IconComponent = feature.icon;
          return (
            <div
              key={index}
              className="bg-white dark:bg-gray-800 rounded-xl p-6 border border-gray-200 dark:border-gray-700 hover:shadow-md transition-shadow duration-200"
            >
              <div className="flex items-start space-x-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <IconComponent className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Warning Section */}
      <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-6 border border-red-200 dark:border-red-800">
        <div className="flex items-start space-x-4 mb-6">
          <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-xl">
            <AlertCircle className="w-6 h-6 text-red-600 dark:text-red-400" />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-red-800 dark:text-red-300 mb-2">Danger Zone</h3>
            <p className="text-red-700 dark:text-red-400">Account deletion is permanent and cannot be undone</p>
          </div>
        </div>
        
        <div className="bg-white dark:bg-gray-800 rounded-xl p-4 border border-red-200 dark:border-red-700">
          <h4 className="font-semibold text-red-800 dark:text-red-300 mb-3 flex items-center">
            <AlertTriangle className="w-4 h-4 mr-2" />
            What happens when you delete your account:
          </h4>
          <ul className="space-y-2">
            {DELETION_WARNINGS.map((point, index) => (
              <li
                key={index}
                className="flex items-start space-x-3 text-red-700 dark:text-red-400"
              >
                <div className="w-1.5 h-1.5 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-sm">{point}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Delete Account Section */}
      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-6 border border-gray-200 dark:border-gray-700">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex-1">
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-3 flex items-center">
              <Trash2 className="w-5 h-5 mr-3 text-red-600 dark:text-red-400" />
              Delete Your Account
            </h3>
            <p className="text-gray-700 dark:text-gray-300 mb-4">
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 border border-gray-200 dark:border-gray-700">
              <p className="text-sm text-gray-600 dark:text-gray-400 italic">
                "This will permanently delete your account and remove your data from our servers.
                You'll no longer be able to access your dashboard, saved settings, or any associated content."
              </p>
            </div>
          </div>

          <div className="flex flex-col space-y-3">
            <button
              onClick={handleOpen}
              className="flex items-center justify-center space-x-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl shadow-sm hover:shadow-md transition-all duration-200"
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete Account</span>
            </button>
            <p className="text-xs text-gray-500 dark:text-gray-400 text-center">This action cannot be undone</p>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-8 max-w-md w-full border border-gray-200 dark:border-gray-700 shadow-2xl">
            <div className="flex items-center space-x-4 mb-6 pb-4 border-b border-gray-200 dark:border-gray-700">
              <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded-xl">
                <Trash2 className="w-6 h-6 text-red-600 dark:text-red-400" />
              </div>
              <div>
                <h3 className="text-xl font-semibold text-gray-900 dark:text-white">Delete Account?</h3>
                <p className="text-gray-600 dark:text-gray-400 text-sm">This action is permanent</p>
              </div>
            </div>

            <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
              <p className="text-red-800 dark:text-red-300 font-medium mb-2">Final Warning:</p>
              <p className="text-red-700 dark:text-red-400 text-sm">
                Your account and all associated data will be permanently deleted.
                This includes your profile, settings, and any saved content.
              </p>
            </div>

            {/* Re-authentication. Shown once the server tells us this account has
                a password, so OAuth and guest accounts aren't asked for one. */}
            {needsPassword && (
              <div className="mb-6">
                <label htmlFor="delete-confirm-password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Confirm your password
                </label>
                <input
                  id="delete-confirm-password"
                  type="password"
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={deleting}
                  className="w-full h-12 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 px-4 text-sm text-gray-900 dark:text-white focus:border-red-500 focus:ring-2 focus:ring-red-500 disabled:opacity-50"
                  placeholder="Your current password"
                />
              </div>
            )}

            {/* Error Message */}
            {error && (
              <div className="bg-red-100 dark:bg-red-900/30 border border-red-300 dark:border-red-700 rounded-xl p-4 mb-4">
                <p className="text-red-800 dark:text-red-300 text-sm">{error}</p>
              </div>
            )}

            <div className="flex space-x-3">
              <button
                onClick={handleClose}
                disabled={deleting}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300 font-medium rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <X className="w-4 h-4" />
                <span>Cancel</span>
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting || (needsPassword && !password)}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {deleting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4 h-4" />
                    <span>Delete</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DeleteAccount;