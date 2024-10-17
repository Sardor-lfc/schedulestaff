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
import NotFound from './components/NotFound' // Import a NotFound component

function App() {
  return (
    <div className="dark:bg-gray-800">
      <Navbar />
      <Routes>
        {/* Route for the root path */}
        <Route path="/" element={<Dashboard />} />
        
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/shifts" element={<Shifts />} />
        <Route path="/companyshow" element={<CompanyShow theme={''} />} />
        <Route path="/form" element={<CompanyForm />} />
        <Route path="/employee" element={<Employees />} />
        <Route path="/edit/:id" element={<EditCompany />} />
        <Route path="/chat" element={<Chat />} />
        <Route path="/setting" element={<Setting />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        
        {/* Catch-all route for undefined paths */}
        <Route path="*" element={<NotFound />} />
      </Routes>
      {/*<Footer />*/}
    </div>
  )
}

export default App
