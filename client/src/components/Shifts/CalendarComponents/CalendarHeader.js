import dayjs from 'dayjs'
import React, { useContext } from 'react'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'
import TodayIcon from '@mui/icons-material/Today'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'
import GlobalContext from '../context/GlobalContext'

export default function CalendarHeader() {
  const { monthIndex, setMonthIndex } = useContext(GlobalContext)
  
  function handlePrevMonth() {
    setMonthIndex(monthIndex - 1)
  }
  
  function handleNextMonth() {
    setMonthIndex(monthIndex + 1)
  }
  
  function handleReset() {
    setMonthIndex(
      monthIndex === dayjs().month()
        ? monthIndex + Math.random()
        : dayjs().month(),
    )
  }
  
  return (
    <header className="bg-gradient-to-r from-blue-600 to-indigo-600 px-6 py-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-white/20 rounded-xl">
              <CalendarMonthIcon className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white">Schedule Board</h1>
          </div>
          
          <button 
            onClick={handleReset} 
            className="flex items-center space-x-2 px-4 py-2 bg-white/20 backdrop-blur-sm text-white font-semibold rounded-xl hover:bg-white/30 transition-all duration-300 hover:-translate-y-0.5 shadow-lg"
          >
            <TodayIcon className="w-4 h-4" />
            <span>Today</span>
          </button>
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center bg-white/20 backdrop-blur-sm rounded-xl p-1">
            <button 
              onClick={handlePrevMonth}
              className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors duration-200"
            >
              <ArrowBackIcon className="w-5 h-5" />
            </button>
            <button 
              onClick={handleNextMonth}
              className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors duration-200"
            >
              <ArrowForwardIcon className="w-5 h-5" />
            </button>
          </div>
          
          <h2 className="text-xl font-bold text-white bg-white/20 backdrop-blur-sm px-4 py-2 rounded-xl">
            {dayjs(new Date(dayjs().year(), monthIndex)).format('MMMM YYYY')}
          </h2>
        </div>
      </div>
    </header>
  )
}
