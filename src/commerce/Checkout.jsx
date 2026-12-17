import { useEffect, useState } from 'react'
import { editorialPreview } from './useCommercialCatalog.js'

const attemptKey = 'altapint-checkout-attempt'
const validCode = value => typeof value === 'string' && /^[0-9a-f]{64}$/.test(value)
const randomCode = () => Array.from(crypto.getRandomValues(new Uint8Array(32)), byte => byte.toString(16).padStart(2, '0')).join('')
const mercadoPagoUrl = value => {
  try { return new URL(value).origin === 'https://www.mercadopago.com.ar' ? value : null } catch { return null }
}
const money = minor => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(minor / 100)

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
      window.location.assign(mercadoPagoUrl(order.checkout_url) ?? '/pedido')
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
    {option && !editorialPreview && <p>Total con entrega: {money(subtotal + option.fee_minor)}. Pagás en Mercado Pago con tarjeta, transferencia o efectivo.</p>}
    <p className="ap-muted text-sm">Usamos tu email solo para avisarte de este pedido.</p>
    <button className="ap-button ap-button-primary" disabled={busy || !option}>{editorialPreview ? "Simular confirmación" : (option ? `Ir a pagar · ${money(subtotal + option.fee_minor)}` : "Ir a pagar")}</button>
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
  pending: 'Pago pendiente. Si pagás en efectivo, tenés 3 días con el código de Mercado Pago.',
  paid: 'Pago confirmado.',
  canceled: 'Pago cancelado o vencido.', review: 'El pago requiere revisión. Te vamos a contactar.'
}
const fulfillment = { unfulfilled: 'Sin preparar', processing: 'En preparación', fulfilled: 'Entregado o despachado', canceled: 'Cancelado' }
const when = value => new Date(value.replace(' ', 'T') + 'Z').toLocaleString('es-AR', { dateStyle: 'short', timeStyle: 'short' })

export default function OrderTracking() {
  const [code, setCode] = useState(() => readAttempt()?.tracking_token ?? '')
  const [order, setOrder] = useState(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [copied, setCopied] = useState(false)
  const [ask, setAsk] = useState('')
  async function lookup(token, method = 'GET', quiet = false) {
    if (!quiet) { setBusy(true); setOrder(null) }
    setError('')
    setAsk('')
    try {
      setOrder(await checkoutRequest({ method, token }))
    } catch (failure) {
      setError(failure.message === 'not_found' ? 'No encontramos un pedido para ese código.' : 'El seguimiento no está disponible por el momento.')
    } finally { setBusy(false) }
  }
  useEffect(() => {
    const token = readAttempt()?.tracking_token
    if (token) void lookup(token)
  }, [])
  // Returning from Mercado Pago can precede the payment notice by a few seconds.
  useEffect(() => {
    if (!['reserved', 'pending'].includes(order?.payment_state) || order.checkout_url) return
    const timer = setTimeout(() => void lookup(code, 'GET', true), 5000)
    return () => clearTimeout(timer)
  }, [order])
  const ownCode = readAttempt()?.tracking_token === code
  const paid = order?.payment_state === 'paid'
  async function copy() {
    try { await navigator.clipboard.writeText(code); setCopied(true) } catch { setError('No se pudo copiar. Seleccioná el código y copialo a mano.') }
  }
  return <main className="ap-shell max-w-xl space-y-5 py-10">
    <a href="/" className="ap-text-link">Volver a la tienda</a>
    <h1 className="text-2xl">{paid ? '¡Pedido confirmado!' : 'Seguí tu pedido'}</h1>
    {paid && <p>Recibimos tu pago. Te enviamos el resumen por email; si no lo ves, revisá spam o escribinos. Acá vas a ver cada novedad de la preparación y el envío.</p>}
    {!order && !busy && <form className="space-y-3" onSubmit={event => { event.preventDefault(); void lookup(code.trim()) }}>
      <label className="block">Código privado de seguimiento<input className="ap-field" autoComplete="off" spellCheck={false} value={code} onChange={event => setCode(event.target.value)} maxLength={64} required /></label>
      <button className="ap-button" disabled={!validCode(code)}>Consultar estado</button>
    </form>}
    {error && <p role="alert">{error}</p>}
    {busy && <p role="status">Consultando pedido…</p>}
    {order && <section className="space-y-3" aria-label="Estado del pedido" aria-live="polite">
      <p className="ap-notice">{payment[order.payment_state]}</p>
      {order.checkout_url && <a className="ap-button ap-button-primary" href={order.checkout_url} referrerPolicy="no-referrer">Continuar a Mercado Pago</a>}
      <p>Entrega: {fulfillment[order.fulfillment_state]}</p>
      {order.tracking_code && <p className="break-words">{order.carrier}: {order.tracking_code}</p>}
      <p>Total: {money(order.total_minor)}</p>
      <div className="space-y-2">
        <p>Tu código privado de seguimiento. Guardalo: es la única forma de volver a ver este pedido desde otro dispositivo.</p>
        <code className="block break-all text-sm">{code}</code>
        <button className="ap-button" type="button" onClick={copy}>{copied ? 'Código copiado' : 'Copiar código'}</button>
      </div>
      {!!order.events?.length && <details>
        <summary>Actualizaciones del pedido</summary>
        <ul className="mt-2 space-y-1">
          {order.events.map((event, index) => <li key={index}>
            {when(event.created_at)} · {event.kind === 'payment' ? payment[event.payment_state] :
              event.return_state === 'open' ? 'Devolución solicitada.' :
              event.return_state === 'closed' ? 'Solicitud cerrada.' : fulfillment[event.fulfillment_state]}
          </li>)}
        </ul>
      </details>}
      {order.return_state === 'open' && <p>Solicitud de devolución recibida.</p>}
      {order.return_state === 'closed' && <p>Solicitud de devolución cerrada.</p>}
      {['paid', 'canceled'].includes(order.payment_state) && ownCode && (ask === 'new'
        ? <p role="alert">¿Ya guardaste el código? Después de volver a comprar no vas a poder verlo desde este navegador.{' '}
            <button className="ap-text-link" type="button" onClick={() => { sessionStorage.removeItem(attemptKey); window.location.assign('/') }}>Sí, volver a la tienda</button>{' '}
            <button className="ap-text-link" type="button" onClick={() => setAsk('')}>Cancelar</button></p>
        : <button className="ap-button" type="button" onClick={() => setAsk('new')}>Volver a comprar</button>)}
      {paid && order.return_state === 'none' && (ask === 'return'
        ? <p role="alert">¿Querés solicitar la devolución de este pedido?{' '}
            <button className="ap-text-link" type="button" onClick={() => void lookup(code, 'POST')}>Sí, solicitarla</button>{' '}
            <button className="ap-text-link" type="button" onClick={() => setAsk('')}>Cancelar</button></p>
        : <button className="ap-button" type="button" onClick={() => setAsk('return')}>Solicitar devolución</button>)}
    </section>}
  </main>
}
