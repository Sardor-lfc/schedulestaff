import React from 'react';
import { AlertTriangle, Trash2 } from 'lucide-react';
import { Button } from '../ui/Button';

interface ConfirmationModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  companyName?: string;
  title?: string;
  message?: string;
  confirmText?: string;
  cancelText?: string;
  variant?: 'danger' | 'warning' | 'info';
}

const ConfirmationModal: React.FC<ConfirmationModalProps> = ({
  open,
  onClose,
  onConfirm,
  companyName,
  title = "Confirm Action",
  message,
  confirmText = "Confirm",
  cancelText = "Cancel",
  variant = 'danger'
}) => {
  if (!open) return null;

  const variantStyles = {
    danger: {
      iconBg: 'bg-red-50',
      iconColor: 'text-red-600',
      buttonBg: 'bg-red-600 hover:bg-red-700'
    },
    warning: {
      iconBg: 'bg-yellow-50',
      iconColor: 'text-yellow-600',
      buttonBg: 'bg-yellow-600 hover:bg-yellow-700'
    },
    info: {
      iconBg: 'bg-blue-50',
      iconColor: 'text-blue-600',
      buttonBg: 'bg-blue-600 hover:bg-blue-700'
    }
  };

  const styles = variantStyles[variant];
  const defaultMessage = companyName
    ? `Are you sure you want to delete "${companyName}"? This action cannot be undone.`
    : "Are you sure you want to proceed? This action cannot be undone.";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-lg p-8 mx-4 max-w-md w-full animate-in zoom-in-95 duration-200">
        <div className="text-center">
          {/* Warning Icon */}
          <div className={`mx-auto w-16 h-16 ${styles.iconBg} rounded-2xl flex items-center justify-center mb-6`}>
            {variant === 'danger' ? (
              <Trash2 className={`w-8 h-8 ${styles.iconColor}`} />
            ) : (
              <AlertTriangle className={`w-8 h-8 ${styles.iconColor}`} />
            )}
          </div>

          {/* Title */}
          <h2 className="text-xl font-semibold text-slate-900 mb-3">
            {title}
          </h2>

          {/* Message */}
          <p className="text-sm text-slate-500 mb-6">
            {message || defaultMessage}
          </p>

          {/* Buttons */}
          <div className="flex gap-3">
            <Button
              onClick={onClose}
              variant="outline"
              className="flex-1 font-medium"
            >
              {cancelText}
            </Button>
            <Button
              onClick={onConfirm}
              className={`flex-1 ${styles.buttonBg} text-white font-medium`}
            >
              {confirmText}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ConfirmationModal;