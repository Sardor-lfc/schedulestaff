import React, { Suspense } from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import ContextWrapper from './components/Shifts/context/ContextWrapper';
import 'semantic-ui-css/semantic.min.css';
import { initializeTheme } from './utils/themeManager';

// Initialize theme before rendering
initializeTheme();

const root = ReactDOM.createRoot(document.getElementById('root') as HTMLElement);

const Loading = () => (
  <div className="min-h-screen flex items-center justify-center">
    <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-gray-900"></div>
  </div>
);

root.render(
  <BrowserRouter
    future={{
      v7_startTransition: true,
      v7_relativeSplatPath: true,
    }}
  >
    <React.StrictMode>
      <ContextWrapper>
        <Suspense fallback={<Loading />}>
          <App />
        </Suspense>
      </ContextWrapper>
    </React.StrictMode>
  </BrowserRouter>
);
