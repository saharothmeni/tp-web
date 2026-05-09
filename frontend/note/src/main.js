import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.jsx'

// Global styles reset
const globalStyle = document.createElement('style');
globalStyle.textContent = `
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; padding: 0; }
  input, textarea, button, select { font-family: inherit; }
  input::placeholder, textarea::placeholder { color: rgba(255,255,255,0.25); }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
`;
document.head.appendChild(globalStyle);

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
