import React from 'react';
import { Modal, Button, Typography } from '@mui/material';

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
  return (
    <Modal open={open} onClose={onClose} aria-labelledby="confirmation-modal-title">
      <div className="flex items-center justify-center min-h-screen">
        <div className="bg-white rounded-lg shadow-lg p-6 max-w-sm w-full">
          <Typography variant="h6" id="confirmation-modal-title">
            Are you sure you want to delete {companyName}?
          </Typography>
          <div className="flex justify-end mt-4">
            <Button onClick={onClose} color="secondary">
              Cancel
            </Button>
            <Button onClick={onConfirm} color="primary" className="ml-2">
              Confirm
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default ConfirmationModal;
