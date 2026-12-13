import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'
import AppProviders from './AppProviders.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* Opt in to React Router v7 behaviour now (silences the v6 deprecation warnings). */}
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <AppProviders>
        <App />
      </AppProviders>
    </BrowserRouter>
  </StrictMode>,
)
