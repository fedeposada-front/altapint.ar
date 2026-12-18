import { ArrowDownRight, ArrowUp, ArrowUpRight, Gem, Grid2x2, MessageCircle, ShoppingBag } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { commercialEnabled, editorialPreview, useCommercialCatalog } from './commerce/useCommercialCatalog.js'
import Cart, { useCart } from './commerce/Cart.jsx'
import Legal from './Legal.jsx'
import { ProductCard, ProductDetail, whatsapp } from './storefront/Product.jsx'

const TABS = [
  { label: 'Todos', category: null },
  { label: 'Anteojos de sol', category: 'anteojos-de-sol' },
  { label: 'Armazones', category: 'armazones' },
]
// Layout position, unaffected by entrance animations (transforms).
const pageTop = element => { let top = 0; for (let e = element; e; e = e.offsetParent) top += e.offsetTop; return top }
const behavior = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
const contact = whatsapp('Hola, quiero consultar por el catálogo de altapint.ar.')

function App() {
  const { products, loading, unavailable } = useCommercialCatalog()
  const cart = useCart()
  const [cartOpen,setCartOpen] = useState(false)
  const [cartClosing,setCartClosing] = useState(false)
  const [activeTab,setActiveTab] = useState('Todos')
  const [selectedSku,setSelectedSku] = useState(null)
  const [legalOpen,setLegalOpen] = useState(window.location.hash === '#legal')
  const detailRef = useRef(null)
  const detailTrigger = useRef(null)
  const detailAnchor = useRef(0)
  const restoreScroll = useRef(false)
  const cartRef = useRef(null)
  const cartTrigger = useRef(null)
  const selectedProduct = products.find(product => product.id === selectedSku) || null
  const featured = products.find(p => p.id === 'acuario-cian-lima') || products[0]
  const category = TABS.find(tab => tab.label === activeTab)?.category
  const filteredProducts = category ? products.filter(p => p.category === category) : products

  function viewDetail(product, event) {
    detailTrigger.current = event?.currentTarget || document.activeElement
    detailAnchor.current = pageTop(detailTrigger.current) - window.scrollY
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
    if (!cartOpen) return
    cartRef.current?.focus({preventScroll:true})
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  },[cartOpen])
  useEffect(() => {
    const sync = () => {
      const legal = window.location.hash === '#legal'
      setLegalOpen(legal)
      window.scrollTo(0,0)
      if (!legal) setTimeout(() => document.querySelector(window.location.hash || '#inicio')?.scrollIntoView(), 0)
    }
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  },[])
  // Closing removes the panel, so the grid shifts. Put the card the person pressed back where it was on screen.
  function closeDetail() {
    restoreScroll.current = true
    setSelectedSku(null)
  }
  useLayoutEffect(() => {
    if (selectedSku || !restoreScroll.current) return
    restoreScroll.current = false
    const trigger = detailTrigger.current
    if (!trigger?.isConnected) return
    window.scrollBy({ top: pageTop(trigger) - window.scrollY - detailAnchor.current, behavior: 'instant' })
    trigger.focus({ preventScroll: true })
  },[selectedSku])
  function showCart(event) {
    cartTrigger.current = event?.currentTarget || document.activeElement
    if (cartOpen) cartRef.current?.focus({preventScroll:true})
    else setCartOpen(true)
  }
  function closeCart() {
    if (cartClosing) return
    const finish = () => { setCartOpen(false); setCartClosing(false); cartTrigger.current?.focus() }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return finish()
    setCartClosing(true)
    setTimeout(finish, 200)
  }
  function toggleCart(event) {
    if (cartOpen) {
      cartTrigger.current = event.currentTarget
      closeCart()
    } else showCart(event)
  }
  function drawerKeys(event) {
    if (event.key === 'Escape') { closeCart(); return }
    if (event.key !== 'Tab') return
    const items = [...cartRef.current.querySelectorAll('a[href],button:not(:disabled),input,select,summary,[tabindex="0"]')].filter(e => e.offsetParent)
    if (!items.length) return
    const first = items[0], last = items[items.length - 1]
    if (event.shiftKey && (document.activeElement === first || document.activeElement === cartRef.current)) { event.preventDefault(); last.focus() }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus() }
  }
  function addProduct(product,event) { cart.add(product.id); showCart(event) }

  return <div className="ap-store" id="inicio">
    <a className="ap-skip" href="#catalogo">Saltar al catálogo</a>
    <header className="ap-header">
      <div className="ap-shell ap-header-inner">
        <a className="ap-brand" href="#inicio" aria-label="altapint.ar — inicio"><img src="/logo.png" alt="altapint.ar" width="900" height="172" /></a>
        <nav aria-label="Navegación principal" className="ap-nav">
          <a href="#catalogo" aria-label="Colección"><Grid2x2 className="ap-nav-icon" aria-hidden="true" size={20} /><span className="ap-nav-label">Colección</span></a><a href="#marca" className="ap-nav-story" aria-label="Marca"><Gem className="ap-nav-icon" aria-hidden="true" size={20} /><span className="ap-nav-label">Marca</span></a>
          {commercialEnabled && <button className="ap-text-link" type="button" aria-label={'Carrito (' + cart.count + ')'} aria-expanded={cartOpen} onClick={toggleCart}><ShoppingBag aria-hidden="true" size={20} /> <span key={cart.count} className={cart.count ? 'ap-count' : undefined}>{cart.count}</span></button>}
          <a className="ap-nav-contact" href={contact} target="_blank" rel="noreferrer" aria-label="Contacto por WhatsApp"><MessageCircle className="ap-nav-icon" aria-hidden="true" size={20} /><span className="ap-nav-label">Contacto</span></a>
        </nav>
      </div>
    </header>
    {commercialEnabled && cartOpen && <div className={'ap-cart-wrap' + (cartClosing ? ' is-closing' : '')} onClick={e => { if (e.target === e.currentTarget) closeCart() }}><div ref={cartRef} tabIndex={-1} role="dialog" aria-modal="true" aria-label="Carrito" className="ap-cart-panel" onKeyDown={drawerKeys}><Cart cart={cart} products={products} onClose={closeCart} /></div></div>}
    <main>
      {legalOpen ? <Legal /> : <>
      {editorialPreview && <p className="ap-preview-banner">Preview privada · Compras y pagos desactivados</p>}
      <section className="ap-hero">
        <div className="ap-hero-copy">
          <p className="ap-eyebrow">Anteojos de sol · Armazones · Buenos Aires</p>
          <h1 className="ap-display">Anteojos,<br />nada más.</h1>
          <p className="ap-lead">Una mirada propia, desde Buenos Aires.</p>
          <a className="ap-button ap-button-inverse" href="#catalogo">Explorá la colección <ArrowDownRight aria-hidden="true" size={14} /></a>
        </div>
        {featured?.assets.lifestyle[0] && <figure className="ap-hero-figure">
          <div className="ap-hero-media">
            <img src={featured.assets.lifestyle[0]} alt={featured.title + ' en una escena de Buenos Aires'} fetchPriority="high" decoding="async" />
            <img src={featured.assets.lifestyle[1]} alt={featured.title + ' — segundo retrato editorial'} loading="lazy" decoding="async" />
          </div>
          <figcaption><button type="button" className="ap-text-link" onClick={e=>viewDetail(featured,e)}>{featured.title} <ArrowUpRight aria-hidden="true" size={14} /></button></figcaption>
        </figure>}
      </section>
      <section id="catalogo" tabIndex={-1} className="ap-shell ap-collection" aria-labelledby="collection-heading">
        <h2 className="ap-display ap-collection-heading" id="collection-heading">La colección.</h2>
        <nav aria-label="Filtrar por categoría" className="ap-filter">{TABS.map(tab => <button key={tab.label} type="button" className="ap-chip" aria-pressed={activeTab===tab.label} onClick={()=>setActiveTab(tab.label)}>{tab.label}</button>)}</nav>
        {loading && <p role="status" className="ap-notice">Actualizando precios y disponibilidad…</p>}
        {unavailable && <p role="status" className="ap-notice">Algunos precios o datos no están disponibles. Consultanos por WhatsApp.</p>}
        <p className="ap-eyebrow ap-result-count" aria-live="polite">{filteredProducts.length} modelos</p>
        {selectedProduct && <ProductDetail key={selectedProduct.id} product={selectedProduct} detailRef={detailRef} commercialEnabled={commercialEnabled} onClose={closeDetail} onAdd={e=>addProduct(selectedProduct,e)} />}
        <div className="ap-products" key={activeTab}>{filteredProducts.map(product => <ProductCard key={product.id} product={product} commercialEnabled={commercialEnabled} onDetail={e=>viewDetail(product,e)} onAdd={e=>addProduct(product,e)} />)}</div>
      </section>

      <section id="marca" className="ap-story">
        <div className="ap-shell ap-story-inner">
          <h2 className="ap-display ap-scroll-title">Marcos distintos.</h2>
          <p className="ap-lead">El sistema es simple: pocas monturas, una mirada clara y nombres con carácter. El color lo pone el anteojo. El resto baja la voz.</p>
        </div>
      </section>
      <section className="ap-story ap-contact"><div className="ap-shell ap-section-top"><div><p className="ap-eyebrow">Hablemos</p><h2 className="ap-display">Encontrá tu marco.</h2></div><a className="ap-button ap-button-inverse" href={contact} target="_blank" rel="noreferrer"><MessageCircle aria-hidden="true" size={16} /> WhatsApp</a></div></section>
      </>}
    </main>
    <footer className="ap-shell ap-footer"><a className="ap-brand" href="#inicio" aria-label="altapint.ar — inicio"><img src="/logo.png" alt="altapint.ar" width="900" height="172" /></a><span>Marcos distintos. · Buenos Aires, Argentina.</span><a className="ap-legal-link" href="#legal">Información legal</a><a className="ap-text-link" href="#inicio" aria-label="Volver arriba"><ArrowUp aria-hidden="true" size={16} /></a></footer>
  </div>
}
export default App
