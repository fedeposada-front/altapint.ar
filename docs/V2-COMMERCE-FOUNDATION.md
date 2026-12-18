# ALTAPINT.AR — Comercio V2: estado, decisiones y operación

Documento canónico único. Se actualiza reemplazando el estado, no agregando bitácora: la historia de cada cambio vive en git y en sus PR. Versión extensa anterior: `git show 3a05f01:docs/V2-COMMERCE-FOUNDATION.md`.
Carril UX/UI (relevamiento, decisiones de marca aprobadas y plan por lotes): `docs/UX-UI-RELEVAMIENTO.md`. Es parte de este plan, no una hoja de ruta aparte.


## Objetivo y criterio de terminado

Vender los anteojos de ALTAPINT.AR en `altapint.ar` con Mercado Pago en ARS. Federico opera precios, stock, venta online y pedidos sin programar. Está terminado cuando hay una primera venta real conciliada, con rollback probado.

## Decisiones vigentes

- **Arquitectura.** Se conserva la aplicación React + Vite + Tailwind en Cloudflare Pages. Se suman Pages Functions (`functions/api/*`), D1 como única fuente comercial, Mercado Pago Checkout Pro mediante Orders API y Cloudflare Access para administrar. Se descartaron Medusa, WooCommerce y otros motores completos por complejidad, infraestructura y costo. No se reconsidera sin un impedimento estructural demostrado. No se agregan Next.js, PostgreSQL, Redis, VPS ni servicios pagos.
- **Datos.** D1 manda sobre precio, stock y venta online. `src/data/products.js` aporta solo el contenido editorial. Los importes son enteros en centavos de ARS. Sin stock confirmado no hay venta.
- **Pago.** El pago lo autoriza únicamente una consulta autenticada a Mercado Pago (`GET /v1/orders/{id}`), nunca el retorno del navegador ni el cuerpo del webhook. El webhook exige HMAC válido (ID original o en minúsculas) y solo dispara esa consulta.
- **Stock.** El carrito no reserva: la unidad se retiene recién al confirmar el pedido. Mientras otra persona la tiene retenida, catálogo y carrito muestran «Reservado» (no «Sin stock») y vuelve a estar disponible si el pago no se completa. La reserva es atómica en SQL mediante triggers. No se envía `expiration_time`: rige el valor por defecto de Mercado Pago (24 h en producción para órdenes sin pago iniciado). Los pagos en efectivo (Rapipago/Pago Fácil) quedan habilitados y vencen a los 3 días (`config.default_payment_due_date: P3D`, mínimo recomendado por la documentación). Con un cupón generado la orden queda abierta hasta ese plazo: una unidad puede quedar retenida hasta entonces; para liberarla hay que cancelar la orden en Mercado Pago o, en pruebas, liberarla en la D1. Una reserva se libera solo cuando Mercado Pago confirma la expiración, por webhook o por el barrido diferido de cotización y panel (máximo 3 órdenes por solicitud, cada una a lo sumo cada 10 minutos).
- **Seguridad.** Access protege la Preview y el panel, con JWT verificado en el backend (emisor, audiencia, vigencia, firma y email permitido). Solo el webhook exacto tiene Bypass. Los `fetch` a terceros usan `redirect: 'manual'`. Los secretos viven solo en Cloudflare.
- **Ambientes.** `COMMERCE_MODE=test` (valor por defecto) funciona solo en el alias de Preview, con la huella `MP_TEST_ACCESS_TOKEN_SHA256`. `COMMERCE_MODE=live` funciona solo en `https://altapint.ar`, con la huella `MP_ACCESS_TOKEN_SHA256`. Cualquier otro valor apaga los pagos. Preview (`v2-commerce-foundation`) usa la D1 `altapint-commerce-sandbox` (`ff9c3029-acae-4cd2-a0ed-abba037129bc`) y credenciales de Prueba. Producción (`main`) todavía no tiene bindings ni variables comerciales.

## Configuración por ambiente

