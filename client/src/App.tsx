import './App.css'
import Navbar from './components/Navbar/Navbar'
//import Footer from './components/Navbar/Footer'
import { Route, Routes } from 'react-router-dom'
import Dashboard from './components/Dashboard/Dashboard'
import Shifts from './components/Shifts/Shifts'
import Form from './components/Company/Form'
import Employees from './components/Employee/Employees'
import Availability from './components/Availability/Availability'
import Chat from './components/Chat/Chat'
import Setting from './components/Setting/Setting'
import Company from './components/Company/Company'

import LoginPage from './components/Authentication/LoginPage'
import RegisterPage from './components/Authentication/RegisterPage'
import EditCompany from './components/Company/EditCompany'

function App() {
  return (
    <div className="dark:bg-gray-800">
      <Navbar />
      <Routes>
        <Route path="/dashboard" element={<Dashboard />}></Route>

        <Route path="/shifts" element={<Shifts />}></Route>
        <Route path="/company" element={<Company />}></Route>
        <Route path="/form" element={<Form />}></Route>
        <Route path="/employee" element={<Employees />}></Route>
        <Route path="/edit/:id" element={<EditCompany />}></Route>

        <Route path="/availability" element={<Availability />}></Route>
        <Route path="/chat" element={<Chat />}></Route>
        <Route path="/setting" element={<Setting />}></Route>
        <Route path="/login" element={<LoginPage />}></Route>
        <Route path="/register" element={<RegisterPage />}></Route>
      </Routes>
      {/*<Footer />*/}
    </div>
  )
}

export default App
