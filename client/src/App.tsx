import './App.css'
import Navbar from './components/Navbar/Navbar'
//import Footer from './components/Navbar/Footer'
import { Route, Routes } from 'react-router-dom'
import Dashboard from './components/Dashboard/Dashboard'
import Shifts from './components/Shifts/Shifts'
 
import Employees from './components/Employee/Employees'

import Chat from './components/Chat/Chat'
import Setting from './components/Setting/Setting'

import LoginPage from './components/Authentication/LoginPage'
import RegisterPage from './components/Authentication/RegisterPage'
import EditCompany from './components/Company/EditCompany'
import CompanyShow from './components/Company/CompanyShow'
import CompanyForm from './components/Company/CompanyForm'

function App() {
  return (
    <div className="dark:bg-gray-800">
      <Navbar />
      <Routes>
        <Route path="/dashboard" element={<Dashboard />}></Route>

        <Route path="/shifts" element={<Shifts />}></Route>
        <Route path="/companyshow" element={<CompanyShow />}></Route>
        <Route path="/form" element={<CompanyForm />}></Route>
        <Route path="/employee" element={<Employees />}></Route>
        <Route path="/edit/:id" element={<EditCompany />}></Route>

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
