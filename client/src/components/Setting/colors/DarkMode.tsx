import React from 'react'
import Brightness4Icon from '@mui/icons-material/Brightness4'
import RotateLeftIcon from '@mui/icons-material/RotateLeft'
import Checkbox from '@mui/material/Checkbox'
import Divider from '@mui/material/Divider'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import { useState, useEffect } from 'react'
const label = { inputProps: { 'aria-label': 'Checkbox demo' } }

function DarkMode() {
  const [theme, setTheme] = useState('light')

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark')
    } else {
      document.documentElement.classList.remove('dark')
    }
  }, [theme])
  const handleThemeSwitch = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark')
  }
  return (
    <div className="dark-mode-container   dark:bg-gray-800">
      <div className="flex items-center h-20 p-4 bg-white-100 dark:bg-gray-800">
        <div className="dark-mode-option-header flex items-center space-x-2">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-8 h-8 text-yellow-400 dark:text-yellow-200"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="5" />
            <line x1="12" y1="1" x2="12" y2="3" />
            <line x1="12" y1="21" x2="12" y2="23" />
            <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
            <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
            <line x1="1" y1="12" x2="3" y2="12" />
            <line x1="21" y1="12" x2="23" y2="12" />
            <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
            <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
          </svg>
          <div className="dark-mode-option-title text-xl text-gray-700 dark:text-gray-300">
            Dark mode
          </div>
        </div>
        <div className="dark-mode-option-description ml-4 text-gray-500 dark:text-gray-400">
          Turn on dark theme
        </div>
        <input
          type="checkbox"
          {...label}
          className="ml-auto mt-1 w-10 h-10 text-yellow-400 dark:text-yellow-200 border border-gray-300 dark:border-gray-600 rounded-full p-1 cursor-pointer"
          onClick={handleThemeSwitch}
        />
      </div>

      <Divider variant="middle" />
      <div className="flex items-center justify-center pt-4">
        <div className="bg-red-300 p-4 rounded-lg shadow-lg text-center">
          <div className="flex items-center">
            <div className="mr-2">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="w-6 h-6 text-blue-500"
                fill="none"
                viewBox="0 0 20 20"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M7 11V6a2 2 0 012-2h6a2 2 0 012 2v5m0 0l-3 3m3-3l3 3m-3-3a2 2 0 01-2 2a2 2 0 01-2-2a2 2 0 012-2a2 2 0 012 2z"
                />
              </svg>
            </div>
            <div className="text-xl font-semibold text-gray-800">
              Reset theme
            </div>
          </div>
          <div className="text-gray-600 mt-2">
            Reset all colors and themes (data will not be affected)
          </div>
          <div className="mt-4">
            <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 focus:outline-none focus:bg-blue-600">
              Reset
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DarkMode