| Variable | Preview | Producción |
| --- | --- | --- |
| `COMMERCE_CATALOG_ENABLED`, `COMMERCE_OPERATIONS_ENABLED`, `COMMERCE_WEBHOOK_ENABLED` | 1 | sin definir |
| `COMMERCE_CHECKOUT_ENABLED` | 0, salvo durante una prueba | sin definir |
| `COMMERCE_RECONCILE_ENABLED` | 1 | sin definir |
| `VITE_COMMERCE_CATALOG_ENABLED` (build) | 1 | sin definir |
| `COMMERCE_MODE` | sin definir (= `test`) | `live` al activar el Gate B |
| `COMMERCE_ORIGIN` | `https://v2-commerce-foundation.altapint-ar.pages.dev` | `https://altapint.ar` al activar el Gate B |
| `ACCESS_ISSUER`, `ACCESS_AUD`, `ACCESS_ADMIN_EMAILS` | configuradas | sin definir |
| `MP_ACCESS_TOKEN`, `MP_SELLER_ID`, `MP_WEBHOOK_SECRET`, `COMMERCE_CHECKOUT_RATE_SECRET`, `COMMERCE_FULFILLMENT_OPTIONS` | configuradas (Prueba) | productivas, al activar el Gate B |
| Huella del token | `MP_TEST_ACCESS_TOKEN_SHA256` | `MP_ACCESS_TOKEN_SHA256` |

Un cambio de variable requiere redesplegar: Pages → despliegue → Manage deployment → Retry.

## Operación

- **Verificación local** (también la corre CI): `npm run build`, `node scripts/check-checkout.mjs`, `node scripts/check-access.mjs` y `bash scripts/check-pages-local.sh`.
- **Diagnóstico remoto:** `GET /api/admin/orders?verify_payment=1` con sesión de Access, en el origen de su modo. Devuelve solo booleanos (`origin_matches`, `credentials_verified`, flags).
- **Rollback de cobros:** `COMMERCE_CHECKOUT_ENABLED=0` y redesplegar (unos 40 s), o volver al despliegue anterior en Pages.
- **Rollback de datos:** Time Travel de D1. Guardar un bookmark (`/bookmark` en la consola) antes de escribir a mano.
- **Pruebas de pago:** siempre en ventana de incógnito con el comprador de prueba de Mercado Pago. En el navegador habitual está la sesión real del vendedor, con un medio de pago real guardado.

## Fusión a main y producción

La fusión de `v2-commerce-foundation` a `main` es un avance rápido (base común `7f645a8`, sin conflictos). Producción no tiene variables ni bindings comerciales. Por eso, tras fusionar, las API comerciales responden 503, el webhook responde 404 fuera del origen sandbox y la tienda queda en modo editorial con consulta por WhatsApp. Lo único que cambia para el público es el diseño editorial renovado.

**Gate A — fusionar a main (sin cobros):**
- [x] Certificación sandbox completa: pago aprobado, webhook firmado, `paid/consumed` y stock descontado una sola vez (2026-12-10).
- [ ] Diseño editorial de la rama aprobado por Federico, porque pasa a ser el sitio público.
- [ ] CI en verde sobre el último commit del PR.
- [ ] Autorización explícita de Federico para fusionar.
- [ ] Después de fusionar: el despliegue de producción termina en éxito, `https://altapint.ar` carga catálogo, imágenes y detalle, `/api/catalog` responde 503 y `main` contiene esta rama.

**Gate B — activar la compra online en producción:**
- [x] Precios y stock publicados cargados en la D1 de producción el 2026-12-17 (bookmark previo `00000001-00000000-00005144-0051f3c99fed80dfa8d938a7ee916cd5`). Venta online activada solo en los modelos con stock: Bulevar (3), Malba, Mercer, Riachuelo, Riada y Rivadavia (1 c/u). Nébula fuera del catálogo visible hasta tener fotos correctas (activos conservados en `public/catalog`; si se corre `npm run generate:products` reaparece). Federico tiene más stock por cargar.
- [x] Entrega: Flex gratis, cuatro zonas (CABA, Norte, Oeste y Sur GBA), cargadas en `COMMERCE_FULFILLMENT_OPTIONS` de producción (2026-12-17). La zona se valida por barrio o localidad (`areas`), no por código postal.
- [x] Políticas de cambios y devoluciones, privacidad, términos, datos del comercio y facturación publicados en `src/Legal.jsx` (2026-12-17). Sin domicilio publicado, por decisión de Federico. Domicilio publicado: Laprida 1933, CABA. Sin revisión de contador, por decisión de Federico. Cambiar el email a `hola@altapint.ar` cuando exista.
- [x] Cambio de código del modo producción: `COMMERCE_MODE=live`, origen fijo `https://altapint.ar` y huella propia (2026-12-11).
- [x] D1 de producción `altapint-commerce` (`dadb4fa6-f5f8-4529-8cda-fbab10e538eb`), con las cinco migraciones y el binding `COMMERCE_DB` solo en producción (2026-12-15). Los 12 SKU quedan con stock vacío y venta desactivada.
- [x] Access de producción: «ALTAPINT Admin (producción)» (`altapint.ar/admin` y `/api/admin`, solo el email autorizado) y «ALTAPINT Webhook (producción)» (Bypass solo en `/api/payments/webhook`) (2026-12-15). Falta cargar `ACCESS_ISSUER`, `ACCESS_AUD` (`f92d87ed…` del admin) y `ACCESS_ADMIN_EMAILS` al activar.
- [x] Credenciales productivas de Mercado Pago y webhook Order de producción, cargadas como secretos (2026-12-17).
- [x] Compra real chica conciliada (2026-12-17, `175514be`). Falta el reembolso.

