import { useEffect, useState } from 'react'
import { PRODUCTS } from '../data/products.js'

export const editorialPreview = import.meta.env.DEV && import.meta.env.MODE === 'editorial-preview'
export const commercialEnabled = editorialPreview || import.meta.env.VITE_COMMERCE_CATALOG_ENABLED === '1'
const stockLabels = { unknown: 'Stock sin confirmar', available: 'Disponible', reserved: 'Reservado por otro comprador. Puede volver a estar disponible en unos minutos', out_of_stock: 'Sin stock' }

export function useCommercialCatalog() {
  const [state, setState] = useState({ rows: null, unavailable: false })
  useEffect(() => {
    if (!commercialEnabled) return
    const controller = new AbortController()
    ;(async () => {
      try {
        const response = await fetch('/api/catalog', { signal: controller.signal, cache: 'no-store', headers: { Accept: 'application/json' } })
        if (!response.ok) throw new Error('Catalog unavailable')
        const data = await response.json()
        if (!Array.isArray(data.products)) throw new Error('Invalid catalog')
        if (!controller.signal.aborted) setState({ rows: data.products, unavailable: false })
      } catch {
        if (!controller.signal.aborted) setState({ rows: null, unavailable: true })
      }
    })()
    return () => controller.abort()
  }, [])

  if (!commercialEnabled) return { products: PRODUCTS, loading: false, unavailable: false }
  const rows = new Map((state.rows || []).map(row => [row.sku,row]))
  // Never fall back to old static price/stock when commercial mode is active.
  const products = PRODUCTS.map(({ price, status, ...editorial }) => {
    const row = rows.get(editorial.id)
    const valid = row?.currency === 'ARS' && Number.isSafeInteger(row.price_minor) && row.price_minor > 0
    return { ...editorial, price: valid ? row.price_minor / 100 : null, soldOut: valid && row.stock_status === 'out_of_stock',
      status: valid ? (stockLabels[row.stock_status] || 'Stock sin confirmar') : 'Disponibilidad por confirmar' }
  })
  return { products, loading: !state.rows && !state.unavailable, unavailable: state.unavailable || (!!state.rows && products.some(p => p.price === null)) }
}
