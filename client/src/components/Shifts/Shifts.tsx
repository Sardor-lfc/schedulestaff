import React from 'react'
import { Link } from 'react-router-dom'
//import Form from '../Company/Form'
import Calendar from './Calendar'
import PeopleIcon from '@mui/icons-material/People'
import BusinessIcon from '@mui/icons-material/Business'
import DashboardIcon from '@mui/icons-material/Dashboard'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth'

function Shifts() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Floating background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-gradient-to-br from-blue-400/20 to-purple-600/20 rounded-full blur-3xl"></div>
        <div className="absolute top-40 -left-20 w-60 h-60 bg-gradient-to-br from-emerald-400/20 to-blue-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-20 right-20 w-40 h-40 bg-gradient-to-br from-pink-400/20 to-red-500/20 rounded-full blur-3xl"></div>
      </div>



      {/* Calendar Container */}
      <div className="relative">
        <Calendar />
      </div>
    </div>
  )
}

export default Shifts