**Rollback:**
- Cobros: `COMMERCE_CHECKOUT_ENABLED=0` en producción y redesplegar (unos 40 s).
- Sitio completo: en Pages → Deployments, el despliegue de producción anterior → *Rollback to this deployment*. El último despliegue de `7f645a8` es el punto de retorno previo a la fusión.
- Código: `git revert` del merge en `main` mediante PR.
- Datos: Time Travel de D1 con el bookmark guardado antes de cada escritura manual.

## Checkpoint 2026-12-10 (14:00 ART)

| Verificación | Resultado | Evidencia |
| --- | --- | --- |
| Aislamiento Preview/producción | PASS | API del panel: Preview → `altapint-commerce-sandbox` (`ff9c3029…`). Producción sin variables ni D1 |
| Access y vendedor de Prueba | PASS | Diagnóstico autenticado: todos los gates `true`, `sandbox_credentials_verified: true` (hoy `credentials_verified`) |
| Orden con vencimiento (`PT30M`) | PASS | Pedido `37330287-ac06-4e5b-a90f-00d930089023` vinculado a `ORDTST01M9GD85HHJTT0STGVTV827GK5`: MP aceptó la orden y la conciliación coincide |
| Idempotencia en el checkout | PASS | Reintento con la misma clave: un solo pedido nuevo |
| Reserva atómica | PASS | `bulevar-lima` pasó de 1 a 2 reservadas al crear el pedido |
| Control de venta online | PASS | Activar sin stock → 400. Activar y desactivar con revisión → 200 |
| Barrido de reservas vencidas | PASS parcial | Consultó MP por `da3dda11` y mantuvo la reserva porque la orden sigue abierta. La liberación real solo está probada en local |
| Pago sandbox | PASS | Federico pagó `37330287` a las 13:44 con el comprador de prueba (`TESTUSER…`) y la tarjeta de prueba Mastercard ****0604, titular APRO. Comprobante de MP: "Pagaste $ 37.790". La orden vieja `da3dda11` fallaba porque su pagador (`@example.com`) no es de prueba |
| Webhook firmado legítimo | PASS | Transición a las 13:44:43 sin ninguna conciliación iniciada por un administrador ni por el barrido (orden con 4 minutos). El único camino posible es el webhook, que exige firma: un POST sin firma devuelve 401. Señal procesada y eliminada (`payment_signal: 0`) |
| Conciliación a `paid/consumed` y stock | PASS | Eventos: `pending/held` 13:40:42 → `paid/consumed` 13:44:43. `bulevar-lima`: stock 2→1, reservadas 2→1 |
| Duplicados del webhook | PASS | Un solo descuento: la revisión del SKU pasó de 7 a 8 una sola vez y hay un único evento `paid`. En local: PASS |
| Restauración de flags | PASS | Preview: `COMMERCE_CHECKOUT_ENABLED=0`. Conciliación y webhook en 1 para recibir el pago pendiente |
| Restauración del SKU | Parcial | `bulevar-lima`: venta online 0, stock 1, reservadas 1 (`da3dda11`, sin pagar). Pasa a stock `NULL` cuando esa orden venza |
| CI | PASS | Build y tres verificaciones en verde |

