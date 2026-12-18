import { CheckCircle2, Check, Clock, Copy, CreditCard, Lock, MessageCircle, Package, Search, Truck, Undo2, XCircle } from 'lucide-react'
import { useEffect, useState } from 'react'
import { contactEmail } from '../Legal.jsx'
import { whatsapp } from '../storefront/Product.jsx'
import { editorialPreview } from './useCommercialCatalog.js'

const attemptKey = 'altapint-checkout-attempt'
const validCode = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)
const randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('')
const money = minor => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', minimumFractionDigits: 0 }).format(minor / 100)
const mercadoPagoOrigin = 'https://www.mercadopago.com.ar/'
// The server stores UTC as "YYYY-MM-DD HH:MM:SS". Show it in Buenos Aires time.
function localTime(value) {
  const date = new Date(String(value).replace(' ', 'T') + 'Z')
  return Number.isNaN(date.getTime()) ? value : date.toLocaleString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', dateStyle: 'short', timeStyle: 'short' })
}

function readAttempt() {
  try {
    const attempt = JSON.parse(sessionStorage.getItem(attemptKey))
    if (validCode(attempt?.idempotency_key) && validCode(attempt?.tracking_token)) return attempt
  } catch {}
  return null
}

async function checkoutRequest({ method = 'GET', token, body, signal } = {}) {
  const response = await fetch('/api/checkout', {
    method, signal, cache: 'no-store', redirect: 'error',
    headers: {
      Accept: 'application/json',
      ...(token && { Authorization: 'Bearer ' + token }),
      ...(body && { 'Content-Type': 'application/json' })
    },
    body: body && JSON.stringify(body)
  })
  const value = await response.json()
  if (!response.ok) throw new Error(value.error)
  return value
}

const stockChangedMessage = 'Cambió el precio o la disponibilidad, por ejemplo si otra persona se llevó o está pagando la última unidad. Volvé a cotizar para ver el estado actual.'
const previewOptions = [{
  id: 'preview-pickup', method: 'pickup', label: 'Retiro de ejemplo',
  instructions: 'Modalidad ilustrativa. Las condiciones de entrega todavía están por confirmar.'
}]

export function CheckoutForm({ items, subtotal, onRequote }) {
  const [options, setOptions] = useState(editorialPreview ? previewOptions : [])
  const [optionsLoading, setOptionsLoading] = useState(!editorialPreview)
  const [complete, setComplete] = useState(false)
  const [optionId, setOptionId] = useState('')
  const [attempt, setAttempt] = useState(() => editorialPreview ? null : readAttempt())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const option = options.find(value => value.id === optionId)

  useEffect(() => {
    if (editorialPreview) return
    const controller = new AbortController()
    checkoutRequest({ signal: controller.signal }).then(({ options }) => {
      if (Array.isArray(options)) setOptions(options)
    }).catch(() => {}).finally(() => {
      if (!controller.signal.aborted) setOptionsLoading(false)
    })
    return () => controller.abort()
  }, [])

  async function submit(event) {
    event.preventDefault()
    if (!option || busy) return
    if (editorialPreview) {
      setComplete(true)
      return
    }
    let current = attempt
    setBusy(true)
    setError('')
    try {
      if (!current) {
        current = { idempotency_key: randomCode(), tracking_token: randomCode() }
        sessionStorage.setItem(attemptKey, JSON.stringify(current))
        setAttempt(current)
      }
      const data = new FormData(event.currentTarget)
      const order = await checkoutRequest({ method: 'POST', body: {
        ...current, items, option: option.id,
        expected_subtotal_minor: subtotal, expected_shipping_minor: option.fee_minor,
        email: data.get('email'), address: data.get('address'), area: data.get('area')
      } })
      window.location.assign(typeof order?.checkout_url === 'string' && order.checkout_url.startsWith(mercadoPagoOrigin) ? order.checkout_url : '/pedido')
    } catch (failure) {
      const messages = {
        invalid_delivery: 'Revisá la zona y el domicilio para esta opción de envío.',
        invalid_order: 'Revisá los datos de compra e intentá nuevamente.',
        stock_or_price_changed: stockChangedMessage,
        idempotency_conflict: 'Ya hay un intento con otros datos. Consultá el pedido existente antes de volver a comprar.',
        checkout_limit: 'Alcanzaste el límite de intentos. Volvé a intentar en unos minutos.'
      }
      setError(messages[failure.message] ?? 'No se pudo confirmar el pedido. Consultá el seguimiento antes de volver a intentar.')
    } finally { setBusy(false) }
  }

  if (optionsLoading) return <p role="status" id="checkout-heading">Consultando opciones de entrega…</p>
  if (!options.length) return <p id="checkout-heading">La compra online todavía no está habilitada.</p>
  return <form className="max-w-md space-y-3" onSubmit={submit}>
    <h3 className="ap-checkout-title" id="checkout-heading">Datos de compra</h3>
    {editorialPreview && <p className="ap-muted">Demostración sin datos personales, reserva ni pago.</p>}
    <label className="block">Entrega<select className="ap-field" required value={optionId} onChange={event => setOptionId(event.target.value)}>
      <option value="">Elegí una opción</option>
      {options.map(value => <option key={value.id} value={value.id}>{value.label}{!editorialPreview && ' · ' + money(value.fee_minor)}</option>)}
    </select></label>
    {option && <p>{option.instructions}</p>}
    <label className="block">Correo electrónico<input className="ap-field" type="email" name="email" autoComplete={editorialPreview ? "off" : "email"} defaultValue={editorialPreview ? "cliente@example.invalid" : undefined} readOnly={editorialPreview} maxLength={254} required /></label>
    {option?.method === 'delivery' && <>
      <label className="block">Barrio o localidad<select className="ap-field" name="area" required defaultValue="">
        <option value="" disabled>Elegí tu barrio o localidad</option>
        {[...option.areas].sort((a, b) => a.localeCompare(b, 'es')).map(area => <option key={area} value={area}>{area}</option>)}
      </select></label>
      <label className="block">Domicilio completo<input className="ap-field" name="address" autoComplete="street-address" maxLength={250} required /></label>
    </>}
    {option && !editorialPreview && <p>Total con entrega: {money(subtotal + option.fee_minor)}. Pagás en Mercado Pago.</p>}
    <button className="ap-button ap-button-primary" disabled={busy || !option}>{editorialPreview ? "Simular confirmación" : <><Lock aria-hidden="true" size={16} /> {busy ? 'Preparando el pago…' : option ? 'Ir a pagar · ' + money(subtotal + option.fee_minor) : 'Ir a pagar'}</>}</button>
    {editorialPreview && complete && <p role="status">Demostración finalizada. No se creó un pedido ni se inició un pago.</p>}
    {attempt && <a className="ap-text-link block" href="/pedido">Consultar el pedido</a>}
    {error && <p role="alert">{error}{error === stockChangedMessage && <> <button type="button" className="ap-text-link" onClick={() => {
      setError('')
      onRequote()
    }}>Volver a cotizar</button></>}</p>}
  </form>
}

