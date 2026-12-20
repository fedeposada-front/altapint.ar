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
  // The database decides which models exist and what text they show; products.js only
  // supplies photos, videos and fallback text. Hidden models are left out.
  const editorial = new Map(PRODUCTS.map(p => [p.id, p]))
  const products = (state.rows || []).flatMap((row, index) => {
    const base = editorial.get(row.sku)
    const content = row.content
    if (content?.visible === false || (!base && !content)) return []
    const name = content?.name ?? base.name
    const variant = content ? content.variant : base.variant
    const title = variant ? name + ' — ' + variant : name
    const valid = row.currency === 'ARS' && Number.isSafeInteger(row.price_minor) && row.price_minor > 0
    // Never fall back to old static price/stock when commercial mode is active.
    const { price, status, ...rest } = base || {}
    // Files uploaded from the panel replace the repository photos/videos of that model.
    const files = content?.media ?? []
    const images = files.filter(file => file.kind === 'image').map(file => file.url)
    const videos = files.filter(file => file.kind === 'video').map(file => file.url)
    const stock = base?.assets ?? {}
    const assets = {
      ...(images.length ? { heroFront: images[0], lifestyle: images.slice(1) } : { ...stock, lifestyle: stock.lifestyle ?? [] }),
      videos: videos.length ? videos : [stock.productVideo, stock.lifestyleVideo].filter(Boolean)
    }
    return [{ ...rest, assets, id: row.sku, slug: row.sku, name, variant, title,
      category: content?.category ?? base.category,
      emotionalDescription: content?.description ?? base.emotionalDescription,
      technicalDescription: content?.specs ?? base.technicalDescription,
      whatsappText: 'Hola, quiero consultar por ' + title + '.',
      price: valid ? row.price_minor / 100 : null,
      soldOut: valid && row.stock_status === 'out_of_stock',
      status: valid ? (stockLabels[row.stock_status] || 'Stock sin confirmar') : 'Disponibilidad por confirmar',
      order: content?.sort_order ?? 10000 + index }]
  }).sort((a, b) => a.order - b.order)
  return { products, loading: !state.rows && !state.unavailable, unavailable: state.unavailable || (!!state.rows && products.some(p => p.price === null)) }
}
