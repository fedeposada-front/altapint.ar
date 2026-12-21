import { useEffect, useState } from 'react'
import { PRODUCTS } from '../data/products.js'

const editorial = new Map(PRODUCTS.map(p => [p.id,p]))
const endpoint = '/api/admin/catalog'
const contentEndpoint = endpoint + '/content'
const mediaEndpoint = endpoint + '/media'
const control = 'ap-field'
const button = 'ap-button'

const messages = {
  content_conflict: 'Los datos cambiaron. Actualizá el catálogo antes de volver a guardar.',
  forbidden: 'Acceso no autorizado. Volvé a ingresar por /admin.',
  sku_exists: 'Ya hay un modelo con ese nombre y variante.',
  catalog_full: 'El catálogo llegó al tope de 100 modelos.',
  invalid_request: 'Revisá los campos: respetá los largos y no uses los símbolos < >.',
  media_unavailable: 'Las fotos y los videos todavía no están disponibles.',
  file_too_large: 'El archivo pesa demasiado: fotos hasta 2 MB y videos hasta 8 MB.',
  invalid_file: 'El archivo no es válido: las fotos se convierten a WebP y los videos tienen que ser MP4.',
  media_full: 'Cada modelo admite hasta 30 archivos.',
  storage_full: 'El almacenamiento de fotos y videos está lleno. Borrá archivos que no uses.'
}
async function request(method = 'GET', value, signal, path = endpoint) {
  const response = await fetch(path, {
    method, signal, credentials: 'same-origin', redirect: 'error', cache: 'no-store',
    headers: { Accept: 'application/json', ...(value && !(value instanceof Blob) ? { 'Content-Type': 'application/json' } : {}) },
    ...(value ? { body: value instanceof Blob ? value : JSON.stringify(value) } : {})
  })
  if (!response.ok) {
    const { error } = await response.json().catch(() => ({}))
    throw new Error(messages[error] || (response.status === 409 ? messages.content_conflict : response.status === 403 ? messages.forbidden : 'No se pudo acceder al catálogo comercial.'))
  }
  return response.json()
}
function priceToMinor(value) {
  const match = /^(\d{1,9})(?:[.,](\d{1,2}))?$/.exec(value.trim())
  if (!match) return null
  const minor = Number(match[1]) * 100 + Number((match[2] || '').padEnd(2,'0'))
  return minor >= 1 && minor <= 99999999999 ? minor : null
}

const categories = [['anteojos-de-sol', 'Anteojos de sol'], ['armazones', 'Armazones']]
const toForm = (content, sortOrder = '') => ({
  name: content?.name ?? '', variant: content?.variant ?? '', category: content?.category ?? 'anteojos-de-sol',
  description: content?.description ?? '', specs: (content?.specs ?? []).join('\n'),
  sortOrder: content ? String(content.sort_order) : String(sortOrder), visible: content?.visible ?? false
})
// Same limits as the server (docs/V2-COMMERCE-FOUNDATION.md); the server is the final judge.
function toContent(form) {
  const name = form.name.trim(), variant = form.variant.trim(), description = form.description.trim()
  const specs = form.specs.split('\n').map(line => line.trim()).filter(Boolean)
  const sortOrder = /^\d{1,4}$/.test(form.sortOrder.trim()) ? Number(form.sortOrder) : NaN
  const valid = name.length >= 1 && name.length <= 60 && variant.length <= 60 && description.length <= 2000
    && specs.length <= 30 && specs.every(line => line.length <= 200) && Number.isInteger(sortOrder)
    && !/[<>]/.test([name, variant, description, ...specs].join(''))
  return valid ? { name, variant, category: form.category, description, specs, sort_order: sortOrder } : null
}
const contentTitle = content => content && (content.variant ? content.name + ' — ' + content.variant : content.name)