const payment = {
  reserved: 'Estamos verificando el inicio del pago.',
  pending: 'Pago pendiente.', paid: 'Pago confirmado.',
  canceled: 'Pago cancelado o vencido.', review: 'El pago requiere revisión.'
}
const statusTitle = {
  reserved: 'Estamos verificando tu pago', pending: 'Esperando tu pago', paid: '¡Gracias! Tu pago está confirmado.',
  canceled: 'El pago no se completó', review: 'Estamos revisando tu pago'
}
const statusText = {
  reserved: 'Esta pantalla se actualiza sola. No hace falta que hagas nada.',
  pending: 'Si pagás en efectivo (Rapipago o Pago Fácil), tenés 3 días con el código de pago. Esta pantalla se actualiza sola cuando lo recibimos.',
  paid: 'Ya reservamos tu pedido y lo estamos preparando. Te escribimos con las novedades del envío.',
  canceled: 'No se hizo ningún cobro. Podés volver a la tienda e intentar de nuevo.',
  review: 'Mercado Pago está validando el pago. Te escribimos apenas tengamos novedades.'
}
const fulfillment = { unfulfilled: 'Sin preparar', processing: 'En preparación', fulfilled: 'Entregado o despachado', canceled: 'Cancelado' }

export default function OrderTracking() {
  const [code, setCode] = useState(() => readAttempt()?.tracking_token ?? '')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [confirming, setConfirming] = useState('')
  async function lookup(token, method = 'GET', silent = false) {
    if (!silent) { setBusy(true); setOrder(null); setError('') }
    try {
      const result = await checkoutRequest({ method, token })
      setOrder(result)
    } catch (failure) {
      if (!silent) setError(failure.message === 'not_found' ? 'No encontramos un pedido para ese código.' : 'El seguimiento no está disponible por el momento.')
    } finally { if (!silent) setBusy(false) }
  }
  useEffect(() => {
    const token = readAttempt()?.tracking_token
    if (token) void lookup(token)
  }, [])
  const waiting = ['reserved', 'pending'].includes(order?.payment_state)
  useEffect(() => {
    if (!waiting || !validCode(code)) return
    const timer = setInterval(() => void lookup(code, 'GET', true), 5000)
    return () => clearInterval(timer)
  }, [waiting, code])
  const copyCode = () => navigator.clipboard?.writeText(code).then(() => { setCopied(true); setTimeout(() => setCopied(false), 2000) })
  return <main className="ap-shell max-w-xl space-y-5 py-10">
    <a href="/" className="ap-brand" aria-label="altapint.ar — volver a la tienda"><img src="/logo.png" alt="altapint.ar" width="900" height="172" /></a>
    <h1 className="text-2xl">{order?.payment_state === 'paid' ? 'Tu pedido' : 'Seguí tu pedido'}</h1>
    {!order && <form className="space-y-3" onSubmit={event => { event.preventDefault(); void lookup(code.trim()) }}>
      <label className="block">Código privado de seguimiento<input className="ap-field" autoComplete="off" spellCheck={false} value={code} onChange={event => { setOrder(null); setCode(event.target.value) }} maxLength={64} disabled={busy} required /></label>
      <button className="ap-button" disabled={busy || !validCode(code)}><Search aria-hidden="true" size={16} /> Consultar estado</button>
    </form>}
    {error && <p role="alert">{error}</p>}
    {busy && <p role="status">Consultando pedido…</p>}
    {order && <section className="space-y-3" aria-label="Estado del pedido" aria-live="polite">
      <div className={'ap-status ap-status-' + order.payment_state}>
        {order.payment_state === 'paid' ? <CheckCircle2 aria-hidden="true" size={32} /> : ['canceled', 'review'].includes(order.payment_state) ? <XCircle aria-hidden="true" size={32} /> : <Clock aria-hidden="true" size={32} />}
        <div>
          <p className="ap-status-title">{statusTitle[order.payment_state]}</p>
          <p>{statusText[order.payment_state]}</p>
        </div>
      </div>
      {order.payment_state === 'paid' && <p className="flex items-center gap-2">{order.fulfillment_state === 'fulfilled' ? <Truck aria-hidden="true" size={18} /> : <Package aria-hidden="true" size={18} />}{fulfillment[order.fulfillment_state]}</p>}
      <div className="ap-code">
        <p className="ap-eyebrow">{order.reference ? 'Pedido #' + order.reference : 'Tu código de seguimiento'}</p>
        <p className="ap-muted text-sm">Guardá el código de seguimiento para ver tu pedido desde otro dispositivo.</p>
        <button type="button" className="ap-text-link" onClick={copyCode}>{copied ? <Check aria-hidden="true" size={16} /> : <Copy aria-hidden="true" size={16} />} {copied ? 'Copiado' : 'Copiar código de seguimiento'}</button>
        <details><summary className="ap-text-link">Ver código</summary><p className="break-all text-sm">{code}</p></details>
      </div>
      {order.tracking_code && <p className="break-words">{order.carrier}: {order.tracking_code}</p>}
      <p>Total: {money(order.total_minor)}</p>
      <p className="flex flex-wrap items-center gap-4"><a className="ap-text-link" href={whatsapp('Hola, consulto por mi pedido. Código: ' + code.slice(0, 8))} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" size={16} /> WhatsApp</a><a className="ap-text-link" href={'mailto:' + contactEmail}>{contactEmail}</a></p>
      {!!order.events?.length && <details>
        <summary>Actualizaciones del pedido</summary>
        <ul className="mt-2 space-y-1">
          {order.events.map((event, index) => <li key={index}>
            {localTime(event.created_at)} · {event.kind === 'payment' ? payment[event.payment_state] :
              event.return_state === 'open' ? 'Devolución solicitada.' :
              event.return_state === 'closed' ? 'Solicitud cerrada.' : fulfillment[event.fulfillment_state]}
          </li>)}
        </ul>
      </details>}
      {order.checkout_url && <a className="ap-button ap-button-primary" href={order.checkout_url} referrerPolicy="no-referrer"><CreditCard aria-hidden="true" size={16} /> Continuar a Mercado Pago</a>}
      {order.return_state === 'open' && <p>Solicitud de devolución recibida.</p>}
      {order.return_state === 'closed' && <p>Solicitud de devolución cerrada.</p>}
      <div className="flex flex-wrap items-center gap-3">
        {confirming === 'new' && <p role="alert" className="w-full">¿Guardaste el código de seguimiento?</p>}
        {confirming === 'return' && <p role="alert" className="w-full">¿Querés solicitar la devolución de este pedido?</p>}
        {confirming
          ? <>
              <button className="ap-button" type="button" onClick={() => {
                if (confirming === 'new') { sessionStorage.removeItem(attemptKey); window.location.assign('/') }
                else { setConfirming(''); void lookup(code, 'POST') }
              }}>{confirming === 'new' ? 'Sí, volver a la tienda' : 'Sí, solicitar'}</button>
              <button className="ap-text-link" type="button" onClick={() => setConfirming('')}>Cancelar</button>
            </>
          : <>
              {['paid', 'canceled'].includes(order.payment_state) && readAttempt()?.tracking_token === code
                ? <button className="ap-button" type="button" onClick={() => setConfirming('new')}>Volver a comprar</button>
                : <a className="ap-button" href="/">Volver a la tienda</a>}
              {order.payment_state === 'paid' && order.return_state === 'none' &&
                <button className="ap-button" type="button" onClick={() => setConfirming('return')}><Undo2 aria-hidden="true" size={16} /> Solicitar devolución</button>}
            </>}
      </div>
    </section>}
  </main>
}
