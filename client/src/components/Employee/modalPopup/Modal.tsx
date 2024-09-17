import React from 'react'
import { Modal as MuiModal, Button, Typography } from '@mui/material'

interface ModalProps {
  isOpen: boolean
  onClose: () => void
  onConfirm: () => void
  message: string
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  message,
}) => {
  return (
    <MuiModal
      open={isOpen}
      onClose={onClose}
      aria-labelledby="modal-title"
      aria-describedby="modal-description"
    >
      <div className="p-6 bg-white rounded-lg shadow-md max-w-sm mx-auto mt-20">
        <Typography id="modal-title" variant="h6" component="h2">
          Confirm Action
        </Typography>
        <Typography id="modal-description" sx={{ mt: 2 }}>
          {message}
        </Typography>
        <div className="mt-4 flex justify-end space-x-4">
          <Button variant="contained" color="primary" onClick={onConfirm}>
            Confirm
          </Button>
          <Button variant="outlined" color="secondary" onClick={onClose}>
            Cancel
          </Button>
        </div>
      </div>
    </MuiModal>
  )
}

export default Modal
