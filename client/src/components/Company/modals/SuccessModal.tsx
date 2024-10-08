// SuccessModal.js
import React from 'react';
import { Modal } from '@mui/material';
import { CheckCircleOutline } from '@mui/icons-material';

// Define props interface
interface SuccessModalProps {
  open: boolean;
  handleClose: () => void;
}

const SuccessModal: React.FC<SuccessModalProps> = ({ open, handleClose }) => {
  return (
    <Modal open={open} onClose={handleClose} className="flex items-center justify-center">
      <div className="bg-white rounded-lg shadow-md p-6 w-96">
        <div className="flex items-center justify-center mb-4">
          <CheckCircleOutline className="text-green-500" style={{ fontSize: 40 }} />
        </div>
        <h2 className="text-lg font-bold text-center">Success!</h2>
        <p className="text-gray-600 text-center">Company registered successfully!</p>
        <div className="mt-4 flex justify-center">
          <button
            onClick={handleClose}
            className="py-2 px-4 bg-blue-600 text-white rounded-lg transition duration-200 hover:bg-blue-700"
          >
            Close
          </button>
        </div>
      </div>
    </Modal>
  );
};

export default SuccessModal;
