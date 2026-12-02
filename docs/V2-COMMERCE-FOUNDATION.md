# ALTAPINT.AR — V2 Commerce Foundation
Fecha: 2026-12-02. Estado: NO_IMPORT — decisión de producción no cerrada.
## Regla obligatoria
AGENTS.md en raíz es normativo: investigación inicial → validación → selección provisional → SEGUNDA investigación independiente/adversarial → revalidación → implementación. Si cambia la selección, repetir la revisión. No importar motores antes de decisión cerrada.
Antes de importar cualquier motor, verificar tres dimensiones independientes: (1) madurez, licencia, mantenimiento y casos productivos; (2) integración Argentina/ARS/Mercado Pago, versión compatible y seguridad del ciclo de pago; (3) despliegue sostenible, cuotas, costos, persistencia y acceso efectivo. Registrar evidencia y límites; no dar por comprobada la ejecución si solo se leyó documentación. Si una dimensión bloquea, no importar, no crear ramas ni workflows exploratorios, no contratar nada. Una decisión, un motor, una rama de implementación temporal, un PR final. No duplicar docs. Validación breve por entrega, no auditorías recurrentes.
## Estado y corrección
Repositorio original React/Vite/Tailwind, catálogo editorial estático, dominio y activos conservados. Minshop se importó prematuramente; removidos commerce/, scripts/mount-commerce.sh y .github/workflows/import-commerce-v2.yml en commit b71fda02c18bbf6fa9eba7cc48d67d1598ec4b61. Readback: los tres caminos devuelven 404 y src/App.jsx permanece intacto. main no modificado. No otro motor instalado ni desplegado.
## Decisión
Medusa DTC oficial es candidato preferido por arquitectura y adopción (MIT, backend y storefront Next.js, APIs/módulos, admin, catálogo, inventario, carrito, pedidos). El starter inspeccionado usa Medusa 2.23.1. NicolasGorga/medusa-payment-mercadopago es WIP y sus peers declaran 2.21.0; documenta pruebas en Uruguay, no Argentina. @ia-erp/medusa-payment-mercadopago declara Checkout Pro Argentina, ARS, webhooks firmados y reembolsos; compatibilidad y comportamiento no verificados en ejecución. Medusa requiere Node persistente, PostgreSQL y Redis para despliegue productivo recomendado. Render Free desaconsejado para producción. No se ha identificado infraestructura gratuita, persistente y confiable que cumpla todos los requisitos. No se autoriza gasto. Por tanto Medusa es preferencia técnica, NO selección definitiva. Minshop y Storecraft son opciones Cloudflare de menor evidencia de adopción; no reimportar sin superar los mismos criterios. Tiendanube Inicial no permite Mercado Pago en Argentina, ni satisface propiedad del motor. Desarrollo propio descartado como primera opción porque traslada responsabilidad de inventario, pagos y pedidos a nuestro código.
## Segunda investigación independiente — 2026-12-02
Se buscaron alternativas omitidas y argumentos en contra de Medusa con repositorios, documentación de proveedores, issues de seguridad y discusión independiente.
- Payload CMS: nueva alternativa relevante, starter ecommerce oficial con Next.js, Tailwind, admin, Stripe y adaptadores. El README lo marca BETA; issues #17866 y #18288 describen validación de variantes/inventario, y advisory GHSA-8r29-2mp2-pmrw sobre confirmación de órdenes. No asumir que siguen abiertos o afectan todas las versiones. Cloudflare template tiene restricciones de tamaño/CPU en Free (10 ms CPU por invocación); no se confirmó el starter ecommerce sobre Free ni adaptador Mercado Pago maduro. No supera a Medusa por motor comercial ni costo confirmado.
- Merchant (ygwyg/merchant): API-first para Workers, inventario/checkout/pedidos y Stripe, no evidencia comparable de adopción ni adaptador MP verificado. Storecraft y Minshop mantienen ventaja de despliegue serverless, no madurez equivalente demostrada.
- WooCommerce: alternativa madura con plugin oficial de Mercado Pago (mercadopago/cart-woocommerce), mejor evidencia para pagos argentinos; necesita servidor PHP/MySQL sostenible no identificado y exige mantener WordPress/plugins. No hay hosting existente personal confirmado. Bagisto, Saleor y Vendure también requieren infraestructura persistente; no resuelven cero costo por sí solos.
- Oracle Always Free ofrece 2 OCPU/12 GB ARM según cuota actual; capacidad regional no garantizada y recuperación de instancias ociosas posible. No es un compromiso de continuidad. Cloud Run tiene cuota gratis y scale-to-zero, pero los workers persistentes y demás recursos tienen condiciones/costos separados. Render Free excluido para producción por recomendación del proveedor. No se validó hosting persistente gratis. Medusa publica ejemplos de producción desde USD 29/mes; no es presupuesto aprobado.
- Caso independiente Reddit: comercio de 10–20 productos con presupuesto cercano a cero. Participantes recomiendan evitar recrear carrito/órdenes y advierten sobre el costo operativo de Medusa. Evidencia anecdótica, no garantía.
- Mercado Pago: paquete @ia-erp declara Checkout Pro ARS, firma, monto/moneda y reembolsos, pero sin verificación de código/compatibilidad/ejecución suficiente para autorizar pagos; el plugin Nicolas Gorga declara WIP y validación Uruguay. WooCommerce sí ofrece integración oficial. MP dispone además de documentación y plugin para agentes, no sustituye verificación del flujo.
Resultado de revalidación: Medusa DTC conserva prioridad técnica; WooCommerce es competidor si existe hosting PHP personal sin costo incremental; ninguno cumple hoy todas las restricciones comprobadas. NO_IMPORT. No ampliar el alcance con más motores o un desarrollo propio apresurado. Próxima acción decisiva: verificar alojamiento personal existente o una opción de producción sin gasto autorizado y verificar combinación de versiones MP; si no existe, elevar explícitamente el conflicto costo/madurez para decisión, sin contratar. 
Fuentes de la segunda investigación:
https://github.com/payloadcms/payload/blob/main/templates/ecommerce/README.md
https://github.com/payloadcms/payload/issues/17866
https://github.com/payloadcms/payload/issues/18288
https://github.com/payloadcms/payload/security/advisories/GHSA-8r29-2mp2-pmrw
https://developers.cloudflare.com/workers/platform/limits/
https://github.com/ygwyg/merchant
https://github.com/mercadopago/cart-woocommerce
https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm
https://cloud.google.com/run/pricing
https://medusajs.com/kb/migrations-and-platforms/ecommerce-backend-cost
https://www.reddit.com/r/medusajs/comments/1xgq14t/first_client_ecommerce_store_1020_products/
## Contrato de arquitectura tras decidir
Un monorepo, un motor, una base comercial. Utilizar la organización nativa del starter, no forkear ni reescribir su núcleo; UI y lógica de negocio separadas, SDK/API tipada. Proveedores de pagos y logística aislados; tokens, primitives, componentes y motion centralizados. No duplicar CSS, fuentes de verdad, rutas comerciales ni dependencias. Mantener AGENTS.md y README del starter adaptados, lockfile, versiones fijadas; no crear docs dispersos. PR, revisión de cambios críticos y build; protección de main a configurar/verificar cuando corresponda. Secrets fuera del repositorio público; acceso admin restringido; backups y rollback. Mantener dominio y assets hasta reemplazo aprobado.
## Alcance funcional
Catálogo real, variantes, stock, carrito, checkout invitado ARS, tarifas de envío/retiro, seguimiento, panel de gestión de productos y pedidos, confirmaciones, reembolsos, conciliación, privacidad, facturación ARCA según régimen y botón de arrepentimiento. Mercado Pago Checkout Pro preferido: totales server-side, referencia de pedido, webhook autenticado y verificación contra proveedor, moneda/importe/estado, idempotencia, reservas concurrentes y expiración, aprobación tardía y contracargos. No guardar tarjetas. No confundir retorno de checkout con cobro confirmado. No habilitar cobros antes de conectar credenciales reales y verificar flujo mínimo. Transferencia opcional si se define conciliación. UX premium después de motor, respetando Brand Book, accesibilidad y rendimiento. No ciclos de QA separados; demostración usable por propietario y comprobaciones mínimas de integridad antes de cobrar.
## Evidencia
https://github.com/medusajs/dtc-starter
https://github.com/medusajs/medusa/releases
https://medusajs.com/blog/tekla
https://docs.medusajs.com/learn/deployment/general
https://render.com/docs/free
https://medusajs.com/integrations/nicogorga-mercadopago
https://github.com/NicolasGorga/medusa-payment-mercadopago
https://www.npmjs.com/package/@ia-erp/medusa-payment-mercadopago
https://github.com/ddyy/minshop
https://github.com/store-craft/storecraft
https://ayuda.tiendanube.com/es_AR/123482-planes/que-funcionalidades-incluye-el-plan-gratuito-de-tiendanube
