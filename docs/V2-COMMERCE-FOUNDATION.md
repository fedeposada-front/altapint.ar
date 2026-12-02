# ALTAPINT.AR — V2 Commerce Foundation
Fecha: 2026-12-02. Estado: DECISIÓN REVALIDADA — Medusa DTC es candidato prioritario por madurez; selección de producción pendiente de resolver infraestructura sin costo fijo. No producción.
## Principios
Un repositorio, una fuente de verdad para productos y pedidos. Preservar main, dominio y activos. No contratar servicios, activar planes pagos ni publicar checkout productivo antes de validar. No asumir que los pagos o envíos son gratuitos. No secretos ni datos de clientes en este repositorio público.
## Baseline
React/Vite/Tailwind; catálogo estático generado desde public/catalog hacia src/data/products.js; consulta por WhatsApp, sin circuito comercial transaccional verificado. Conservar fotografías, videos y textos, previa validación de derechos, SKU, precio y stock. Rehacer interfaz y migrar fuente estática al catálogo del motor seleccionado.
## Decisión revalidada
- Candidato prioritario por arquitectura: Medusa v2, usando el starter oficial https://github.com/medusajs/dtc-starter (MIT). Backend, admin y storefront Next.js ya implementados. No usar el starter Next.js anterior archivado. Adoptar el starter, no forkear ni reescribir el núcleo de Medusa.
- La versión leída del backend del starter declara Medusa 2.23.1. No seleccionar dependencias por "latest": fijar revisión upstream y lockfile compatibles. El plugin comunitario https://github.com/NicolasGorga/medusa-payment-mercadopago declara peers exactos 2.21.0, por lo que no se asume compatible con 2.23.1. Evaluar también @ia-erp/medusa-payment-mercadopago (Checkout Pro, ARS, webhooks firmados según documentación); no asumir seguridad por README.
- Medusa requiere Node persistente, PostgreSQL y Redis para despliegue productivo recomendado. Render Free no está recomendado por su proveedor para producción; no prometer costo fijo cero. Medusa Cloud o VPS requieren presupuesto. No contratar. Si cero gasto fijo sigue siendo requisito excluyente, Minshop/Cloudflare permanece como alternativa de menor madurez; Storecraft también es candidato serverless, sin evidencia comparable de producción. No combinar motores ni migrar dos veces por impulso.
- Importación Minshop: commerce/package.json verificado en la rama v2-commerce-foundation; es código importado, no instancia desplegada ni aprobación arquitectónica. No reemplazar producción main. Eliminar el importador provisional y código descartado al elegir una base definitiva, preservando historial Git.
## Contrato de arquitectura
Un monorepo, un motor, una base comercial. Para Medusa, conservar apps/backend y apps/storefront del starter. Backend controla precios, stock, pedidos, pagos y reglas; storefront consume SDK/API tipada; integración Mercado Pago solo en proveedor de pagos y UI de checkout específica. En storefront, centralizar tokens, primitives y componentes de marca en las ubicaciones coherentes con el starter; secciones editoriales y motion separados del dominio comercial. No CSS duplicado por página, no editar node_modules, no duplicar API o base de datos, no reemplazar workflows nativos sin necesidad. AGENTS.md único en raíz (adaptar el del starter), README y este documento como fuentes vigentes; no generar árboles paralelos de documentación.
Proteger main mediante PR, compilación y revisión de cambios críticos; mantener lockfile, actualizaciones de dependencias controladas, secrets fuera de Git, permisos mínimos y respaldo/rollback. Verificar configuración real de protección (no está confirmada). Criterios de aceptación breves por entrega funcional, sin nuevos ciclos de QA ni sistemas paralelos. No exponer datos de clientes ni habilitar cobros sin confirmación del proveedor.
## Alcance MVP
Tienda: home, catálogo, filtros, ficha por SKU/variante, disponibilidad, carrito, checkout invitado en ARS, contacto/domicilio, tarifa de envío por zona o retiro si disponible, pedido y seguimiento con token opaco, asistencia WhatsApp. Admin protegido: productos, variantes, precios, stock, pedidos, despachos, tracking, devoluciones, historial, exportación y conciliación. Confirmación por página y email transaccional si proveedor gratuito verificado. Facturación ARCA inicialmente manual según régimen fiscal; registrar comprobante. Botón de arrepentimiento visible y sin registro, privacidad, términos, políticas y datos legales verificados antes de lanzar.
## Pago
Checkout Pro Mercado Pago para tarjetas, saldo y demás medios habilitados por la cuenta. Evaluar API oficial vigente de Orders vs Preferences antes de implementar. No tarjetas ni secretos en frontend. Backend calcula importe desde catálogo y envío, crea orden y reserva stock atómicamente, solicita checkout con referencia propia; retorno del navegador no confirma pago. Webhook autenticado, consultar proveedor, verificar identidad, monto, moneda, referencia, estado; deduplicar eventos y transiciones; registrar reembolsos y contracargos. Conciliar pendientes y liberar reserva expirada sin sobreventa; tratamiento explícito de aprobación tardía. Transferencia bancaria opcional con conciliación manual; no habilitar sin datos reales y reglas. Desactivar checkout demo en producción.
## Datos y estados
products, variants, inventory, inventory_movements, orders, order_items (snapshot), payments, payment_events, stock_reservations, shipments, admin_audit, cancellation_requests. Separar estado de pago (pending/approved/rejected/refunded/disputed) de pedido (awaiting_payment/confirmed/preparing/shipped/delivered/cancelled) y despacho. Validar invariantes e idempotencia. No almacenar información sensible de tarjetas. Admin con acceso limitado y 2FA del proveedor cuando disponible, CSRF/rate limit, validación server-side, logs redacted y backups con restore probado.
## Fases y aceptación
0. Evaluación: fijar commit upstream, verificar MIT y atribución, revisar dependencias, build/diagnósticos, tests de inventario y checkout, requisitos Cloudflare, costos, demo y funciones innecesarias. Elegir motor mediante evidencia.
1. Fundación aislada: importación de catálogo, base aislada, admin protegido, carrito y orden de prueba; sin credenciales reales. Probar stock concurrente, precio manipulado, variantes agotadas, expiración, errores y recuperación.
2. Pago sandbox MP: éxito, rechazo, pendiente, webhook inválido/duplicado/fuera de orden, monto alterado, aprobación tardía y reembolso. No declarar éxito sin confirmación del proveedor y persistencia comercial.
3. Operación argentina: envío configurable con costos visibles, tracking, email real de prueba, factura manual/registro, arrepentimiento y devoluciones, controles fiscales/legales. Definir responsables de fulfillment y conciliación.
4. Dirección UX/UI: recuperar Brand Book, logotipos y assets; diseño mobile-first, accesibilidad, scroll con reduced motion, carga progresiva, rendimiento, SEO y navegación; preservar conversión. No animaciones que bloqueen compra.
5. Lanzamiento: preview aislado, aceptación humana, backup/rollback probado, credenciales del vendedor vía secrets, autorización y prueba real controlada. Migración de dominio solo si hace falta, sin cambiar DNS de forma innecesaria.
## Fuentes
https://github.com/medusajs/dtc-starter
https://github.com/medusajs/medusa
https://docs.medusajs.com/learn/deployment/general
https://github.com/NicolasGorga/medusa-payment-mercadopago
https://www.npmjs.com/package/@ia-erp/medusa-payment-mercadopago
https://render.com/docs/free
https://github.com/store-craft/storecraft
https://github.com/ddyy/minshop
https://developers.cloudflare.com/d1/platform/pricing/
https://developers.cloudflare.com/workers/platform/pricing/
https://developers.cloudflare.com/r2/pricing/
https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/overview
https://www.argentina.gob.ar/normativa/nacional/norma-417152/texto
## Pendientes
No se ha ejecutado código del motor candidato, no se ha verificado control plane Cloudflare ni cuenta vendedora MP. Confirmar logística, precio/stock de catálogo, situación fiscal y proveedor de email. No habilitar pagos reales ni facturación de servicios en esta fase.
