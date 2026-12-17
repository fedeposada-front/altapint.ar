import { orderItems } from './orders.js'

const money = minor => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(minor / 100)
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

function emailEnabled(env) {
  return env.COMMERCE_EMAIL_ENABLED === '1' && typeof env.EMAIL_API_KEY === 'string' && env.EMAIL_API_KEY.length > 0 &&
    typeof env.EMAIL_FROM === 'string' && env.EMAIL_FROM.length > 0 && !/[\r\n]/.test(env.EMAIL_FROM)
}

function confirmationMessage(order, items, delivery) {
  const reference = order.id.slice(0, 8)
  const lines = items.map(item => ({ text: `${item.title} × ${item.quantity}`, price: money(item.quantity * item.unit_price_minor) }))
  lines.push({ text: 'Envío', price: money(order.shipping_minor) })
  const where = order.fulfillment_method === 'delivery'
    ? `Entrega a domicilio: ${delivery.address}, ${delivery.area}.`
    : `${delivery.label}.`
  const text = [
    '¡Gracias por tu compra en ALTAPINT.AR!',
    `Recibimos tu pago. Pedido #${reference}.`,
    '',
    ...lines.map(line => `${line.text}: ${line.price}`),
    `Total: ${money(order.total_minor)}`,
    '',
    where, delivery.instructions,
    '',
    'El enlace para seguir tu pedido está en la pantalla que viste al terminar el pago. Si lo perdiste o tenés dudas, respondé este email con el número de pedido.'
  ].join('\n')
  const html = `<div style="font-family:Arial,Helvetica,sans-serif;color:#111;max-width:32rem;margin:0 auto;padding:1.5rem">
<p style="font-size:1.25rem;margin:0 0 .25rem">¡Gracias por tu compra!</p>
<p style="margin:0 0 1.25rem;color:#555">Recibimos tu pago. Pedido <strong>#${escapeHtml(reference)}</strong></p>
<table style="width:100%;border-collapse:collapse">${lines.map(line => `<tr><td style="padding:.4rem 0;border-top:1px solid #ddd">${escapeHtml(line.text)}</td><td style="padding:.4rem 0;border-top:1px solid #ddd;text-align:right">${escapeHtml(line.price)}</td></tr>`).join('')}
<tr><td style="padding:.6rem 0;border-top:1px solid #111"><strong>Total</strong></td><td style="padding:.6rem 0;border-top:1px solid #111;text-align:right"><strong>${escapeHtml(money(order.total_minor))}</strong></td></tr></table>
<p style="margin:1.25rem 0 .25rem"><strong>Entrega</strong></p>
<p style="margin:0;color:#333">${escapeHtml(where)} ${escapeHtml(delivery.instructions)}</p>
<p style="margin:1.25rem 0 0;color:#555;font-size:.9rem">El enlace para seguir tu pedido está en la pantalla que viste al terminar el pago. Si lo perdiste o tenés dudas, respondé este email con el número de pedido.</p>
<p style="margin:1.5rem 0 0;font-size:.85rem;color:#777">ALTAPINT.AR</p></div>`
  return { subject: `Recibimos tu pago · Pedido #${reference} · ALTAPINT.AR`, text, html }
}

// The paid order claims its email before sending, so concurrent signals cannot send twice.
// A failed send releases the claim; the next payment signal or tracking visit retries.
export async function sendOrderConfirmation(db, env, orderId) {
  if (!emailEnabled(env)) return false
  const order = await db.prepare(`UPDATE commerce_orders SET confirmation_email_at = CURRENT_TIMESTAMP
    WHERE id = ? AND payment_state = 'paid' AND confirmation_email_at IS NULL
    RETURNING id,total_minor,shipping_minor,fulfillment_method,fulfillment_snapshot`).bind(orderId).first()
  if (!order) return false
  try {
    const delivery = JSON.parse(order.fulfillment_snapshot)
    const message = confirmationMessage(order, await orderItems(db, order.id), delivery)
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(10000),
      headers: { Authorization: 'Bearer ' + env.EMAIL_API_KEY, 'Content-Type': 'application/json',
        'Idempotency-Key': 'order-confirmation-' + order.id },
      body: JSON.stringify({ from: env.EMAIL_FROM, to: [delivery.email],
        ...(env.EMAIL_REPLY_TO && { reply_to: env.EMAIL_REPLY_TO }), ...message })
    })
    if (!response.ok) throw new Error('email_provider_unavailable')
    return true
  } catch {
    await db.prepare('UPDATE commerce_orders SET confirmation_email_at = NULL WHERE id = ?').bind(order.id).run()
    return false
  }
}
