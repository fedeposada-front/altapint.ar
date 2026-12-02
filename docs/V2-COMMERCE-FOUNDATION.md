# ALTAPINT.AR — V2 Commerce Foundation
Fecha: 2026-12-02. Estado: propuesta técnica / evaluación, no producción.
## Principios
Un repositorio, una fuente de verdad para productos y pedidos. Preservar main, dominio y activos. No contratar servicios, activar planes pagos ni publicar checkout productivo antes de validar. No asumir que los pagos o envíos son gratuitos. No secretos ni datos de clientes en este repositorio público.
## Baseline
React/Vite/Tailwind; catálogo estático generado desde public/catalog hacia src/data/products.js; consulta por WhatsApp, sin circuito comercial transaccional verificado. Conservar fotografías, videos y textos, previa validación de derechos, SKU, precio y stock. Rehacer interfaz y sustituir fuente estática por catálogo D1.
## Decisión provisional
Evaluar primero https://github.com/ddyy/minshop (MIT; Astro, Workers, D1, R2, admin y puerto PaymentProvider); no incorporar a producción sin verificar SHA, licencia, dependencias, pruebas y seguridad. Comparar con Medusa (mayor costo operativo) y desarrollo acotado propio (React/Vite + Functions/Workers + D1). No mezclar motores. Si Minshop no pasa gates, usar arquitectura propia mínima. Cloudflare Free como objetivo; R2 opcional solo si se acepta activación de facturación y se controla cuota; preferir imágenes estáticas inicialmente. Mantener Pages actual hasta validar ruta de migración; posible Workers con dominio existente.
## Alcance MVP
Tienda: home, catálogo, filtros, ficha por SKU/variante, disponibilidad, carrito, checkout invitado en ARS, contacto/domicilio, tarifa de envío por zona o retiro si disponible, pedido y seguimiento con token opaco, asistencia WhatsApp. Admin protegido: productos, variantes, precios, stock, pedidos, despachos, tracking, devoluciones, historial, exportación y conciliación. Confirmación por página y email transaccional si proveedor gratuito verificado. Facturación ARCA inicialmente manual según régimen fiscal; registrar comprobante. Botón de arrepentimiento visible y sin registro, privacidad, términos, políticas y datos legales verificados antes de lanzar.
## Pago
Checkout Pro Mercado Pago para tarjetas, saldo y demás medios habilitados por la cuenta. Evaluar API oficial vigente de Orders vs Preferences antes de implementar. No tarjetas ni secretos en frontend. Backend calcula importe desde catálogo y envío, crea orden y reserva stock atómicamente, solicita checkout con referencia propia; retorno del navegador no confirma pago. Webhook autenticado, consultar proveedor, verificar identidad, monto, moneda, referencia, estado; deduplicar eventos y transiciones; registrar reembolsos y contracargos. Conciliar pendientes y liberar reserva expirada sin sobreventa; tratamiento explícito de aprobación tardía. Transferencia bancaria opcional con conciliación manual; no habilitar sin datos reales y reglas. Desactivar checkout demo en producción.
## Datos y estados
products, variants, inventory, inventory_movements, orders, order_items (snapshot), payments, payment_events, stock_reservations, shipments, admin_audit, cancellation_requests. Separar estado de pago (pending/approved/rejected/refunded/disputed) de pedido (awaiting_payment/confirmed/preparing/shipped/delivered/cancelled) y despacho. Validar invariantes e idempotencia. No almacenar información sensible de tarjetas. Admin con acceso limitado y 2FA del proveedor cuando disponible, CSRF/rate limit, validación server-side, logs redacted y backups con restore probado.
## Fases y aceptación
0. Evaluación: fijar commit upstream, verificar MIT y atribución, revisar dependencias, build/diagnósticos, tests de inventario y checkout, requisitos Cloudflare, costos, demo y funciones innecesarias. Elegir motor mediante evidencia.
1. Fundación aislada: importación de catálogo de prueba, D1 separado, admin protegido, carrito y orden de prueba; sin credenciales reales. Probar stock concurrente, precio manipulado, variantes agotadas, expiración, errores y recuperación.
2. Pago sandbox MP: éxito, rechazo, pendiente, webhook inválido/duplicado/fuera de orden, monto alterado, aprobación tardía y reembolso. No declarar éxito sin readback del proveedor y D1.
3. Operación argentina: envío configurable con costos visibles, tracking, email real de prueba, factura manual/registro, arrepentimiento y devoluciones, controles fiscales/legales. Definir responsables de fulfillment y conciliación.
4. Dirección UX/UI: recuperar Brand Book, logotipos y assets; diseño mobile-first, accesibilidad, scroll con reduced motion, carga progresiva, rendimiento, SEO y navegación; preservar conversión. No animaciones que bloqueen compra.
5. Lanzamiento: preview aislado, aceptación humana, backup/rollback probado, credenciales del vendedor vía secrets, autorización y prueba real controlada. Migración de dominio solo si hace falta, sin cambiar DNS de forma innecesaria.
## Fuentes
https://github.com/ddyy/minshop
https://developers.cloudflare.com/d1/platform/pricing/
https://developers.cloudflare.com/workers/platform/pricing/
https://developers.cloudflare.com/r2/pricing/
https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/overview
https://www.argentina.gob.ar/normativa/nacional/norma-417152/texto
## Pendientes
No se ha ejecutado código del motor candidato, no se ha verificado control plane Cloudflare ni cuenta vendedora MP. Confirmar logística, precio/stock de catálogo, situación fiscal y proveedor de email. No habilitar pagos reales ni facturación de servicios en esta fase.
