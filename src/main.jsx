import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import OrderTracking from './commerce/Checkout.jsx'
import App from './App.jsx'
import AdminCatalog from './commerce/AdminCatalog.jsx'
import AdminOrders from './commerce/AdminOrders.jsx'
import { commercialEnabled, editorialPreview } from './commerce/useCommercialCatalog.js'

const isAdmin = window.location.pathname === '/admin' || window.location.pathname.startsWith('/admin/')
const isTracking = window.location.pathname.replace(/\/$/, '') === '/pedido'
const page = isAdmin
  ? (commercialEnabled && !editorialPreview ? (window.location.pathname.replace(/\/$/, '') === '/admin/orders' ? <AdminOrders /> : <AdminCatalog />) : <main className="p-6">Administración todavía no habilitada. <a className="underline" href="/">Volver a la tienda</a></main>)
  : isTracking && commercialEnabled && !editorialPreview ? <OrderTracking /> : <App />

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {page}
  </StrictMode>,
)
