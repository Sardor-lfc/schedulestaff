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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-4xl mx-auto"
    >
      {/* Warning Section */}
      <div className="bg-red-900/20 rounded-2xl p-6 mb-8 border border-red-500/20">
        <div className="flex items-center gap-3 mb-4">
          <WarningIcon className="text-red-500 text-3xl" />
          <h2 className="text-xl font-semibold text-red-500">Warning</h2>
        </div>
        <p className="text-gray-300 mb-4">
          Deleting your account is permanent and cannot be undone. Please read the following information carefully.
        </p>
      </div>

      {/* Information Cards */}
      <div className="grid md:grid-cols-2 gap-6 mb-8">
        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-4">
            <BackupIcon className="text-blue-400" />
            <h3 className="text-lg font-medium text-gray-200">Backup Your Data</h3>
          </div>
          <p className="text-gray-400">
            Download and save any important data before proceeding with account deletion.
          </p>
        </div>

        <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700/50">
          <div className="flex items-center gap-3 mb-4">
            <SecurityIcon className="text-blue-400" />
            <h3 className="text-lg font-medium text-gray-200">Security Check</h3>
          </div>
          <p className="text-gray-400">
            For security reasons, you may need to verify your identity before deletion.
          </p>
        </div>
      </div>

      {/* Delete Button Section */}
      <div className="bg-gray-800/50 rounded-xl p-6 border border-gray-700/50">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-200 mb-2">Delete Your Account</h3>
            <p className="text-gray-400">This action cannot be undone.</p>
          </div>
          <Button
            variant="contained"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleDelete}
            className="px-6"
          >
            Delete Account
          </Button>
        </div>
      </div>

      {/* Confirmation Modal */}
      <Modal
        open={open}
        onClose={handleClose}
        aria-labelledby="delete-modal-title"
      >
        <Box sx={modalStyle}>
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-red-500/20 rounded-lg">
                <DeleteIcon className="text-red-500" />
              </div>
              <Typography variant="h6" component="h2" className="text-gray-200">
                Delete Account Permanently?
              </Typography>
            </div>

            <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4 mb-6">
              <Typography className="text-gray-300">
                This will:
                <ul className="list-disc ml-6 mt-2 space-y-1">
                  <li>Permanently delete your account</li>
                  <li>Remove all your data from our servers</li>
                  <li>Cancel all active subscriptions</li>
                  <li>Log you out from all devices</li>
                </ul>
              </Typography>
            </div>

            <Stack direction="row" spacing={2} className="justify-end">
              <Button
                variant="outlined"
                startIcon={<CancelPresentationIcon />}
                onClick={handleClose}
                className="text-gray-300 border-gray-600 hover:border-gray-400"
              >
                Cancel
              </Button>
              <Button
                variant="contained"
                color="error"
                startIcon={<DeleteIcon />}
                onClick={() => {
                  // Add your delete logic here
                  alert('Account deleted!');
                  handleClose();
                }}
              >
                Delete Permanently
              </Button>
            </Stack>
          </motion.div>
        </Box>
      </Modal>
    </motion.div>
  );
}

export default DeleteAccount;