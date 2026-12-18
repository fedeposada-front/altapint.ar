import { Lock, Minus, Plus, Trash2, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { CheckoutForm } from './Checkout.jsx'
import { commercialEnabled, editorialPreview } from './useCommercialCatalog.js'
import { whatsapp } from '../storefront/Product.jsx'

const storageKey = editorialPreview ? 'altapint-preview-cart-v1' : 'altapint-cart-v1'
const money = n => n === null ? 'A confirmar' : new Intl.NumberFormat('es-AR', { style:'currency', currency:'ARS' }).format(n / 100)
const labels = { unavailable:'No disponible', unknown_stock:'Stock por confirmar', insufficient_stock:'Sin unidades por ahora', reserved:'Otro comprador lo está pagando. Si no completa el pago, vuelve a estar disponible', sales_disabled:'Venta online aún no habilitada', available:'Disponible' }

export function useCart() {
  const [items,setItems] = useState(() => {
    if (!commercialEnabled) return []
    try {
      const raw = JSON.parse(localStorage.getItem(storageKey) || '[]')
      if (!Array.isArray(raw)) return []
      const seen = new Set()
      return raw.filter(i => i && typeof i.sku === 'string' && /^[a-z0-9-]{1,100}$/.test(i.sku) && Number.isInteger(i.quantity) && i.quantity >= 1 && i.quantity <= 10 && !seen.has(i.sku) && seen.add(i.sku)).slice(0,12).map(({sku,quantity}) => ({sku,quantity}))
    } catch { return [] }
  })
  useEffect(() => {
    if (commercialEnabled) { try { localStorage.setItem(storageKey,JSON.stringify(items)) } catch {} }
  },[items])
  function add(sku) {
    setItems(current => current.some(i => i.sku === sku)
      ? current.map(i => i.sku === sku ? { ...i, quantity: Math.min(10,i.quantity+1) } : i)
      : current.length < 12 ? [...current,{sku,quantity:1}] : current)
  }
  function change(sku,quantity) {
    setItems(current => quantity === 0 ? current.filter(i => i.sku !== sku)
      : current.map(i => i.sku === sku ? { ...i,quantity:Math.max(1,Math.min(10,quantity)) } : i))
  }
  return { items, add, change, count: items.reduce((sum,i) => sum+i.quantity,0) }
}
export default function Cart({ cart, products, onClose }) {
  const [state,setState] = useState({ key:'', quote:null, error:false })
  const [retry,setRetry] = useState(0)
  const [checkoutKey, setCheckoutKey] = useState(null)
  const [limited, setLimited] = useState([])
  const checkoutRef = useRef(null)
  const key = JSON.stringify(cart.items)
  useEffect(() => {
    if (!cart.items.length) return
    const controller = new AbortController()
    ;(async () => {
      try {
        const response = await fetch('/api/cart/quote', {
          method:'POST', credentials:'same-origin', signal:controller.signal,
          headers:{ 'Content-Type':'application/json',Accept:'application/json' },
          body:JSON.stringify({items:JSON.parse(key)})
        })
        if (!response.ok) throw new Error('quote_unavailable')
        const quote = await response.json()
        if (quote.currency !== 'ARS' || !Array.isArray(quote.lines)) throw new Error('quote_unavailable')
        if (!controller.signal.aborted) setState({key,quote,error:false})
      } catch { if (!controller.signal.aborted) setState({key,quote:null,error:true}) }
    })()
    return () => controller.abort()
  },[key,retry])
  const current = state.key === key ? state : { quote:null,error:false }
  const canReview = Number.isSafeInteger(current.quote?.subtotal_minor) && (editorialPreview || current.quote.checkout_available)
  const showCheckout = canReview && checkoutKey === key
  useEffect(() => {
    if (showCheckout) checkoutRef.current?.focus()
  }, [showCheckout])
  function requote() {
    setState({ key: '', quote: null, error: false })
    setRetry(n => n + 1)
  }
  const bySku = new Map((current.quote?.lines || []).map(l => [l.sku,l]))
  // Stock is never shown. If someone asks for more than we have, step back one unit at a time until it fits and say so.
  useEffect(() => {
    const over = cart.items.find(i => i.quantity > 1 && bySku.get(i.sku)?.status === 'insufficient_stock')
    if (!over) return
    cart.change(over.sku, over.quantity - 1)
    setLimited(list => list.includes(over.sku) ? list : [...list, over.sku])
  })
  return <section id="carrito" aria-label="Carrito" className="ap-shell ap-cart">
    <div className="mb-5 flex items-center justify-between"><h2 className="ap-display">Tu carrito.</h2><button type="button" className="ap-button" onClick={onClose} aria-label="Cerrar carrito"><X aria-hidden="true" size={16} /></button></div>
    {!cart.items.length && <p>Tu carrito está vacío.</p>}
    {cart.items.map(item => {
      const product = products.find(p => p.id === item.sku), line = bySku.get(item.sku)
      return <div key={item.sku} className="ap-cart-line">
        {product?.assets.heroFront && <img src={product.assets.heroFront} alt="" className="ap-cart-image" />}
        <div className="min-w-32 flex-1"><p>{product?.title || item.sku}</p><p className="text-xs text-neutral-600">{line ? labels[line.status] : 'Precio y stock por confirmar'}</p>
          {limited.includes(item.sku) && <p role="status" className="ap-notice">Volaron todos de la facha que tenían y te quedaste con el último. Aprovechá y llevátelo. Si querés más, <a className="ap-text-link" href={whatsapp('Hola, avisame cuando vuelva a entrar ' + (product?.title || item.sku) + '.')} target="_blank" rel="noreferrer">te avisamos cuando entren</a>.</p>}</div>
        <div className="flex items-center gap-3">
          <button type="button" className="ap-button" aria-label={'Quitar una unidad de ' + item.sku} disabled={item.quantity <= 1} onClick={() => cart.change(item.sku,item.quantity-1)}><Minus aria-hidden="true" size={16} /></button>
          <span>{item.quantity}</span>
          <button type="button" className="ap-button" aria-label={'Agregar una unidad de ' + item.sku} disabled={item.quantity >= 10} onClick={() => cart.change(item.sku,item.quantity+1)}><Plus aria-hidden="true" size={16} /></button>
          <button type="button" className="ap-text-link" aria-label={'Quitar ' + item.sku + ' del carrito'} onClick={() => cart.change(item.sku,0)}><Trash2 aria-hidden="true" size={16} /></button>
        </div>
        <p>{line ? money(line.line_total_minor) : 'A confirmar'}</p>
      </div>
    })}
    {!!cart.items.length && <div className="mt-6 space-y-3">
      {!current.quote && !current.error && <p role="status">Consultando precios y stock…</p>}
      {current.error && <p role="alert">No se pudo verificar el carrito. <button type="button" className="ap-text-link" onClick={requote}>Reintentar</button></p>}
      {current.quote && <p className="text-lg">Subtotal: {money(current.quote.subtotal_minor)}</p>}
      {canReview
        ? showCheckout
          ? <section className="ap-checkout" ref={checkoutRef} tabIndex={-1} aria-labelledby="checkout-heading">
              <CheckoutForm items={cart.items} subtotal={current.quote.subtotal_minor} onRequote={requote} />
            </section>
          : <button type="button" className="ap-button ap-button-primary" onClick={() => setCheckoutKey(key)}><Lock aria-hidden="true" size={16} /> Ir al checkout</button>
        : current.quote && <p className="text-sm text-neutral-600">Envío a confirmar. El carrito no reserva productos. La compra online todavía no está habilitada.</p>}
    </div>}
  </section>
}