**Datos sandbox:** bookmark previo a los cambios `00000009-00000000-0000513d-1dd24b843b11f3efb67ac7eb898da388`. Las órdenes `da3dda11` y `37330287` quedan como historial inmutable.

**Certificación sandbox: PASS.** Compra real de punta a punta con pago aprobado, webhook firmado, conciliación por GET al proveedor, consumo único de stock y panel actualizado.

**Pendiente en el camino crítico, en orden:**
1. Llevar `bulevar-lima` a stock `NULL` cuando venza `da3dda11` (requiere renovar la sesión de Access de la Preview) y revocar los accesos temporales.
2. Gate A: aprobación del diseño y autorización para fusionar.
3. Gate B: datos comerciales, cambio de modo producción e infraestructura de producción.

**2026-12-11:** modo producción configurable implementado. Pasan las cuatro verificaciones locales, incluido el aislamiento test/live. Sin cambios en Preview ni en producción.

**2026-12-15 (revalidación, sin cambios de código):** `v2-commerce-foundation` = `f805c64`, `main` = `7f645a8`, 0 commits de retraso, PR #1 abierto en Draft y mergeable, sin revisiones; CI en verde sobre `f805c64`. Local (Node 22): `npm ci`, `npm run build`, `check-checkout`, `check-access`, `check-pages-local` (cinco migraciones) y `git diff --check` en PASS; sin secretos en el árbol. Catálogo: 12 modelos y 132 activos (108 webp + 24 mp4) presentes. QA visual del build local en 1440 y 390 px, movimiento reducido: sin scroll horizontal, sin imágenes rotas, 12 fichas abren con 2 videos cada una, foco visible. Sin acceso a la Preview (Access) ni a Cloudflare/Mercado Pago desde este entorno: orden `da3dda11` y accesos temporales siguen sin verificar.
**Observaciones abiertas (no bloquean el Gate A):** (1) resuelta el 2026-12-15: con el catálogo comercial apagado las tarjetas muestran «Consultar disponibilidad» en lugar de «Disponible», porque no hay stock confirmado; el precio publicado se mantiene. (2) Falta `<link rel="icon">`: el navegador pide `/favicon.ico` y recibe 404; espera el favicon original de marca.

**2026-12-15 (Gate A cumplido):** diseño aprobado y fusión autorizada por Federico. PR #1 fusionado en `main` (`86d41ba`); Cloudflare Pages y CI en verde. Verificado en `https://altapint.ar`: carga la V2 con los 12 modelos, sin imágenes rotas, `/api/catalog`, `/api/cart/quote` y `/api/admin/catalog` responden 503, el webhook no está habilitado y no hay forma de cobrar. Rollback: redeploy del deployment anterior en Cloudflare Pages. Siguiente: Gate B (datos comerciales, D1 y Access de producción, Mercado Pago live), que requiere un token de Cloudflare.

**Accesos temporales a revocar:** token de API de Cloudflare de 7 días, JWT expuesto en una captura.

**2026-12-15 (infraestructura de producción):** creadas la D1, las dos aplicaciones de Access y el binding. Verificado en `https://altapint.ar`: `/` 200, `/api/catalog` y `/api/cart/quote` 503, `/admin` y `/api/admin/*` 302 a Access, webhook 404. El binding rige desde el próximo despliegue. Sigue pendiente de Federico: stock y precios, entrega, textos legales y credenciales de Mercado Pago live.

**2026-12-17:** carrito sin mostrar stock: si se pide más de lo disponible se baja a lo que hay y se ofrece avisar por WhatsApp. Pendiente de Federico: configurar `hola@altapint.ar` en Email Routing (el token de API no tiene permiso de DNS/Email), credenciales Mercado Pago live, fusión a main y Gate B restante.

