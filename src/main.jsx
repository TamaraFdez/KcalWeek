import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import UsuarioProvider from './context/UsuarioProvider.jsx'
import ComidasProvider from './context/ComidasProvider.jsx'
import { guardarRespaldo } from './utils/datosAntiguos.js'

guardarRespaldo()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <UsuarioProvider>
      <ComidasProvider>
        <App />
      </ComidasProvider>
    </UsuarioProvider>
  </StrictMode>,
)
