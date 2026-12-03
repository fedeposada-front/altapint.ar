import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import AdminCatalog from './commerce/AdminCatalog.jsx'
import AdminOrders from './commerce/AdminOrders.jsx'
import { commercialEnabled } from './commerce/useCommercialCatalog.js'

const isAdmin = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/')
const page = isAdmin
  ? (commercialEnabled ? (window.location.pathname.replace(/\/$/, '') === '/admin/orders' ? <AdminOrders /> : <AdminCatalog />) : <main className="p-6">Administración todavía no habilitada. <a className="underline" href="/">Volver a la tienda</a></main>)
  : <App />

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {page}
  </StrictMode>,
)
