import React from 'react';
import { CheckCircle, Sparkles } from 'lucide-react';
import { Button } from '../ui/Button';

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
  buttonText = "Continue"
}) => {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 mx-4 max-w-md w-full animate-in zoom-in-95 duration-300">
        <div className="text-center">
          {/* Success Icon */}
          <div className="mx-auto w-16 h-16 bg-green-100 dark:bg-green-900/20 rounded-full flex items-center justify-center mb-6">
            <CheckCircle className="w-8 h-8 text-green-600 dark:text-green-400" />
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2 flex items-center justify-center gap-2">
            {title}
            <Sparkles className="w-6 h-6 text-yellow-500" />
          </h2>

          {/* Message */}
          <p className="text-gray-600 dark:text-gray-300 mb-8">
            {message}
          </p>

          {/* Button */}
          <Button
            onClick={handleClose}
            className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-105"
          >
            {buttonText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;