# ALTAPINT.AR — V2 Commerce Foundation
Actualizado: 2026-12-03.
Estado: arquitectura seleccionada por alcance y costo; NO_IMPORT de motores externos; acceso a Cloudflare y credenciales de pago pendientes de confirmar. No se declara implementación ni producción aprobada.

## Decisión vigente
Conservar la aplicación React + Vite + Tailwind, repositorio, identidad, dominio y activos. Evolucionarla con un módulo comercial propio acotado, reutilizando patrones y piezas compatibles bajo licencia verificable; no construir una plataforma generalista. Backend Cloudflare Pages Functions, D1 como fuente comercial única, Mercado Pago Checkout Pro mediante API oficial (Orders API como primera opción; verificar disponibilidad en cuenta de vendedor), admin protegido. Medusa DTC queda descartado para esta etapa por infraestructura y costo, no por calidad; WooCommerce requiere hosting PHP no disponible; Minshop/Storecraft/Merchant no aportan evidencia suficiente para adoptar motor completo y requerirían adaptar pagos. No reimportar motores, ni cambiar frontend, ni agregar Next.js/PostgreSQL/Redis/R2 por defecto. La decisión sustituye las evaluaciones anteriores, conservadas en historial Git (1a471d4e4dccc06fa5d0083b1916974138e6b994 y 3d08c1dd67295321878886b89ed1a8fb8f9b08ac).

## Evidencia y revalidación
- Madurez/arquitectura: catálogo existente inspeccionado en src/data/products.js: 12 SKU identificados, 12 precios, todos con etiqueta Disponible pero sin cantidad numérica. No inventar inventario. React/Vite/Tailwind confirmados en package.json; README documenta Cloudflare Pages. Minshop aporta patrones de reserva, pagos detrás de interfaces, expiración y reembolsos; Merchant API-first sobre Workers/D1; cloudshop React/Pages/D1; rc-pos React/Workers/D1 (MIT según ficha). Son referencias, no validación de su código en ejecución ni adopción comercial equivalente a Medusa. Si se incorpora código literal, verificar licencia, revisión y atribución antes de copiar; no importar plantillas completas.
- Pagos: API oficial Argentina Checkout Pro Orders permite redirección a checkout, múltiples ítems, referencia e idempotencia; notificaciones autenticadas y lectura de estado de proveedor, reembolsos/cancelaciones. No depender de plugin Medusa de terceros. No guardar tarjetas. Verificación documental, cuenta/credenciales y recorrido mínimo real aún pendientes.
- Infraestructura: Cloudflare Free Workers/Pages Functions 100.000 solicitudes diarias por cuenta, 10 ms CPU por solicitud, 50 subrequests; D1 5 millones filas leídas/día, 100.000 escritas/día, 5 GB totales, 10 DB según precios vigentes. Exceso de cuota causa errores, no asumir disponibilidad ilimitada. D1 batch es atómico si una sentencia falla; UPDATE sin filas afectadas no constituye error, por tanto exigir restricciones y guardas explícitas para reservas. Time Travel de 7 días en Free, exportaciones privadas adicionales. Mantener archivos actuales estáticos, no contratar R2. Acceso efectivo al proyecto Pages, cuota disponible de la cuenta y plan no comprobados desde este chat; no se encontró conector Cloudflare específico. El usuario confirma no contar con VPS conocido. No utilizar otros proyectos o cuentas laborales.
- Segunda revisión adversarial: los límites de CPU y de cuota compartida requieren API pequeña, consultas indexadas, payload acotado y evitar renderizado servidor pesado. D1 tiene escritura serializada; no requiere Redis para este alcance. No liberar reservas de pagos pendientes sin verificar cancelación/expiración en proveedor; los cobros tardíos requieren conciliación, no sobreventa. Los callbacks no son evidencia de pago. Pages Functions no ofrece cron propio; usar expiraciones y reconciliación explícitas, y si hace falta automatizar con un único Worker cron de la misma cuenta después de confirmar cuota. Cloudflare Access como opción de administración con JWT validado en backend y política sobre todas las rutas admin, incluida ruta API y hosts alternativos. No tratar ejemplos de repositorios como prueba de seguridad. No vender antes de comprobar los controles esenciales.
- Resultado: selección acotada compatible documentalmente con costo fijo cero dentro de cuotas y sin VPS. No equivale a motor ya validado en producción. Mantener bloqueo de implementación del contrato AGENTS.md hasta confirmar acceso efectivo a infraestructura; no activar cobros ni publicar cambios comerciales antes de validación mínima.

## Arquitectura y secuencia
1. Conservar src/ y public/catalog; migración única del catálogo comercial a D1, con IDs existentes, precios en centavos ARS y cantidades reales verificadas por propietario. Desde corte de migración, D1 manda sobre precio, stock y disponibilidad; no duplicar fuentes activas.
2. functions/api/ como entrada HTTP; server/commerce/ para servicios de dominio, persistencia y adaptador Mercado Pago; migrations/ SQL versionadas. UI de tienda y admin en estructura React actual, Design System común. No añadir frameworks ni servicios sin necesidad. Una rama temporal existente, un PR final.
3. Entrega comercial usable: catálogo, carrito, validación de precios y cantidades en servidor, órdenes e ítems con snapshot, reserva atómica por SKU, estados separados de pago y envío, checkout invitado y redirección oficial MP. Autenticación de webhook, lectura del estado de proveedor, comprobación de importe/moneda/referencia, idempotencia por clave y evento, conciliación, expiraciones y cobros tardíos. No usar datos de retorno como confirmación. Proteger datos personales, órdenes mediante token opaco, admin mediante identidad verificada; sin secretos en Git.
4. Administración de precio/stock/pedidos/envíos, comprobantes y devoluciones; confirmación de pedido sin depender de correo pago, respaldo/exportación privada, legislación ARCA y arrepentimiento. Logística y costos reales a definir; no inventar.
5. Mantener sitio público actual hasta completar recorrido utilizable, comprobaciones mínimas de integridad y configuración real. Después UX editorial premium, accesibilidad y rendimiento sobre los mismos componentes y servicios. No crear QA paralelo.
6. Siguiente desbloqueo: confirmar acceso al proyecto Cloudflare Pages existente y plan Free, capacidad de D1 y bindings; usar acceso autorizado sin compartir tokens en chat. Solo después comenzar el módulo comercial. No crear recursos de pago ni modificar DNS.

## Fuentes verificadas
https://developers.cloudflare.com/pages/functions/
https://developers.cloudflare.com/pages/functions/pricing/
https://developers.cloudflare.com/workers/platform/limits/
https://developers.cloudflare.com/d1/platform/pricing/
https://developers.cloudflare.com/d1/worker-api/d1-database/
https://developers.cloudflare.com/d1/reference/time-travel/
https://developers.cloudflare.com/d1/best-practices/retry-queries/
https://developers.cloudflare.com/cloudflare-one/access-controls/applications/http-apps/
https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/overview
https://www.mercadopago.com.ar/developers/es/reference/online-payments/checkout-pro/create-order/post
https://www.mercadopago.com.ar/developers/es/docs/checkout-pro-orders/notifications
https://github.com/ddyy/minshop
https://github.com/ygwyg/merchant
https://github.com/jonclawson/cloudshop
https://github.com/ranajahanzaib/rc-pos

AGENTS.md sigue normativo. No crear documentación adicional, repositorios o ramas exploratorias. No sobreescribir main ni contratar servicios sin autorización.
