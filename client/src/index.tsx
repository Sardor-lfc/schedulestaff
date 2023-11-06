import React from 'react'
import ReactDOM from 'react-dom/client'
import './index.css'
import App from './App'
import { BrowserRouter } from 'react-router-dom'
import ContextWrapper from './components/Shifts/context/ContextWrapper'
import 'semantic-ui-css/semantic.min.css'
import { UserContextProvider } from './UserContext'
const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement)
root.render(
  <BrowserRouter>
    <React.StrictMode>
      <ContextWrapper>
        <UserContextProvider>
          <App />
        </UserContextProvider>
      </ContextWrapper>
    </React.StrictMode>
  </BrowserRouter>,
)
