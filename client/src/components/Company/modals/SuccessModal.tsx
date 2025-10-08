// SuccessModal.tsx
import React from 'react';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import CelebrationIcon from '@mui/icons-material/Celebration';

// Define props interface
interface SuccessModalProps {
  open: boolean;
  handleClose: () => void;
  message?: string;
  title?: string;
  buttonText?: string;
}

const SuccessModal: React.FC<SuccessModalProps> = ({
  open,
  handleClose,
  message = "Your company has been successfully added",
  title = "Success!",
  buttonText = "Continue "
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4 font-['Inter'] antialiased">
      <div className="relative w-full max-w-sm">
        {/* Main modal container */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-slate-200 dark:border-gray-700 overflow-hidden">
          {/* Content */}
          <div className="p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-4 bg-emerald-100 dark:bg-emerald-900/30 rounded-full flex items-center justify-center">
              <CheckCircleIcon className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>

            <h2 className="text-lg font-semibold text-slate-900 dark:text-white mb-2">{title}</h2>

            <p className="text-sm text-slate-600 dark:text-gray-400 mb-6 leading-relaxed">
              {message}
            </p>

            <button
              onClick={handleClose}
              className="w-full px-4 py-2 bg-slate-900 dark:bg-blue-600 text-white font-medium rounded-lg hover:bg-slate-800 dark:hover:bg-blue-700 transition-colors text-sm"
            >
              {buttonText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;
