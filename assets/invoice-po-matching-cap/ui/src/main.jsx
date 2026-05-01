import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@ui5/webcomponents-react/dist/Assets.js'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
