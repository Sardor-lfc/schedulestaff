import React from 'react';
import { motion } from 'framer-motion';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningIcon from '@mui/icons-material/Warning';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Modal from '@mui/material/Modal';
import Box from '@mui/material/Box';
import Stack from '@mui/material/Stack';
import CancelPresentationIcon from '@mui/icons-material/CancelPresentation';
import SecurityIcon from '@mui/icons-material/Security';
import BackupIcon from '@mui/icons-material/Backup';
import ShieldIcon from '@mui/icons-material/Shield';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import { useUserContext } from '../../UserContext'; // Import UserContext

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 700,
  bgcolor: 'rgba(17, 25, 40, 0.9)',
  border: '1px solid rgba(255, 255, 255, 0.1)',
  backdropFilter: 'blur(12px)',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
};

function DeleteAccount() {
  const context = useUserContext(); // Get user context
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
        context.setUserInfo(null); // Clear user info from context
        alert('Account deleted successfully!');
      } else {
        alert('Failed to delete account.');
      }
    } catch (error) {
      console.error('Error deleting account:', error);
    }
  };

  return (
    <div className="pb-6">
      {/* Warning Banner */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden mb-10"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-red-500/20 to-red-800/20 z-0 animate-pulse"></div>
        <div className="relative z-10 backdrop-blur-sm bg-black/20 rounded-2xl p-6 border border-red-500/30">
          <div className="flex items-center gap-4 mb-4">
            <div className="w-12 h-12 flex items-center justify-center rounded-full bg-red-500/20">
              <ErrorOutlineIcon className="text-red-500 text-2xl" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-white">Danger Zone</h2>
              <p className="text-red-200">Account deletion is permanent and cannot be undone</p>
            </div>
          </div>
          <p className="text-gray-300 pl-16">
            Before proceeding, please ensure you've backed up any important data and understand the consequences.
          </p>
        </div>
      </motion.div>

      {/* Information Cards */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid md:grid-cols-3 gap-5 mb-10"
      >
        {/* Backup Card */}
        <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 rounded-2xl overflow-hidden border border-white/10 shadow-lg group hover:shadow-2xl transition-all duration-300">
          <div className="h-2 bg-blue-500"></div>
          <div className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center group-hover:bg-blue-500/30 transition-colors">
                <BackupIcon className="text-blue-400" />
              </div>
              <h3 className="text-lg font-medium text-white group-hover:text-blue-200 transition-colors">Backup Data</h3>
            </div>
            <p className="text-gray-400 text-sm">
              Download all your important information before deleting your account.
            </p>
          </div>
        </div>

        {/* Security Card */}
        <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 rounded-2xl overflow-hidden border border-white/10 shadow-lg group hover:shadow-2xl transition-all duration-300">
          <div className="h-2 bg-indigo-500"></div>
          <div className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-indigo-500/20 flex items-center justify-center group-hover:bg-indigo-500/30 transition-colors">
                <SecurityIcon className="text-indigo-400" />
              </div>
              <h3 className="text-lg font-medium text-white group-hover:text-indigo-200 transition-colors">Authentication</h3>
            </div>
            <p className="text-gray-400 text-sm">
              Identity verification will be required to complete the deletion process.
            </p>
          </div>
        </div>

        {/* Privacy Card */}
        <div className="bg-gradient-to-br from-gray-800/30 to-gray-900/30 rounded-2xl overflow-hidden border border-white/10 shadow-lg group hover:shadow-2xl transition-all duration-300">
          <div className="h-2 bg-purple-500"></div>
          <div className="p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center group-hover:bg-purple-500/30 transition-colors">
                <ShieldIcon className="text-purple-400" />
              </div>
              <h3 className="text-lg font-medium text-white group-hover:text-purple-200 transition-colors">Privacy</h3>
            </div>
            <p className="text-gray-400 text-sm">
              Your data will be purged from our servers within 30 days of deletion.
            </p>
          </div>
        </div>
      </motion.div>

      {/* Delete Button Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="relative"
      >
        {/* Decorative background elements */}
        <div className="absolute -inset-1 bg-red-500/20 blur-lg opacity-75"></div>
        
        <div className="relative bg-gradient-to-br from-gray-900/90 to-black/90 rounded-2xl p-8 border border-red-500/30">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-bold text-white mb-2">Delete Your Account</h3>
              <p className="text-gray-400">All your data will be permanently removed.</p>
              <ul className="mt-3 text-sm text-red-300 space-y-1">
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                  <span>Profile information will be deleted</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                  <span>You'll lose access to all subscriptions</span>
                </li>
                <li className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 bg-red-500 rounded-full"></span>
                  <span>This action cannot be undone</span>
                </li>
              </ul>
            </div>
            <Button
              variant="contained"
              color="error"
              startIcon={<DeleteIcon />}
              onClick={handleOpen}
              className="sm:self-center bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 transition-all px-6 py-3 rounded-xl"
            >
              Delete Account
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Confirmation Modal */}
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="delete-modal-title"
        className="backdrop-blur-sm"
      >
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Box sx={modalStyle}>
            <div className="flex items-center gap-4 mb-6 border-b border-red-500/20 pb-4">
              <div className="w-12 h-12 flex items-center justify-center rounded-full bg-red-500/20">
                <DeleteIcon className="text-red-500" />
              </div>
              <Typography variant="h5" component="h2" className="font-bold text-white">
                Delete Account Permanently?
              </Typography>
            </div>

            <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-6 mb-6">
              <Typography className="text-white mb-3 font-medium">
                This will:
              </Typography>
              <ul className="space-y-3">
                {[
                  'Permanently delete your account',
                  'Remove all your data from our servers',
                  'Cancel all active subscriptions',
                  'Log you out from all devices'
                ].map((text, i) => (
                  <motion.li 
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 + (i * 0.1) }}
                    className="flex items-center gap-3 text-gray-300"
                  >
                    <span className="w-6 h-6 flex items-center justify-center rounded-full bg-red-500/20 text-red-400 text-sm font-bold">!</span>
                    {text}
                  </motion.li>
                ))}
              </ul>
            </div>

            <Stack direction="row" spacing={3} className="justify-end">
              <Button
                variant="outlined"
                startIcon={<CancelPresentationIcon />}
                onClick={handleClose}
                className="text-gray-300 border-gray-600 hover:border-gray-400 px-6"
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={handleDelete}
                className="bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 px-6"
              >
                Delete Permanently
              </Button>
            </Stack>
          </Box>
        </motion.div>
      </Modal>
    </div>
  );
}

export default DeleteAccount;