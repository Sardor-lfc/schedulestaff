// SuccessModal.js
import React from 'react';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CelebrationIcon from '@mui/icons-material/Celebration';

// Define props interface
interface SuccessModalProps {
  open: boolean;
  handleClose: () => void;
}

const SuccessModal: React.FC<SuccessModalProps> = ({ open, handleClose }) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="relative w-full max-w-md">
        {/* Background blur effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/20 via-green-500/20 to-teal-500/20 backdrop-blur-xl rounded-3xl"></div>
        
        {/* Main modal container */}
        <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden animate-fade-in-up">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-500 to-teal-600 p-6 text-center">
            <div className="flex items-center justify-center space-x-3 mb-2">
              <div className="p-2 bg-white/20 rounded-xl">
                <CelebrationIcon className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Success!</h2>
            </div>
            <p className="text-emerald-100">Company registered successfully</p>
          </div>

          {/* Content */}
          <div className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-emerald-100 to-teal-100 rounded-full flex items-center justify-center">
              <CheckCircleIcon className="w-8 h-8 text-emerald-600" />
            </div>
            
            <p className="text-slate-700 text-lg leading-relaxed mb-6">
              Your company has been successfully added to your portfolio!
            </p>
            
            <button
              onClick={handleClose}
              className="w-full px-8 py-3 bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
            >
              Continue to Portfolio
            </button>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-emerald-400/20 to-teal-500/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-br from-green-400/20 to-emerald-500/20 rounded-full blur-3xl"></div>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;
