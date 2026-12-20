import { Eye, MessageCircle, ShoppingBag, X } from 'lucide-react'
import { useState } from 'react'

const currency = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 2, minimumFractionDigits: 0 })
export const formatPrice = price => price === null ? 'Precio a consultar' : currency.format(price)
export const categoryLabel = category => category === 'anteojos-de-sol' ? 'Anteojos de sol' : 'Armazones'
const whatsappNumber = '5491124562515'
// Images fade in once decoded; see .ap-fade in index.css.
const fade = { className: 'ap-fade', onLoad: event => event.currentTarget.classList.add('is-loaded') }
export const whatsapp = message => 'https://wa.me/' + whatsappNumber + '?text=' + encodeURIComponent(message)

export function ProductCard({ product, onDetail, onAdd, commercialEnabled }) {
  return <article className="ap-product">
    <button type="button" className="ap-product-image ap-media" onClick={onDetail} aria-label={'Ver detalle de ' + product.title}>
      {product.assets.heroFront && <img src={product.assets.heroFront} alt={product.title} loading="lazy" decoding="async" {...fade} />}
    </button>
    <div className="ap-product-meta">
      <div><p className="ap-eyebrow">{categoryLabel(product.category)}</p><h3>{product.name}</h3><p className="ap-muted">{product.variant}</p></div>
      <p className="ap-price">{formatPrice(product.price)}</p>
    </div>
    <p className="ap-muted text-sm">{product.status}</p>
    <div className="ap-product-actions">
      <button type="button" className="ap-button" onClick={onDetail} aria-label={'Ver detalle de ' + product.title}><Eye aria-hidden="true" size={16} /> Ver</button>
      {commercialEnabled && product.price !== null
        ? <button type="button" className="ap-button ap-button-primary" onClick={onAdd} aria-label={'Agregar ' + product.title + ' al carrito'}><ShoppingBag aria-hidden="true" size={16} /> Agregar</button>
        : <a className="ap-text-link" href={whatsapp(product.whatsappText)} target="_blank" rel="noreferrer" aria-label={'Consultar por ' + product.title}><MessageCircle aria-hidden="true" size={16} /> Consultar</a>}
    </div>
  </article>
}

export function ProductDetail({ product, onClose, onAdd, commercialEnabled, detailRef }) {
  const [active, setActive] = useState(0)
  const images = [
    [product.assets.heroFront, 'Vista frontal'], [product.assets.threeQuarter, 'Vista en tres cuartos'],
    [product.assets.sideLeft, 'Vista lateral'], [product.assets.rearThreeQuarter, 'Vista posterior'],
    [product.assets.detailGrid, 'Detalles del armazón'],
    ...product.assets.lifestyle.map((url, index) => [url, 'Imagen editorial ' + (index + 1)])
  ].filter(([url]) => Boolean(url))
  return <section ref={detailRef} tabIndex={-1} role="dialog" aria-modal="true" className="ap-detail ap-shell" aria-labelledby="product-detail-heading">
    <div className="ap-section-top"><p className="ap-eyebrow">Ficha de producto</p><button className="ap-button" type="button" onClick={onClose} aria-label="Cerrar detalle"><X aria-hidden="true" size={16} /></button></div>
    <div className="ap-detail-grid">
      <div className="ap-gallery">
        {images[active] && <figure className="ap-gallery-main ap-media">
          <img key={images[active][0]} src={images[active][0]} alt={product.title + ' — ' + images[active][1]} decoding="async" {...fade} />
        </figure>}
        <div className="ap-gallery-thumbs">
          {images.map(([url,label], index) => <button key={url} type="button" className="ap-thumb ap-media" aria-pressed={index === active} aria-label={label} onClick={() => setActive(index)}>
            <img src={url} alt="" loading="lazy" decoding="async" {...fade} />
          </button>)}
        </div>
        {(product.assets.videos || [product.assets.productVideo, product.assets.lifestyleVideo].filter(Boolean)).map((url,index) => <div className="ap-video" key={url}>
          <video src={url} controls playsInline muted preload="none" aria-label={product.title + ' — video ' + (index + 1)} />
        </div>)}
      </div>
      <div className="ap-detail-copy">
        <p className="ap-eyebrow">{categoryLabel(product.category)}</p>
        <h2 id="product-detail-heading" className="ap-display">{product.name}<span className="ap-muted ap-variant">{product.variant}</span></h2>
        <p className="ap-detail-price">{formatPrice(product.price)}</p><p className="ap-muted">{product.status}</p>
        <div className="ap-detail-actions">
          {commercialEnabled && product.price !== null && <button className="ap-button ap-button-primary" type="button" onClick={onAdd} disabled={product.soldOut}><ShoppingBag aria-hidden="true" size={16} /> {product.soldOut ? 'Sin stock' : 'Agregar al carrito'}</button>}
          <a className={'ap-button' + (!commercialEnabled ? ' ap-button-primary' : '')} href={whatsapp(product.whatsappText)} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" size={16} /> WhatsApp</a>
        </div>
        <div className="ap-description"><p className="ap-eyebrow">El carácter</p><p className="whitespace-pre-line">{product.emotionalDescription}</p></div>
        <details className="ap-specifications" open><summary>Especificaciones</summary><ul>{product.technicalDescription.map((line,index) => <li key={index}>{line}</li>)}</ul></details>
      </div>
    </div>
  </section>
}
