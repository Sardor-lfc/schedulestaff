import React, { useState } from 'react'
import DeleteIcon from '@mui/icons-material/Delete'
import Button from '@mui/material/Button'
import Typography from '@mui/material/Typography'
import Modal from '@mui/material/Modal'
import Box from '@mui/material/Box'
import SendIcon from '@mui/icons-material/Send'
import Stack from '@mui/material/Stack'
import CancelPresentationIcon from '@mui/icons-material/CancelPresentation';
const style = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: 700,
  bgcolor: 'background.paper',
  boxShadow: 24,
  p: 4,
  borderRadius: 2,
}

function DeleteAccount() {
	  const [open, setOpen] = React.useState(false)
  const handleOpen = () => setOpen(true)
  const handleClose = () => setOpen(false)
	return (
	  <div className='w-96 dark:bg-gray-800 '>
			
 
	  <div className="flex justify-between mt-10">
        <div>
          <DeleteIcon className="dark:text-gray-300"/>
        </div>
        <div>
          <div className="dark:text-gray-300">Delete account</div>
          <div className="mb-3 font-normal text-gray-500 dark:text-gray-400">
            Accounts can't be recovered
          </div>
        </div>
        <div>
          <Button variant="outlined" color="error" onClick={handleOpen}>
            Delete
          </Button>
          <Modal
            open={open}
            onClose={handleClose}
            aria-labelledby="modal-modal-title"
            aria-describedby="modal-modal-description"
          >
            <Box sx={style}>
              <Typography id="modal-modal-title" variant="h6" component="h2">
                Delete account?
              </Typography>
              <Typography id="modal-modal-description" sx={{ mt: 2 }}>
                <p className="mb-3 font-normal text-gray-500 dark:text-gray-400">
                  Deleted accounts can't be recovered. All data associated with
                  your account will be deleted.
                </p>
              </Typography>
              <Stack direction="row" spacing={4} className="mt-10">
                <Button variant="outlined" endIcon={<CancelPresentationIcon />}>
                  Cancel
                </Button>
                <Button
                  variant="contained"
                  color="error"
                  startIcon={<DeleteIcon />}
                >
                  Delete
                </Button>
              </Stack>
            </Box>
          </Modal>
        </div>
			</div>
				  </div>
  )
}

export default DeleteAccount