**2026-12-17 (primera venta real):** producción cobra. Pedido `175514be` ($1.000, Mármol, comprado por un tercero desde su cuenta y celular): `pending/held` → `paid/consumed` en 23 s por webhook firmado, stock descontado una sola vez, sin señales pendientes. Los rechazos previos (tarjetas propias y ventana de incógnito, desde la cuenta del dueño) fueron del antifraude de Mercado Pago («pago sospechoso»), no del sitio. El cupón de Rapipago fue cancelado por Mercado Pago a los 30 minutos: por eso se quitó `expiration_time` y el efectivo vence a los 3 días. Mármol restaurado ($29.990, stock 0, sin venta; bookmark `00000013-00000000-00005144-8982f66aae0cdce0bf7dec377b830071`). Checkout de producción encendido.
**Pendiente:** (1) devolver los $1.000 desde Mercado Pago («Devolver dinero», operación `195903811282`) y comprobar que el sitio lo registra como revisión; (2) experiencia de compra: lista de barrios sin orden alfabético, el comprador no recibe email de confirmación (solo el código de seguimiento en `/pedido`); (3) hecho el 2026-12-17: `hola@altapint.ar` reenvía a Gmail con Email Routing y el sitio ya lo muestra; falta «Enviar como» en Gmail para responder desde esa dirección; (4) favicon de marca; (5) cupones de efectivo: si Mercado Pago cancela el pago pero la orden sigue abierta, la reserva se libera sola recién a los 4 días (red de seguridad en `verifiedTransition`); no se confirmó con datos reales qué estado informa Mercado Pago en ese caso; (6) cargar el resto del stock; (7) decidir si el checkout queda abierto al público.
**2026-12-18:** panel `/admin/orders` probado en producción (lista los pedidos). Mercado Pago avisa cada venta por la app del vendedor; el sitio no envía avisos propios. La devolución de la venta de prueba se hizo en persona, no por Mercado Pago: el flujo de devolución en vivo sigue sin probarse. Email `hola@altapint.ar` recibe y envía (Gmail).

**2026-12-17 (decisión estructural: email de confirmación al comprador):** causa raíz: el sitio solo pasa `payer.email` a Mercado Pago y no envía ningún email propio; la documentación de la Orders API no garantiza un comprobante al pagador (el tester nunca recibió uno). Alternativas evaluadas: (a) Cloudflare Email Sending: a destinatarios arbitrarios exige Workers Paid (USD 5/mes), descartada por costo fijo; (b) Brevo gratis: 300/día pero con leyenda «Sent with Brevo»; (c) **Resend gratis (elegida)**: 3.000/mes y 100/día, una API HTTP con clave Bearer, sin dependencia npm (`fetch`). Segunda pasada adversarial: el tope de 100/día alcanza para el volumen actual y un envío fallido no se pierde (se reintenta con la próxima señal de pago); requiere verificar el dominio con registros SPF/DKIM en DNS (acción de Federico, el token actual no tiene permiso DNS); el email es un tercero procesador de datos, al activarlo hay que sumar a la sección Privacidad de `src/Legal.jsx` que el email de confirmación pasa por el proveedor (no se agregó antes porque sería falso mientras el envío esté apagado); el token de seguimiento no se puede incluir porque el servidor solo guarda su hash. Implementación: `server/commerce/email.js`, migración `0006` (`confirmation_email_at`, un envío por pedido pagado, la marca se libera si el envío falla), llamada desde `reconcilePaymentSignal` sin poder romper el webhook. Apagado por defecto: solo envía con `COMMERCE_EMAIL_ENABLED=1`, `EMAIL_API_KEY` y `EMAIL_FROM` (opcionales `EMAIL_REPLY_TO` y `EMAIL_BCC`: valores previstos `hola@altapint.ar` en ambos, así las respuestas y el aviso de cada venta llegan al Gmail de Federico por el Email Routing existente, que solo recibe; Resend envía desde un subdominio propio sin tocar los MX del Routing) en secretos de Cloudflare Pages producción. Rollback: quitar `COMMERCE_EMAIL_ENABLED`. **Decisión de Code (2026-12-18): se fusiona tal cual (Resend, apagado por defecto).** La vía de Google (Email Routing + «Enviar como» de Gmail) solo sirve para que Federico reciba y responda a mano; no envía solo el comprobante al comprador, así que no reemplaza esto. El código es inerte sin `COMMERCE_EMAIL_ENABLED=1`, `EMAIL_API_KEY` y `EMAIL_FROM`, y no toca la base mientras esté apagado, de modo que fusionar no exige la migración. **Para activarlo (Federico):** (1) cuenta gratis en Resend y verificar un subdominio con los registros SPF/DKIM en el DNS de Cloudflare; (2) migración `0006` en producción (Code, con bookmark de Time Travel y autorización); (3) secretos `EMAIL_API_KEY`, `EMAIL_FROM` y variable `COMMERCE_EMAIL_ENABLED=1` en Pages producción; (4) sumar a Privacidad en `src/Legal.jsx` que el mail de confirmación pasa por el proveedor (UX); (5) una compra real de prueba para ver llegar el mail. **Estado: migración `0006` NO aplicada a producción; envío apagado.**

