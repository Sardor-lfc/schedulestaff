import React from 'react'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import RotateLeftIcon from '@mui/icons-material/RotateLeft'
import Checkbox from '@mui/material/Checkbox'
import Divider from '@mui/material/Divider'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'

const label = { inputProps: { 'aria-label': 'Checkbox demo' } }

function DarkMode() {
  return (
    <div className="dark-mode-container">
      <div className="  flex content-center h-20">
        <div className="dark-mode-option-header">
          <Brightness4Icon fontSize="large" />
          <div className="dark-mode-option-title">Dark mode</div>
        </div>
        <div className="dark-mode-option-description">Turn on dark theme</div>
        <Checkbox {...label} />
      </div>
      <Divider variant="middle" />
      <div className="reset-theme-option">
        <div className="reset-theme-option-header">
          <RotateLeftIcon fontSize="large" />
          <div className="reset-theme-option-title">Reset theme</div>
        </div>
        <div className="reset-theme-option-description">
          Reset all colors and themes (data will not be affected)
        </div>
        <Stack direction="row" spacing={2}>
          <Button variant="contained" color="primary">
            Reset
          </Button>
        </Stack>
      </div>
    </div>
  )
}

export default DarkMode
