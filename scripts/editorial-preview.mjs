import { PRODUCTS } from '../src/data/products.js'
import { quoteCart } from '../server/commerce/orders.js'

const catalog = PRODUCTS.map(({ id, price }) => ({
  sku: id, currency: 'ARS', price_minor: Math.round(price * 100),
  stock_on_hand: null, stock_reserved: 0, sales_enabled: 0
}))
const db = {
  prepare: () => ({
    bind: (...skus) => ({
      all: async () => ({ success: true, results: catalog.filter(row => skus.includes(row.sku)) })
    })
  })
}

export function editorialPreview() {
  return {
    name: 'altapint-editorial-preview',
    configureServer(server) {
      server.middlewares.use('/api', async (request, response) => {
        function send(status, payload) {
          response.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' })
          response.end(JSON.stringify(payload))
        }

        if (request.method === 'GET' && request.url === '/catalog') {
          const products = catalog.map(({ sku, currency, price_minor }) => ({ sku, currency, price_minor, stock_status: 'unknown' }))
          return send(200, { products })
        }
        if (request.method === 'POST' && request.url === '/cart/quote') {
          try {
            const body = []
            let size = 0
            for await (const chunk of request.iterator({ destroyOnReturn: false })) {
              size += chunk.length
              if (size > 4096) {
                request.resume()
                return send(413, { error: 'invalid_cart' })
              }
              body.push(chunk)
            }
            const { items } = JSON.parse(Buffer.concat(body))
            const { reservable, ...quote } = await quoteCart(db, items)
            return send(200, { ...quote, checkout_available: false, shipping_minor: null })
          } catch {
            return send(400, { error: 'invalid_cart' })
          }
        }
        return send(503, { error: 'preview_only' })
      })
    }
  }
}