## Plan de infraestructura (Code, 2026-12-18)

Relevamiento de `server/`, `functions/`, `migrations/`, CI, scripts y producción. Carril de Code: esas carpetas; UX/UI toca `src/` y no se edita `src/commerce/*.jsx` sin avisar. **Estado real (consulta de solo lectura a D1 de producción):** 3 pedidos (2 cancelados con stock liberado, 1 pagado y consumido), 0 señales de pago pendientes, 0 reservas colgadas, stock reservado = suma de pedidos retenidos en todos los modelos. El flujo de dinero y stock es sólido: transiciones con triggers, idempotencia, webhook firmado, verificación contra Mercado Pago. Lo que sigue es robustez operativa, no corrección de errores del flujo.

**Prioridad 1 (robustez, bajo costo, hacer primero):**
1. **Barrido de pedidos vencidos fuera del panel.** `reconcileStaleOrders` corría solo al abrir `/admin/orders` o al cotizar el carrito; quien solo mira el catálogo no lo disparaba y, si nadie cotiza, un cupón de efectivo cancelado retiene la unidad para siempre y el respaldo de 4 días no se dispara. **Hecho 2026-12-18:** corre también desde `/api/catalog` con `context.waitUntil` (máx. 3 pedidos, ya limitado por `updated_at` a una consulta cada 10 min por pedido). Sin cron ni infraestructura nueva: el stock solo importa cuando alguien lo lee.
2. **Errores visibles. Hecho 2026-12-18** (`logError` en `server/commerce/http.js`, solo código de error). Antes: todos los `catch` de `functions/` devuelven 503 sin dejar rastro. Registrar `console.error` con código de error (nunca emails, domicilios, tokens ni cuerpos) para verlos en los logs de Pages.
3. **Dependencias. Hecho 2026-12-18:** `npm audit fix` (0 avisos) y `npm audit --omit=dev --audit-level=high` en CI. Antes: 4 avisos (vite crítico, solo herramientas de desarrollo; nanoid, postcss, source-map-js). `npm audit fix` y reconstruir; la compilación y los chequeos de CI lo validan. Sumar `npm audit --omit=dev --audit-level=high` a CI.

**Prioridad 2 (mantenibilidad y control de cambios):**
4. **Migraciones sin registro. Hecho 2026-12-18:** el diagnóstico `GET /api/admin/orders?verify_payment=1` suma `schema: { checkout_0005, confirmation_email_0006 }` (o `null` si no hay base). Producción tiene 0001–0005; `0006` pendiente de autorización (por eso `confirmation_email_0006` da `false` hasta aplicarla). Antes: Producción no tiene tabla `d1_migrations` (se aplicaron por API). Riesgo de código desplegado sin migración. Mostrar en el diagnóstico `?verify_payment=1` si existen las columnas esperadas (p. ej. `confirmation_email_at`) y anotar en esta sección qué migraciones tiene cada base (producción: 0001–0005; `0006` pendiente de autorización).
5. **Encabezados de seguridad. Hecho 2026-12-18** en `public/_headers`: CSP estricta (`default-src 'self'`; scripts, estilos, fuentes, imágenes `+data:`, video y `connect-src` solo propios; `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`; sin `form-action` ni `navigate-to`, así la redirección a Mercado Pago no se bloquea), HSTS (1 año, sin subdominios ni preload) y Permissions-Policy. Probada con el build comercial: home, ficha con videos, carrito, checkout y `/pedido` sin violaciones; un script en línea de prueba sí se bloquea. **Excepción (descubierta en producción):** Cloudflare inyecta su Web Analytics (`static.cloudflareinsights.com/beacon.min.js`, envía a `cloudflareinsights.com`) y no se ve en un build local; se permite solo ese origen en `script-src` y `connect-src`. **Regla para UX/UI:** sin `<script>` ni `style` en línea, sin recursos de terceros (fuentes autoalojadas); si algo necesita otro origen, avisar a Code en vez de aflojar la política. Antes: `public/_headers` solo tiene `nosniff`, `Referrer-Policy` y `X-Frame-Options`. Sumar `Content-Security-Policy` (probar con Mercado Pago, que es una redirección y no un iframe), `Permissions-Policy` y `Strict-Transport-Security`.
6. **Acoplamiento servidor-interfaz. Documentado 2026-12-18** con un comentario en `server/commerce/orders.js`; no se mueve `src/data/products.js`. Antes: `server/commerce/orders.js` importa `src/data/products.js` para validar SKU y títulos. Funciona; documentarlo y evitar que un cambio de UX rompa el servidor (la prueba de CI ya lo cubre).

