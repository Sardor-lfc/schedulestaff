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
        <div className="bg-white rounded-xl shadow-xl border border-slate-200 overflow-hidden">
          {/* Content */}
          <div className="p-6 text-center">
            <div className="w-12 h-12 mx-auto mb-4 bg-emerald-100 rounded-full flex items-center justify-center">
              <CheckCircleIcon className="w-6 h-6 text-emerald-600" />
            </div>

            <h2 className="text-lg font-semibold text-slate-900 mb-2">{title}</h2>

            <p className="text-sm text-slate-600 mb-6 leading-relaxed">
              {message}
            </p>

            <button
              onClick={handleClose}
              className="w-full px-4 py-2 bg-slate-900 text-white font-medium rounded-lg hover:bg-slate-800 transition-colors text-sm"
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
