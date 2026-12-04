import { ArrowDownRight, ArrowUp, ArrowUpRight } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { commercialEnabled, useCommercialCatalog } from './commerce/useCommercialCatalog.js'
import Cart, { useCart } from './commerce/Cart.jsx'
import { ProductCard, ProductDetail, whatsapp } from './storefront/Product.jsx'

const TABS = [
  { label: 'Todos', category: null },
  { label: 'Anteojos de sol', category: 'anteojos-de-sol' },
  { label: 'Armazones', category: 'armazones' },
]
const behavior = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
const contact = whatsapp('Hola, quiero consultar por el catálogo de altapint.ar.')

function App() {
  const { products, loading, unavailable } = useCommercialCatalog()
  const cart = useCart()
  const [cartOpen,setCartOpen] = useState(false)
  const [activeTab,setActiveTab] = useState('Todos')
  const [selectedSku,setSelectedSku] = useState(null)
  const detailRef = useRef(null)
  const detailTrigger = useRef(null)
  const cartRef = useRef(null)
  const cartTrigger = useRef(null)
  const selectedProduct = products.find(product => product.id === selectedSku) || null
  const featured = products.find(p => p.id === 'acuario-cian-lima') || products[0]
  const category = TABS.find(tab => tab.label === activeTab)?.category
  const filteredProducts = category ? products.filter(p => p.category === category) : products

  function viewDetail(product, event) {
    detailTrigger.current = event?.currentTarget || document.activeElement
    if (selectedSku === product.id) {
      detailRef.current?.focus({preventScroll:true})
      detailRef.current?.scrollIntoView({behavior:behavior(),block:'start'})
    } else setSelectedSku(product.id)
  }
  useEffect(() => {
    if (selectedSku && detailRef.current) {
      detailRef.current.focus({preventScroll:true})
      detailRef.current.scrollIntoView({behavior:behavior(),block:'start'})
    }
  },[selectedSku])
  useEffect(() => {
    if (cartOpen && cartRef.current) {
      cartRef.current.focus({preventScroll:true})
      cartRef.current.scrollIntoView({behavior:behavior(),block:'start'})
    }
  },[cartOpen])
  function closeDetail() {
    setSelectedSku(null)
    detailTrigger.current?.focus()
  }
  function showCart(event) {
    cartTrigger.current = event?.currentTarget || document.activeElement
    if (cartOpen) {
      cartRef.current?.focus({preventScroll:true})
      cartRef.current?.scrollIntoView({behavior:behavior(),block:'start'})
    } else setCartOpen(true)
  }
  function closeCart() { setCartOpen(false); cartTrigger.current?.focus() }
  function toggleCart(event) {
    if (cartOpen) {
      cartTrigger.current = event.currentTarget
      closeCart()
    } else showCart(event)
  }
  function addProduct(product,event) { cart.add(product.id); showCart(event) }

  return <div className="ap-store" id="inicio">
    <a className="ap-skip" href="#catalogo">Saltar al catálogo</a>
    <header className="ap-header">
      <div className="ap-shell ap-header-inner">
        <a className="ap-brand" href="#inicio" aria-label="altapint.ar — inicio">altapint.ar</a>
        <nav aria-label="Navegación principal" className="ap-nav">
          <a href="#catalogo">Colección</a><a href="#marca" className="ap-nav-story">Identidad</a>
          {commercialEnabled && <button className="ap-text-link" type="button" aria-expanded={cartOpen} onClick={toggleCart}>Carrito ({cart.count})</button>}
          <a className="ap-nav-contact" href={contact} target="_blank" rel="noreferrer">Contacto <ArrowUpRight aria-hidden="true" size={14} className="inline-block" /></a>
        </nav>
      </div>
    </header>
    {commercialEnabled && cartOpen && <div ref={cartRef} tabIndex={-1} className="ap-cart-wrap"><Cart cart={cart} products={products} onClose={closeCart} /></div>}
    <main>
      <section className="ap-hero ap-shell">
        <div className="ap-hero-copy">
          <p className="ap-eyebrow">Anteojos de sol · Armazones · Buenos Aires</p>
          <h1 className="ap-display">Anteojos,<br />nada más.</h1>
          <p className="ap-lead">Una sola categoría. Hecha bien. Vista desde acá.</p>
          <a className="ap-button ap-button-primary" href="#catalogo">Explorá la colección <ArrowDownRight aria-hidden="true" size={14} /></a>
        </div>
        {featured?.assets.heroFront && <figure className="ap-hero-figure">
          <div className="ap-media ap-hero-media"><img src={featured.assets.heroFront} alt={featured.title + ' — vista frontal'} fetchPriority="high" decoding="async" /></div>
          <figcaption><span>En foco / {featured.title}</span><button type="button" className="ap-text-link" onClick={e=>viewDetail(featured,e)}>Conocer modelo <ArrowUpRight aria-hidden="true" size={14} className="inline-block" /></button></figcaption>
        </figure>}
      </section>
      <section id="marca" className="ap-story">
        <div className="ap-shell ap-story-inner">
          <p className="ap-eyebrow">Una mirada propia</p>
          <div><h2 className="ap-display ap-scroll-title">No vendemos lentes.<br />Vendemos presencia.</h2><p className="ap-lead">El sistema es simple: pocas monturas, una mirada clara y nombres con carácter. El color lo pone el anteojo. El resto baja la voz.</p></div>
        </div>
      </section>
      <section id="catalogo" tabIndex={-1} className="ap-shell ap-collection" aria-labelledby="collection-heading">
        <div className="ap-section-top ap-collection-heading"><div><p className="ap-eyebrow">La colección</p><h2 className="ap-display" id="collection-heading">Marcos distintos.</h2></div><p className="ap-muted">{products.length} modelos del catálogo.</p></div>
        <nav aria-label="Filtrar por categoría" className="ap-filter">{TABS.map(tab => <button key={tab.label} type="button" className="ap-chip" aria-pressed={activeTab===tab.label} onClick={()=>setActiveTab(tab.label)}>{tab.label}</button>)}</nav>
        {loading && <p role="status" className="ap-notice">Actualizando precios y disponibilidad…</p>}
        {unavailable && <p role="status" className="ap-notice">Algunos precios o datos no están disponibles. Consultanos por WhatsApp.</p>}
        <p className="ap-eyebrow ap-result-count" aria-live="polite">{filteredProducts.length} modelos</p>
        <div className="ap-products">{filteredProducts.map(product => <ProductCard key={product.id} product={product} commercialEnabled={commercialEnabled} onDetail={e=>viewDetail(product,e)} onAdd={e=>addProduct(product,e)} />)}</div>
      </section>
      {selectedProduct && <ProductDetail product={selectedProduct} detailRef={detailRef} commercialEnabled={commercialEnabled} onClose={closeDetail} onAdd={e=>addProduct(selectedProduct,e)} />}
      <section className="ap-story ap-contact"><div className="ap-shell ap-section-top"><div><p className="ap-eyebrow">Hablemos</p><h2 className="ap-display">Encontrá tu marco.</h2></div><a className="ap-button ap-button-inverse" href={contact} target="_blank" rel="noreferrer">Consultar por WhatsApp <ArrowUpRight aria-hidden="true" size={14} className="inline-block" /></a></div></section>
    </main>
    <footer className="ap-shell ap-footer"><a className="ap-brand" href="#inicio">altapint.ar</a><span>Marcos distintos. · Buenos Aires, Argentina.</span><a className="ap-text-link" href="#inicio">Volver arriba <ArrowUp aria-hidden="true" size={14} /></a></footer>
  </div>
}
export default App