**Prioridad 3 (escala, cuando haya tráfico):**
7. **Retención de stock por abuso (Turnstile: pedido a UX/UI, no se edita `Checkout.jsx` desde Code).** Qué haría falta en `Checkout.jsx`: un widget de Cloudflare Turnstile encima del botón de pago, con la clave pública en `VITE_TURNSTILE_SITE_KEY`, y enviar el token como `turnstile_token` en el cuerpo del POST a `/api/checkout`; Code lo verifica en el servidor con el secreto `TURNSTILE_SECRET` (siteverify). Requiere abrir la CSP a `challenges.cloudflare.com` (`script-src` y `frame-src`), cambio de Code y de `_headers`. Requiere además que Federico cree el widget (gratis) en el panel de Cloudflare. Sin definir fecha: se hace cuando haya tráfico real. El riesgo: Cada intento de checkout (4 por IP cada 10 min, 40 globales) retiene la unidad hasta que Mercado Pago vence la orden (24 h): alguien podría acaparar modelos de una unidad. Mitigación gratuita: Cloudflare Turnstile en el checkout (toca `src/commerce/Checkout.jsx`: coordinar con UX) y liberar reservas sin orden en el proveedor tras 25 h (hoy quedan para recuperación manual).
8. **Respaldos.** D1 Time Travel guarda 7 días en plan gratis. Antes de cada cambio manual: bookmark (ya es la regla); sumar una exportación periódica (`d1 export`) cuando haya ventas regulares.
9. **Datos personales.** El domicilio y email del comprador quedan en `fulfillment_snapshot` sin plazo de borrado. Definir plazo y un procedimiento manual de eliminación a pedido (compromiso ya publicado en Privacidad).
10. **Email de confirmación:** ver la decisión del 2026-12-17 (activación pendiente de Federico: Resend, DNS, migración `0006`, secretos).

**Pedidos de UX/UI a Code (2026-12-18):** (a) *código de seguimiento corto:* el token de 64 hex es la credencial y no se puede acortar sin debilitarla (un código corto sería adivinable). Alternativa implementada: `/api/checkout` (GET con token) devuelve `reference`, los primeros 8 caracteres del número de pedido (el mismo `#175514be` del email), que no es credencial y sirve para soporte; mostrar `reference` como «Pedido #…» y dejar el token plegado. (b) *imágenes por tamaño:* no se corre ningún script que escriba en `public/catalog/` sin acordar antes con UX/UI y Federico; queda pendiente, no es parte de Code por ahora.

**Checkpoint 2026-12-18 (email de confirmación activo):** migración `0006` aplicada en producción (bookmark previo `00000027-00000000-00005145-27c2059a25c430ac1709844a9a6da1bb`); pedido `175514be` marcado como ya enviado para que no reciba un comprobante viejo. Cargadas `EMAIL_API_KEY` (secreto), `EMAIL_FROM`, `EMAIL_REPLY_TO`, `EMAIL_BCC` y `COMMERCE_EMAIL_ENABLED=1`; redeploy verificado (home, `/api/catalog`, `/api/checkout` 200; webhook sin firma 401). Privacidad ya menciona a Resend (PR #23). **Sin probar con un envío real:** Federico decidió esperar la primera venta real. Al entrar esa venta: confirmar que la copia oculta llega a `hola@altapint.ar`, que el mail del comprador no cae en spam y que `confirmation_email_at` queda cargado en el pedido. Rollback: quitar `COMMERCE_EMAIL_ENABLED` y redeployar.
