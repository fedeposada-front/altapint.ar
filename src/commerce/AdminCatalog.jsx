import { useEffect, useState } from 'react'
import { PRODUCTS } from '../data/products.js'

const editorial = new Map(PRODUCTS.map(p => [p.id,p]))
const endpoint = '/api/admin/catalog'
const control = 'ap-field'
const button = 'ap-button'

async function request(method = 'GET', value, signal) {
  const response = await fetch(endpoint, {
    method, signal, credentials: 'same-origin', redirect: 'error', cache: 'no-store',
    headers: { Accept: 'application/json', ...(value ? { 'Content-Type': 'application/json' } : {}) },
    ...(value ? { body: JSON.stringify(value) } : {})
  })
  if (response.status === 409) throw new Error('Los datos cambiaron. Actualizá el catálogo antes de volver a guardar.')
  if (response.status === 403) throw new Error('Acceso no autorizado. Volvé a ingresar por /admin.')
  if (!response.ok) throw new Error('No se pudo acceder al catálogo comercial.')
  return response.json()
}
function priceToMinor(value) {
  const match = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(value.trim())
  if (!match) return null
  const minor = Number(match[1]) * 100 + Number((match[2] || '').padEnd(2,'0'))
  return minor >= 1 && minor <= 99999999999 ? minor : null
}

function ProductRow({ row, onSave }) {
  const [price, setPrice] = useState((row.price_minor / 100).toFixed(2))
  const [stock, setStock] = useState(row.stock_on_hand === null ? '' : String(row.stock_on_hand))
  const [sales, setSales] = useState(row.sales_enabled === 1)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const p = editorial.get(row.sku)
  const minor = priceToMinor(price)
  const quantity = stock.trim() === '' ? null : /^\d{1,7}$/.test(stock.trim()) ? Number(stock) : NaN
  const invalid = minor === null || (quantity !== null && (!Number.isSafeInteger(quantity) || quantity > 1000000 || quantity < row.stock_reserved))
    || (quantity === null && (row.stock_reserved > 0 || sales))
  const changed = minor !== row.price_minor || quantity !== row.stock_on_hand || sales !== (row.sales_enabled === 1)
  async function submit(event) {
    event.preventDefault()
    if (invalid || !changed || saving) return
    setSaving(true); setMessage('')
    try {
      const data = await request('PATCH', { sku: row.sku, price_minor: minor, stock_on_hand: quantity, sales_enabled: sales ? 1 : 0, revision: row.revision })
      if (!data.product || data.product.sku !== row.sku) throw new Error('Respuesta inválida.')
      onSave(data.product)
    } catch (error) { setMessage(error.message || 'No se pudo guardar.') }
    finally { setSaving(false) }
  }
  return (
    <form onSubmit={submit} className="grid gap-4 border-b border-neutral-200 py-5 sm:grid-cols-[minmax(0,1fr)_160px_140px_auto_auto] sm:items-end">
      <div className="flex items-center gap-3">
        {p?.assets.heroFront && <img src={p.assets.heroFront} alt="" className="h-16 w-16 object-contain" />}
        <div><h2 className="font-medium">{p?.title || row.sku}</h2><p className="text-xs text-neutral-600">Reservadas: {row.stock_reserved} · Venta online {row.sales_enabled ? 'habilitada' : 'deshabilitada'}</p></div>
      </div>
      <label className="text-sm">Precio ARS<input className={control} value={price} onChange={e => setPrice(e.target.value)} inputMode="decimal" disabled={saving} /></label>
      <label className="text-sm">Stock real<input className={control} value={stock} onChange={e => setStock(e.target.value)} inputMode="numeric" placeholder="Sin confirmar" disabled={saving} /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sales} onChange={e => setSales(e.target.checked)} disabled={saving} />Venta online</label>
      <button className={button} disabled={invalid || !changed || saving}>{saving ? 'Guardando…' : 'Guardar'}</button>
      {invalid && <p className="text-sm text-red-700 sm:col-span-5">Revisá el precio y el stock. No puede ser menor que las unidades reservadas, y la venta online necesita stock confirmado.</p>}
      {message && <p role="alert" className="text-sm text-red-700 sm:col-span-5">{message}</p>}
    </form>
  )
}
export default function AdminCatalog() {
  const [rows, setRows] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reload, setReload] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setRows(null); setError(''); setNotice('')
    request('GET', undefined, controller.signal).then(data => {
      if (!Array.isArray(data.products)) throw new Error('Respuesta inválida.')
      if (!controller.signal.aborted) setRows(data.products)
    }).catch(e => { if (!controller.signal.aborted) setError(e.message || 'No se pudo cargar.') })
    return () => controller.abort()
  }, [reload])
  function saved(product) {
    setRows(current => current?.map(row => row.sku === product.sku ? product : row))
    setNotice('Cambios guardados: ' + (editorial.get(product.sku)?.title || product.sku))
  }
  return <main className="mx-auto max-w-5xl px-6 py-10 text-black">
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-xs uppercase tracking-widest">ALTAPINT.AR / Administración</p><h1 className="mt-2 text-3xl">Catálogo comercial</h1></div>
      <nav className="flex gap-4 text-sm"><a href="/admin/orders" className="underline">Pedidos</a><a href="/" className="underline">Ir a la tienda</a></nav>
    </header>
    <p className="mb-4 text-sm text-neutral-600">Cargá el inventario real y actualizá precios. Un stock vacío significa sin confirmar. La venta online de cada modelo se activa acá; los cobros dependen además de la configuración del sitio.</p>
    <button className={button} type="button" onClick={() => {
      if (window.confirm('Actualizar descartará los cambios sin guardar. ¿Continuar?')) setReload(n => n+1)
    }}>Actualizar catálogo</button>
    {notice && <p role="status" className="mt-4 text-sm">{notice}</p>}
    {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
    {!rows && !error && <p role="status" className="mt-6">Cargando catálogo…</p>}
    {rows?.length === 0 && <p className="mt-6">No hay productos en la base.</p>}
    {rows?.map(row => <ProductRow key={row.sku + ':' + row.revision} row={row} onSave={saved} />)}
  </main>
}
