# ALTAPINT.AR — Comercio V2: estado, decisiones y operación

Documento canónico único. Se actualiza reemplazando el estado, no agregando bitácora: la historia de cada cambio vive en git y en sus PR. Versión extensa anterior: `git show 3a05f01:docs/V2-COMMERCE-FOUNDATION.md`.

## Objetivo y criterio de terminado

Vender los anteojos de ALTAPINT.AR en `altapint.ar` con Mercado Pago en ARS. Federico opera precios, stock, venta online y pedidos sin programar. Está terminado cuando hay una primera venta real conciliada, con rollback probado.

## Decisiones vigentes

- **Arquitectura.** Se conserva la aplicación React + Vite + Tailwind en Cloudflare Pages. Se suman Pages Functions (`functions/api/*`), D1 como única fuente comercial, Mercado Pago Checkout Pro mediante Orders API y Cloudflare Access para administrar. Se descartaron Medusa, WooCommerce y otros motores completos por complejidad, infraestructura y costo. No se reconsidera sin un impedimento estructural demostrado. No se agregan Next.js, PostgreSQL, Redis, VPS ni servicios pagos.
- **Datos.** D1 manda sobre precio, stock y venta online. `src/data/products.js` aporta solo el contenido editorial. Los importes son enteros en centavos de ARS. Sin stock confirmado no hay venta.
- **Pago.** El pago lo autoriza únicamente una consulta autenticada a Mercado Pago (`GET /v1/orders/{id}`), nunca el retorno del navegador ni el cuerpo del webhook. El webhook exige HMAC válido (ID original o en minúsculas) y solo dispara esa consulta.
- **Stock.** La reserva es atómica en SQL mediante triggers. Las órdenes vencen a los 30 minutos (`expiration_time: PT30M`). Una reserva se libera solo cuando Mercado Pago confirma la expiración, por webhook o por el barrido diferido de cotización y panel (máximo 3 órdenes por solicitud, cada una a lo sumo cada 10 minutos).
- **Seguridad.** Access protege la Preview y el panel, con JWT verificado en el backend (emisor, audiencia, vigencia, firma y email permitido). Solo el webhook exacto tiene Bypass. Los `fetch` a terceros usan `redirect: 'manual'`. Los secretos viven solo en Cloudflare.
- **Ambientes.** Preview (`v2-commerce-foundation`) usa la D1 `altapint-commerce-sandbox` (`ff9c3029-acae-4cd2-a0ed-abba037129bc`) y credenciales de Prueba. Producción (`main`) no tiene bindings ni variables comerciales.

## Configuración por ambiente

| Variable | Preview | Producción |
| --- | --- | --- |
| `COMMERCE_CATALOG_ENABLED`, `COMMERCE_OPERATIONS_ENABLED`, `COMMERCE_WEBHOOK_ENABLED` | 1 | sin definir |
| `COMMERCE_CHECKOUT_ENABLED` | 0, salvo durante una prueba | sin definir |
| `COMMERCE_RECONCILE_ENABLED` | 1 | sin definir |
| `VITE_COMMERCE_CATALOG_ENABLED` (build) | 1 | sin definir |
| `COMMERCE_ORIGIN` | `https://v2-commerce-foundation.altapint-ar.pages.dev` | sin definir |
| `ACCESS_ISSUER`, `ACCESS_AUD`, `ACCESS_ADMIN_EMAILS` | configuradas | sin definir |
| `MP_ACCESS_TOKEN`, `MP_TEST_ACCESS_TOKEN_SHA256`, `MP_SELLER_ID`, `MP_WEBHOOK_SECRET`, `COMMERCE_CHECKOUT_RATE_SECRET`, `COMMERCE_FULFILLMENT_OPTIONS` | configuradas (Prueba) | sin definir |

Un cambio de variable requiere redesplegar: Pages → despliegue → Manage deployment → Retry.

## Operación

- **Verificación local** (también la corre CI): `npm run build`, `node scripts/check-checkout.mjs`, `node scripts/check-access.mjs` y `bash scripts/check-pages-local.sh`.
- **Diagnóstico remoto:** `GET /api/admin/orders?verify_payment=1` con sesión de Access. Devuelve solo booleanos.
- **Rollback de cobros:** `COMMERCE_CHECKOUT_ENABLED=0` y redesplegar (unos 40 s), o volver al despliegue anterior en Pages.
- **Rollback de datos:** Time Travel de D1. Guardar un bookmark (`/bookmark` en la consola) antes de escribir a mano.
- **Pruebas de pago:** siempre en ventana de incógnito con el comprador de prueba de Mercado Pago. En el navegador habitual está la sesión real del vendedor, con un medio de pago real guardado.

## Checkpoint 2026-12-10

**Hecho:**
- Aislamiento de Preview y producción — validado por API del panel.
- Gate de Access y vendedor de Prueba — validado. El diagnóstico devolvió `sandbox_credentials_verified: true`.
- Pedido sandbox `da3dda11-a72a-481d-84be-476aae7e0022` ($1.000, `bulevar-lima`, retiro) vinculado a `ORDTST01M9F59NBWGWVV9JC7ZR7VAH4Q` — validado. La conciliación del 10/12 confirmó vendedor, monto, moneda y referencia; la orden sigue pendiente.
- Interfaz de administración: faltaba `VITE_COMMERCE_CATALOG_ENABLED` en Preview — corregido y redesplegado.
- Vencimiento de órdenes, liberación diferida y control de venta online (`ffbe239`) — probado en local y publicado en Preview.

**Estado de datos sandbox:** `bulevar-lima` con stock 1, reservado 1 y venta deshabilitada. Bookmark previo a cambios: `00000009-00000000-0000513d-1dd24b843b11f3efb67ac7eb898da388`.

**Pendiente en el camino crítico, en orden:**
1. Pagar `da3dda11` en incógnito con el comprador de prueba (Federico).
2. Acreditar webhook firmado, transición a `paid/consumed`, stock 1→0, reenvío sin doble descuento y vista en el panel. Restaurar el SKU.
3. Comprobar en Preview que Mercado Pago acepta `expiration_time` con un checkout nuevo.
4. Aprobar el diseño de la tienda, el carrito y el checkout (Federico).
5. Cargar datos comerciales reales: stock, precios, entregas, políticas, datos del comercio y facturación (Federico).
6. Preparar la producción en un único cambio: origen y modo `live` configurables, D1 de producción, Access para `altapint.ar/admin` y credenciales productivas.
7. Integrar a `main` mediante PR con los flags apagados, hacer una compra real chica con reembolso y probar el rollback. Requiere autorización explícita.

**Gates:** pagos reales, merge a `main`, DNS y credenciales productivas solo con autorización explícita de Federico.

**Accesos temporales a revocar al cerrar el paso 2:** el token de API de Cloudflare de 7 días y el JWT expuesto en una captura.
