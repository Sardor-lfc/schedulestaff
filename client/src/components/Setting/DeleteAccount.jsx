import React from 'react';
import { motion } from 'framer-motion';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningIcon from '@mui/icons-material/Warning';
import CancelPresentationIcon from '@mui/icons-material/CancelPresentation';
import SecurityIcon from '@mui/icons-material/Security';
import BackupIcon from '@mui/icons-material/Backup';
import ShieldIcon from '@mui/icons-material/Shield';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import VerifiedUserIcon from '@mui/icons-material/VerifiedUser';
import { useUserContext } from '../../UserContext';

function DeleteAccount() {
  const context = useUserContext();
  const [open, setOpen] = React.useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleDelete = async () => {
    try {
      const response = await fetch(`${process.env.REACT_APP_CLIENT_LOCALHOST_URL}/auth/delete`, {
        method: 'DELETE',
        credentials: 'include',
        headers: {
          'Accept': 'application/json',
        }
      });

      if (response.ok) {
        context.setUserInfo(null);
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
        notification.textContent = 'Account deleted successfully!';
        document.body.appendChild(notification);
        setTimeout(() => document.body.removeChild(notification), 3000);
      } else {
        const notification = document.createElement('div');
        notification.className = 'fixed top-4 right-4 bg-red-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
        notification.textContent = 'Failed to delete account.';
        document.body.appendChild(notification);
        setTimeout(() => document.body.removeChild(notification), 3000);
      }
    } catch (error) {
      console.error('Error deleting account:', error);
    }
  };

  const securityFeatures = [
    {
      title: 'Data Backup',
      description: 'Download all your important information before proceeding',
      icon: BackupIcon,
      gradient: 'from-blue-500 to-blue-600',
      bgGradient: 'from-blue-50 to-blue-100'
    },
    {
      title: 'Identity Verification',
      description: 'Multi-step authentication required for security',
      icon: VerifiedUserIcon,
      gradient: 'from-emerald-500 to-teal-600',
      bgGradient: 'from-emerald-50 to-teal-100'
    },
    {
      title: 'Privacy Protection',
      description: 'Complete data removal within 30 days',
      icon: ShieldIcon,
      gradient: 'from-purple-500 to-purple-600',
      bgGradient: 'from-purple-50 to-purple-100'
    }
  ];

  const warningPoints = [
    'All personal data will be permanently deleted',
    'Active subscriptions will be cancelled immediately',
    'You\'ll lose access to all saved content and settings',
    'This action cannot be undone or reversed'
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div 
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 via-red-600 to-red-700 bg-clip-text text-transparent mb-2">
          Account Security & Deletion
        </h2>
        <p className="text-slate-600 text-lg">
          Manage sensitive account operations and security settings
        </p>
      </motion.div>

      {/* Security Features Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {securityFeatures.map((feature, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + (index * 0.1) }}
            className={`group bg-gradient-to-br ${feature.bgGradient} rounded-2xl p-6 border border-white/50 hover:shadow-xl transition-all duration-300 hover:-translate-y-1`}
          >
            <div className="flex items-start space-x-4">
              <div className={`p-3 rounded-xl bg-gradient-to-r ${feature.gradient} shadow-lg group-hover:shadow-xl transition-shadow duration-300`}>
                <feature.icon className="text-white" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-slate-800 group-hover:text-blue-700 transition-colors duration-200 mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Warning Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-gradient-to-br from-red-50 to-pink-100 rounded-2xl p-6 border border-red-200/50"
      >
        <div className="flex items-start space-x-4 mb-6">
          <div className="p-3 bg-gradient-to-r from-red-500 to-pink-600 rounded-xl shadow-lg">
            <ErrorOutlineIcon className="text-white text-2xl" />
          </div>
          <div>
            <h3 className="text-2xl font-bold text-red-800 mb-2">Danger Zone</h3>
            <p className="text-red-700 text-lg">Account deletion is permanent and cannot be undone</p>
          </div>
        </div>
        
        <div className="bg-white/60 backdrop-blur-sm rounded-xl p-4 border border-red-200/30">
          <h4 className="font-bold text-red-800 mb-3 flex items-center">
            <WarningIcon className="mr-2" />
            What happens when you delete your account:
          </h4>
          <ul className="space-y-2">
            {warningPoints.map((point, index) => (
              <motion.li 
                key={index}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.5 + (index * 0.1) }}
                className="flex items-start space-x-3 text-red-700"
              >
                <div className="w-2 h-2 bg-red-500 rounded-full mt-2 flex-shrink-0"></div>
                <span className="text-sm">{point}</span>
              </motion.li>
            ))}
          </ul>
        </div>
      </motion.div>

      {/* Delete Account Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-gradient-to-br from-slate-50 to-red-100 rounded-2xl p-8 border border-red-200/50"
      >
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="flex-1">
            <h3 className="text-2xl font-bold text-slate-800 mb-3 flex items-center">
              <DeleteIcon className="mr-3 text-red-600" />
              Delete Your Account
            </h3>
            <p className="text-slate-700 mb-4">
              Once you delete your account, there is no going back. Please be certain.
            </p>
            <div className="bg-white/60 backdrop-blur-sm rounded-lg p-4 border border-slate-200/50">
              <p className="text-sm text-slate-600 italic">
                "This will permanently delete your account and remove your data from our servers. 
                You'll no longer be able to access your dashboard, saved settings, or any associated content."
              </p>
            </div>
          </div>
          
          <div className="flex flex-col space-y-3">
            <button
              onClick={handleOpen}
              className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-200"
            >
              <DeleteIcon />
              <span>Delete Account</span>
            </button>
            <p className="text-xs text-slate-500 text-center">This action cannot be undone</p>
          </div>
        </div>
      </motion.div>

      {/* Confirmation Modal */}
      {open && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-8 max-w-md w-full border border-red-200/50 shadow-2xl"
          >
            <div className="flex items-center space-x-4 mb-6 pb-4 border-b border-red-200/30">
              <div className="p-3 bg-gradient-to-r from-red-500 to-pink-600 rounded-xl">
                <DeleteIcon className="text-white" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800">Delete Account?</h3>
                <p className="text-slate-600 text-sm">This action is permanent</p>
              </div>
            </div>

            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
              <p className="text-red-800 font-medium mb-2">Final Warning:</p>
              <p className="text-red-700 text-sm">
                Your account and all associated data will be permanently deleted. 
                This includes your profile, settings, and any saved content.
              </p>
            </div>

            <div className="flex space-x-3">
              <button
                onClick={handleClose}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition-all duration-200"
              >
                <CancelPresentationIcon />
                <span>Cancel</span>
              </button>
              <button
                onClick={() => {
                  handleDelete();
                  handleClose();
                }}
                className="flex-1 flex items-center justify-center space-x-2 px-4 py-3 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white font-medium rounded-xl transition-all duration-200"
              >
                <DeleteIcon />
                <span>Delete</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}

export default DeleteAccount;