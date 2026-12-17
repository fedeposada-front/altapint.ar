import { orderItems } from './orders.js'

const money = minor => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(minor / 100)
const escapeHtml = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char])

function emailEnabled(env) {
  return env.COMMERCE_EMAIL_ENABLED === '1' && typeof env.EMAIL_API_KEY === 'string' && env.EMAIL_API_KEY.length > 0 &&
    typeof env.EMAIL_FROM === 'string' && env.EMAIL_FROM.length > 0 && !/[\r\n]/.test(env.EMAIL_FROM)
}

function confirmationMessage(order, items, delivery) {
  const reference = order.id.slice(0, 8)
  const date = new Date().toLocaleDateString('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', day: 'numeric', month: 'long', year: 'numeric' })
  const lines = items.map(item => ({ text: `${item.title} × ${item.quantity}`, price: money(item.quantity * item.unit_price_minor) }))
  lines.push({ text: 'Envío', price: order.shipping_minor === 0 ? 'Gratis' : money(order.shipping_minor) })
  const where = order.fulfillment_method === 'delivery'
    ? `Entrega a domicilio: ${delivery.address}, ${delivery.area}.`
    : `${delivery.label}.`
  const help = 'Si tenés alguna duda o necesitás la factura con otros datos, respondé este email con tu número de pedido.'
  const text = [
    '¡Gracias por tu compra en ALTAPINT.AR!',
    `Comprobante de compra · Pedido #${reference} · ${date}`,
    'Recibimos tu pago y ya estamos preparando tu pedido.',
    '',
    ...lines.map(line => `${line.text}: ${line.price}`),
    `Total pagado: ${money(order.total_minor)}`,
    '',
    where, delivery.instructions,
    '',
    help,
    '',
    'ALTAPINT.AR · https://altapint.ar'
  ].join('\n')
  const row = (left, right, style = '') => `<tr><td style="padding:10px 0;border-top:1px solid #e5e5e5;${style}">${escapeHtml(left)}</td><td style="padding:10px 0;border-top:1px solid #e5e5e5;text-align:right;white-space:nowrap;${style}">${escapeHtml(right)}</td></tr>`
  const html = `<div style="background:#f5f5f5;padding:24px 12px"><div style="font-family:Arial,Helvetica,sans-serif;color:#111;max-width:34rem;margin:0 auto;background:#fff;padding:32px 28px">
<p style="margin:0 0 28px;font-size:13px;letter-spacing:.2em;font-weight:700">ALTAPINT.AR</p>
<p style="font-size:24px;line-height:1.25;margin:0 0 8px">¡Gracias por tu compra!</p>
<p style="margin:0 0 24px;color:#555;line-height:1.5">Recibimos tu pago y ya estamos preparando tu pedido.</p>
<p style="margin:0 0 4px;font-size:12px;letter-spacing:.08em;color:#777">COMPROBANTE DE COMPRA</p>
<p style="margin:0 0 12px;color:#333">Pedido <strong>#${escapeHtml(reference)}</strong> · ${escapeHtml(date)}</p>
<table style="width:100%;border-collapse:collapse;font-size:15px">${lines.map(line => row(line.text, line.price)).join('')}${row('Total pagado', money(order.total_minor), 'font-weight:700;border-top:2px solid #111;')}</table>
<p style="margin:28px 0 4px;font-size:12px;letter-spacing:.08em;color:#777">ENTREGA</p>
<p style="margin:0;color:#333;line-height:1.5">${escapeHtml(where)} ${escapeHtml(delivery.instructions)}</p>
<p style="margin:28px 0 0;color:#555;font-size:14px;line-height:1.5">${escapeHtml(help)}</p>
<p style="margin:28px 0 0;font-size:12px;color:#888">ALTAPINT.AR · Laprida 1933, CABA · <a href="https://altapint.ar" style="color:#888">altapint.ar</a></p>
</div></div>`
  return { subject: `Gracias por tu compra · Pedido #${reference} · ALTAPINT.AR`, text, html }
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
        ...(env.EMAIL_REPLY_TO && { reply_to: env.EMAIL_REPLY_TO }),
        ...(env.EMAIL_BCC && { bcc: [env.EMAIL_BCC] }), ...message })
    })
    if (!response.ok) throw new Error('email_provider_unavailable')
    return true
  } catch {
    await db.prepare('UPDATE commerce_orders SET confirmation_email_at = NULL WHERE id = ?').bind(order.id).run()
    return false
  }
}
