import React from 'react';
import { CheckCircle } from 'lucide-react';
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
      <div className="relative bg-white rounded-2xl shadow-lg p-8 mx-4 max-w-md w-full animate-in zoom-in-95 duration-200">
        <div className="text-center">
          {/* Success Icon */}
          <div className="mx-auto w-16 h-16 bg-green-50 rounded-2xl flex items-center justify-center mb-6">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>

          {/* Title */}
          <h2 className="text-xl font-semibold text-slate-900 mb-2">
            {title}
          </h2>

          {/* Message */}
          <p className="text-sm text-slate-500 mb-6">
            {message}
          </p>

          {/* Button */}
          <Button
            onClick={handleClose}
            className="w-full bg-green-600 hover:bg-green-700 text-white font-medium"
          >
            {buttonText}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SuccessModal;