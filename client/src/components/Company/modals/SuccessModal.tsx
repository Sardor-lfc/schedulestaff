// SuccessModal.js
import React from 'react';
import { FaCheckCircle } from 'react-icons/fa';

// Define props interface
interface SuccessModalProps {
  open: boolean;
  handleClose: () => void;
}

const SuccessModal: React.FC<SuccessModalProps> = ({ open, handleClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full animate-fade-in-up">
        <div className="flex flex-col items-center">
          <FaCheckCircle className="text-green-500 h-12 w-12 mb-4" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Success!</h2>
          <p className="text-gray-600 text-center mb-6">Company registered successfully!</p>
          <button
            onClick={handleClose}
            className="w-full py-2.5 px-4 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;