function ContentFields({ form, setForm, disabled }) {
  const set = key => event => setForm(current => ({ ...current, [key]: event.target.value }))
  return <div className="grid gap-4 sm:grid-cols-2">
    <label className="block text-sm">Nombre<input className={control + ' mt-1'} value={form.name} onChange={set('name')} maxLength={60} disabled={disabled} /></label>
    <label className="block text-sm">Variante o color<input className={control + ' mt-1'} value={form.variant} onChange={set('variant')} maxLength={60} disabled={disabled} /></label>
    <label className="block text-sm">Categoría<select className={control + ' mt-1'} value={form.category} onChange={set('category')} disabled={disabled}>{categories.map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
    <label className="block text-sm">Orden en la tienda (menor = primero)<input className={control + ' mt-1'} value={form.sortOrder} onChange={set('sortOrder')} inputMode="numeric" disabled={disabled} /></label>
    <label className="block text-sm sm:col-span-2">Descripción (el carácter del modelo)<textarea className={control + ' mt-1'} rows={7} value={form.description} onChange={set('description')} maxLength={2000} disabled={disabled} /></label>
    <label className="block text-sm sm:col-span-2">Especificaciones técnicas (una por línea)<textarea className={control + ' mt-1'} rows={8} value={form.specs} onChange={set('specs')} disabled={disabled} /></label>
  </div>
}

function ContentEditor({ sku, entry, onSave }) {
  const [form, setForm] = useState(() => toForm(entry.content))
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const content = toContent(form)
  const changed = JSON.stringify(form) !== JSON.stringify(toForm(entry.content))
  async function submit(event) {
    event.preventDefault()
    if (!content || !changed || saving) return
    setSaving(true); setMessage('')
    try {
      const data = await request('PUT', { sku, revision: entry.revision, ...content, visible: form.visible }, undefined, contentEndpoint)
      if (!data.product || data.product.sku !== sku) throw new Error('Respuesta inválida.')
      onSave(data.product)
    } catch (error) { setMessage(error.message || 'No se pudo guardar.') }
    finally { setSaving(false) }
  }
  return <details className="pb-5">
    <summary className="text-sm underline">Editar contenido</summary>
    <form onSubmit={submit} className="mt-4 grid gap-4">
      <ContentFields form={form} setForm={setForm} disabled={saving} />
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.visible} onChange={e => setForm(current => ({ ...current, visible: e.target.checked }))} disabled={saving} />Visible en la tienda (si lo destildás, se oculta y no se puede comprar)</label>
      <div><button className={button} disabled={!content || !changed || saving}>{saving ? 'Guardando…' : 'Guardar contenido'}</button></div>
      {!content && <p className="text-sm text-red-700">Revisá los campos: el nombre es obligatorio, el orden es un número y no se permiten los símbolos &lt; &gt;.</p>}
      {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
    </form>
  </details>
}

// Photos are cropped to the brand's 9:16 and saved as WebP in the browser, so the server only stores them.
async function toWebp(file) {
  const bitmap = await createImageBitmap(file).catch(() => { throw new Error('No se pudo leer la foto. Usá JPG, PNG o WebP.') })
  const ratio = 9 / 16
  let sx = 0, sy = 0, sw = bitmap.width, sh = bitmap.height
  if (Math.abs(sw / sh - ratio) / ratio > 0.03) {
    if (sw / sh > ratio) { const w = Math.round(sh * ratio); sx = Math.round((sw - w) / 2); sw = w }
    else { const h = Math.round(sw / ratio); sy = Math.round((sh - h) / 2); sh = h }
  }
  const scale = Math.min(1, 941 / sw)
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(sw * scale); canvas.height = Math.round(sh * scale)
  canvas.getContext('2d').drawImage(bitmap, sx, sy, sw, sh, 0, 0, canvas.width, canvas.height)
  for (const quality of [0.86, 0.75, 0.6, 0.45]) {
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/webp', quality))
    if (!blob || blob.type !== 'image/webp') throw new Error('Este navegador no puede convertir fotos a WebP. Usá Chrome.')
    if (blob.size <= 2 * 1024 * 1024) return blob
  }
  throw new Error('La foto sigue pesando más de 2 MB después de achicarla.')
}

function MediaEditor({ sku, items, setMedia }) {
  const [busy, setBusy] = useState('')
  const [message, setMessage] = useState('')
  const [confirming, setConfirming] = useState('')
  async function add(event, kind) {
    const files = [...event.target.files]
    event.target.value = ''
    setMessage('')
    for (const [index, file] of files.entries()) {
      setBusy((kind === 'image' ? 'Subiendo foto ' : 'Subiendo video ') + (index + 1) + ' de ' + files.length + '…')
      try {
        if (kind === 'video' && (file.type !== 'video/mp4' || file.size > 8 * 1024 * 1024)) throw new Error('El video tiene que ser MP4 y pesar hasta 8 MB.')
        const body = kind === 'image' ? await toWebp(file) : file
        const data = await request('POST', body, undefined, mediaEndpoint + '?sku=' + encodeURIComponent(sku) + '&kind=' + kind)
        if (!data.media?.id) throw new Error('Respuesta inválida.')
        setMedia(list => [...list, data.media])
      } catch (error) { setMessage(file.name + ': ' + (error.message || 'No se pudo subir.')); break }
    }
    setBusy('')
  }
  async function move(index, step) {
    const a = items[index], b = items[index + step]
    if (!b || busy) return
    setBusy('Guardando orden…'); setMessage('')
    try {
      const first = await request('PATCH', { id: a.id, sort_order: b.sort_order }, undefined, mediaEndpoint)
      const second = await request('PATCH', { id: b.id, sort_order: a.sort_order }, undefined, mediaEndpoint)
      setMedia(list => list.map(item => item.id === a.id ? first.media : item.id === b.id ? second.media : item))
    } catch (error) { setMessage(error.message || 'No se pudo reordenar.') }
    setBusy('')
  }
  async function remove(id) {
    setBusy('Borrando…'); setMessage(''); setConfirming('')
    try {
      await request('DELETE', undefined, undefined, mediaEndpoint + '?id=' + encodeURIComponent(id))
      setMedia(list => list.filter(item => item.id !== id))
    } catch (error) { setMessage(error.message || 'No se pudo borrar.') }
    setBusy('')
  }
  return <details className="pb-5">
    <summary className="text-sm underline">Fotos y videos ({items.length})</summary>
    <div className="mt-4 grid gap-4">
      <p className="text-sm text-neutral-600">La primera foto es la de la tarjeta de la tienda. Las fotos se recortan al centro en formato vertical 9:16 y se convierten solas. Si el modelo no tiene archivos cargados acá, la tienda usa las fotos del repositorio; apenas subas una foto, usa solo las de acá.</p>
      {items.length > 0 && <ul className="flex flex-wrap gap-4">
        {items.map((item, index) => <li key={item.id} className="w-28">
          <div className="ap-media" style={{ aspectRatio: '9 / 16' }}>
            {item.kind === 'image' ? <img src={item.url} alt={'Foto ' + (index + 1)} /> : <video src={item.url} muted playsInline preload="metadata" aria-label={'Video ' + (index + 1)} />}
          </div>
          <p className="mt-1 text-xs text-neutral-600">{index + 1} · {item.kind === 'image' ? 'Foto' : 'Video'}</p>
          {confirming === item.id
            ? <div className="mt-1 flex items-center gap-2 text-xs">¿Borrar?<button type="button" className="underline" onClick={() => remove(item.id)}>Sí</button><button type="button" className="underline" onClick={() => setConfirming('')}>No</button></div>
            : <div className="mt-1 flex gap-1">
              <button type="button" className={button} onClick={() => move(index, -1)} disabled={index === 0 || !!busy} aria-label={'Mover ' + (index + 1) + ' antes'}>‹</button>
              <button type="button" className={button} onClick={() => move(index, 1)} disabled={index === items.length - 1 || !!busy} aria-label={'Mover ' + (index + 1) + ' después'}>›</button>
              <button type="button" className={button} onClick={() => setConfirming(item.id)} disabled={!!busy} aria-label={'Borrar ' + (index + 1)}>×</button>
            </div>}
        </li>)}
      </ul>}
      <div className="flex flex-wrap gap-4 text-sm">
        <label>Agregar fotos<input className="mt-1 block" type="file" accept="image/*" multiple onChange={e => add(e, 'image')} disabled={!!busy} /></label>
        <label>Agregar video (MP4, hasta 8 MB)<input className="mt-1 block" type="file" accept="video/mp4" onChange={e => add(e, 'video')} disabled={!!busy} /></label>
      </div>
      {busy && <p role="status" className="text-sm">{busy}</p>}
      {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
    </div>
  </details>
}

function AddModel({ nextOrder, onCreated }) {
  const [form, setForm] = useState(() => toForm(null, nextOrder))
  const [price, setPrice] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const content = toContent(form)
  const minor = priceToMinor(price)
  async function submit(event) {
    event.preventDefault()
    if (!content || minor === null || saving) return
    setSaving(true); setMessage('')
    try {
      const data = await request('POST', { ...content, price_minor: minor }, undefined, contentEndpoint)
      if (!data.product?.sku) throw new Error('Respuesta inválida.')
      onCreated(contentTitle(data.product.content))
    } catch (error) { setMessage(error.message || 'No se pudo crear.'); setSaving(false) }
  }
  return <details className="mb-6 border-b border-neutral-200 pb-5">
    <summary className="text-sm underline">Agregar modelo nuevo</summary>
    <form onSubmit={submit} className="mt-4 grid gap-4">
      <p className="text-sm text-neutral-600">El modelo se crea oculto y sin venta. Para publicarlo: cargale stock, activá Venta online y editá su contenido para marcarlo como visible. Las fotos y los videos todavía no se cargan desde el panel, por eso un modelo nuevo sale sin imágenes.</p>
      <ContentFields form={form} setForm={setForm} disabled={saving} />
      <label className="block text-sm sm:max-w-xs">Precio ARS<input className={control + ' mt-1'} value={price} onChange={e => setPrice(e.target.value)} inputMode="decimal" disabled={saving} /></label>
      <div><button className={button} disabled={!content || minor === null || saving}>{saving ? 'Creando…' : 'Crear modelo'}</button></div>
      {message && <p role="alert" className="text-sm text-red-700">{message}</p>}
    </form>
  </details>
}

function ProductRow({ row, entry, onSave }) {
  const [price, setPrice] = useState((row.price_minor / 100).toFixed(2))
  const [stock, setStock] = useState(row.stock_on_hand === null ? '' : String(row.stock_on_hand))
  const [sales, setSales] = useState(row.sales_enabled === 1)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const p = editorial.get(row.sku)
  const title = contentTitle(entry.content) || p?.title || row.sku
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
    <form onSubmit={submit} className="grid gap-4 py-5 sm:grid-cols-[minmax(0,1fr)_160px_140px_auto_auto] sm:items-end">
      <div className="flex items-center gap-3">
        {p?.assets.heroFront ? <img src={p.assets.heroFront} alt="" className="h-16 w-16 object-contain" /> : <span className="flex h-16 w-16 shrink-0 items-center justify-center bg-neutral-100 text-xs text-neutral-600">Sin foto</span>}
        <div><h2 className="font-medium">{title}</h2><p className="text-xs text-neutral-600">Reservadas: {row.stock_reserved} · Venta online {row.sales_enabled ? 'habilitada' : 'deshabilitada'} · {!entry.content ? 'Sin contenido cargado' : entry.content.visible ? 'Visible en la tienda' : 'Oculto en la tienda'}</p></div>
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
  const [contents, setContents] = useState({})
  const [media, setMedia] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [reload, setReload] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setRows(null); setError('')
    // Photos and videos are optional: without storage the rest of the panel keeps working.
    Promise.all([request('GET', undefined, controller.signal), request('GET', undefined, controller.signal, contentEndpoint),
      request('GET', undefined, controller.signal, mediaEndpoint).then(data => Array.isArray(data.media) ? data.media : null, () => null)]).then(([catalog, content, files]) => {
      if (!Array.isArray(catalog.products) || !Array.isArray(content.products)) throw new Error('Respuesta inválida.')
      if (controller.signal.aborted) return
      setContents(Object.fromEntries(content.products.map(entry => [entry.sku, entry])))
      setMedia(files)
      setRows(catalog.products)
    }).catch(e => { if (!controller.signal.aborted) setError(e.message || 'No se pudo cargar.') })
    return () => controller.abort()
  }, [reload])
  function saved(product) {
    setRows(current => current?.map(row => row.sku === product.sku ? product : row))
    setNotice('Cambios guardados: ' + (contentTitle(contents[product.sku]?.content) || editorial.get(product.sku)?.title || product.sku))
  }
  function contentSaved(product) {
    setContents(current => ({ ...current, [product.sku]: product }))
    setNotice('Contenido guardado: ' + contentTitle(product.content))
  }
  const order = row => contents[row.sku]?.content?.sort_order ?? 10000
  const lastOrder = Math.max(0, ...(rows || []).map(order).filter(value => value < 10000))
  return <main className="mx-auto max-w-5xl px-6 py-10 text-black">
    <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-xs uppercase tracking-widest">ALTAPINT.AR / Administración</p><h1 className="mt-2 text-3xl">Catálogo comercial</h1></div>
      <nav className="flex gap-4 text-sm"><a href="/admin/orders" className="underline">Pedidos</a><a href="/" className="underline">Ir a la tienda</a></nav>
    </header>
    <p className="mb-4 text-sm text-neutral-600">Cargá el inventario real y actualizá precios. Un stock vacío significa sin confirmar. La venta online de cada modelo se activa acá; los cobros dependen además de la configuración del sitio.</p>
    <button className={button} type="button" onClick={() => {
      if (window.confirm('Actualizar descartará los cambios sin guardar. ¿Continuar?')) { setNotice(''); setReload(n => n+1) }
    }}>Actualizar catálogo</button>
    {notice && <p role="status" className="mt-4 text-sm">{notice}</p>}
    {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
    {!rows && !error && <p role="status" className="mt-6">Cargando catálogo…</p>}
    {rows?.length === 0 && <p className="mt-6">No hay productos en la base.</p>}
    {rows && <div className="mt-6"><AddModel nextOrder={Math.min(9999, lastOrder + 1)} onCreated={title => { setNotice('Modelo creado: ' + title + '. Nace oculto y sin venta.'); setReload(n => n+1) }} /></div>}
    {rows && [...rows].sort((a, b) => order(a) - order(b)).map(row => {
      const entry = contents[row.sku] || { sku: row.sku, revision: 0, content: null }
      return <div key={row.sku} className="border-b border-neutral-200">
        <ProductRow key={row.revision} row={row} entry={entry} onSave={saved} />
        <ContentEditor sku={row.sku} entry={entry} onSave={contentSaved} />
        {media ? <MediaEditor sku={row.sku} items={media.filter(item => item.sku === row.sku)} setMedia={setMedia} />
          : <p className="pb-5 text-sm text-neutral-600">Fotos y videos: se habilitan cuando termine la configuración del almacenamiento.</p>}
      </div>
    })}
  </main>
}
