# ALTAPINT.AR — V2 Commerce Foundation
Fecha: 2026-12-02. Estado: NO_IMPORT — decisión de producción no cerrada.
## Regla obligatoria
Antes de importar cualquier motor, verificar tres dimensiones independientes: (1) madurez, licencia, mantenimiento y casos productivos; (2) integración Argentina/ARS/Mercado Pago, versión compatible y seguridad del ciclo de pago; (3) despliegue sostenible, cuotas, costos, persistencia y acceso efectivo. Registrar evidencia y límites; no dar por comprobada la ejecución si solo se leyó documentación. Si una dimensión bloquea, no importar, no crear ramas ni workflows exploratorios, no contratar nada. Una decisión, un motor, una rama de implementación temporal, un PR final. No duplicar docs. Validación breve por entrega, no auditorías recurrentes.
## Estado y corrección
Repositorio original React/Vite/Tailwind, catálogo editorial estático, dominio y activos conservados. Minshop se importó prematuramente; removidos commerce/, scripts/mount-commerce.sh y .github/workflows/import-commerce-v2.yml en commit b71fda02c18bbf6fa9eba7cc48d67d1598ec4b61. Readback: los tres caminos devuelven 404 y src/App.jsx permanece intacto. main no modificado. No otro motor instalado ni desplegado.
## Decisión
Medusa DTC oficial es candidato preferido por arquitectura y adopción (MIT, backend y storefront Next.js, APIs/módulos, admin, catálogo, inventario, carrito, pedidos). El starter inspeccionado usa Medusa 2.23.1. NicolasGorga/medusa-payment-mercadopago es WIP y sus peers declaran 2.21.0; documenta pruebas en Uruguay, no Argentina. @ia-erp/medusa-payment-mercadopago declara Checkout Pro Argentina, ARS, webhooks firmados y reembolsos; compatibilidad y comportamiento no verificados en ejecución. Medusa requiere Node persistente, PostgreSQL y Redis para despliegue productivo recomendado. Render Free desaconsejado para producción. No se ha identificado infraestructura gratuita, persistente y confiable que cumpla todos los requisitos. No se autoriza gasto. Por tanto Medusa es preferencia técnica, NO selección definitiva. Minshop y Storecraft son opciones Cloudflare de menor evidencia de adopción; no reimportar sin superar los mismos criterios. Tiendanube Inicial no permite Mercado Pago en Argentina, ni satisface propiedad del motor. Desarrollo propio descartado como primera opción porque traslada responsabilidad de inventario, pagos y pedidos a nuestro código.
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
