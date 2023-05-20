import './App.css'
import Navbar from './components/Navbar/Navbar'
import { Route, Routes } from 'react-router-dom'
import Dashboard from './components/Dashboard/Dashboard'
import Shifts from './components/Shifts/Shifts'
import Leave from './components/Leave/Leave'
import Attendance from './components/Attendance/Attendance'
import Availability from './components/Availability/Availability'
import Chat from './components/Chat/Chat'
import Setting from './components/Setting/Setting'
import Company from './components/Company/Company'
function App() {
  return (
    <div>
      <Navbar />
      <Routes>
        <Route path="/dashboard" element={<Dashboard />}></Route>
        <Route path="/shifts" element={<Shifts />}></Route>
        <Route path="/company" element={<Company />}></Route>
        <Route path="/leave" element={<Leave />}></Route>
        <Route path="/attendance" element={<Attendance />}></Route>
        <Route path="/availability" element={<Availability />}></Route>
        <Route path="/chat" element={<Chat />}></Route>
        <Route path="/setting" element={<Setting />}></Route>
      </Routes>
    </div>
  )
}

export default App
