import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import '@fortawesome/fontawesome-free/css/all.min.css'
import App from './App.jsx'
import { SesionProvider } from './context/SesionContext.jsx'
import { CatalogoProvider } from './context/CatalogoContext.jsx'
import { CarritoProvider } from './context/CarritoContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <SesionProvider>
        <CatalogoProvider>
          <CarritoProvider>
            <App />
          </CarritoProvider>
        </CatalogoProvider>
      </SesionProvider>
    </BrowserRouter>
  </StrictMode>,
)