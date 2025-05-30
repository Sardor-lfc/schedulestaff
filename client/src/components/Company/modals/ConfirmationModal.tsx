import React from 'react';
import DeleteIcon from '@mui/icons-material/Delete';
import WarningIcon from '@mui/icons-material/Warning';

interface ConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  companyName: string | undefined;
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  open,
  onClose,
  onConfirm,
  companyName,
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="relative w-full max-w-md">
        {/* Background blur effect */}
        <div className="absolute inset-0 bg-gradient-to-br from-red-500/20 via-orange-500/20 to-pink-500/20 backdrop-blur-xl rounded-3xl"></div>
        
        {/* Main modal container */}
        <div className="relative bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 overflow-hidden animate-fade-in-down">
          {/* Header */}
          <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 text-center">
            <div className="flex items-center justify-center space-x-3 mb-2">
              <div className="p-2 bg-white/20 rounded-xl">
                <WarningIcon className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-2xl font-bold text-white">Confirm Deletion</h2>
            </div>
            <p className="text-red-100">This action cannot be undone</p>
          </div>

          {/* Content */}
          <div className="p-6 text-center">
            <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-r from-red-100 to-orange-100 rounded-full flex items-center justify-center">
              <DeleteIcon className="w-8 h-8 text-red-600" />
            </div>
            
            <p className="text-slate-700 text-lg leading-relaxed mb-6">
              Are you sure you want to delete{' '}
              <span className="font-bold bg-gradient-to-r from-red-600 to-orange-600 bg-clip-text text-transparent">
                {companyName}
              </span>
              ?
            </p>
            
            <div className="flex justify-center gap-4">
              <button
                onClick={onClose}
                className="px-6 py-3 text-slate-600 hover:bg-slate-100 rounded-xl transition-colors duration-200 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={onConfirm}
                className="px-8 py-3 bg-gradient-to-r from-red-500 to-red-600 text-white font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
              >
                Delete Company
              </button>
            </div>
          </div>

          {/* Decorative elements */}
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-red-400/20 to-orange-500/20 rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-16 h-16 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;
