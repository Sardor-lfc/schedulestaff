import dayjs from 'dayjs'
import React, { useContext, useEffect, useState } from 'react'
import GlobalContext from '../context/GlobalContext'
import { getMonth } from '../util'
import ArrowForwardIcon from '@mui/icons-material/ArrowForward'
import ArrowBackIcon from '@mui/icons-material/ArrowBack'

export default function SmallCalendar() {
  const [currentMonthIdx, setCurrentMonthIdx] = useState(dayjs().month())
  const [currentMonth, setCurrentMonth] = useState(getMonth())
  
  useEffect(() => {
    setCurrentMonth(getMonth(currentMonthIdx))
  }, [currentMonthIdx])

  const {
    monthIndex,
    setSmallCalendarMonth,
    setDaySelected,
    daySelected,
  } = useContext(GlobalContext)

  useEffect(() => {
    setCurrentMonthIdx(monthIndex)
  }, [monthIndex])

  function handlePrevMonth() {
    setCurrentMonthIdx(currentMonthIdx - 1)
  }
  
  function handleNextMonth() {
    setCurrentMonthIdx(currentMonthIdx + 1)
  }
  
  function getDayClass(day) {
    const format = 'DD-MM-YY'
    const nowDay = dayjs().format(format)
    const currDay = day.format(format)
    const slcDay = daySelected && daySelected.format(format)
    
    if (nowDay === currDay) {
      return 'bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-lg shadow-lg transform scale-110 font-bold'
    } else if (currDay === slcDay) {
      return 'bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-700 font-bold rounded-lg border-2 border-blue-300'
    } else {
      return 'hover:bg-blue-50 rounded-lg transition-all duration-200 hover:scale-105'
    }
  }
  
  return (
    <div className="space-y-4">
      <header className="flex justify-between items-center">
        <h4 className="text-base font-bold text-slate-700">
          {dayjs(new Date(dayjs().year(), currentMonthIdx)).format('MMMM YYYY')}
        </h4>
        <div className="flex items-center bg-white/60 backdrop-blur-sm rounded-lg p-0.5">
          <button 
            onClick={handlePrevMonth}
            className="p-2 text-slate-600 hover:bg-white/80 rounded-md transition-colors duration-200"
          >
            <ArrowBackIcon className="w-4 h-4" />
          </button>
          <button 
            onClick={handleNextMonth}
            className="p-2 text-slate-600 hover:bg-white/80 rounded-md transition-colors duration-200"
          >
            <ArrowForwardIcon className="w-4 h-4" />
          </button>
        </div>
      </header>
      
      <div className="grid grid-cols-7 gap-2">
        {/* Day headers */}
        {currentMonth[0].map((day, i) => (
          <div key={i} className="text-xs font-semibold text-slate-500 text-center py-2">
            {day.format('dd').charAt(0)}
          </div>
        ))}
        
        {/* Calendar days */}
        {currentMonth.map((row, i) => (
          <React.Fragment key={i}>
            {row.map((day, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setSmallCalendarMonth(currentMonthIdx)
                  setDaySelected(day)
                }}
                className={`py-3 text-sm font-medium transition-all duration-200 min-h-[40px] ${getDayClass(day)}`}
              >
                {day.format('D')}
              </button>
            ))}
          </React.Fragment>
        ))}
      </div>
    </div>
  )
}
