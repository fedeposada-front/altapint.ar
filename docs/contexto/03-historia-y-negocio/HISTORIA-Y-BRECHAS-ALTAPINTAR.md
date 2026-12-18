# ALTAPINT.AR — historia, evolución y brechas conocidas

## Identidad y proyecto
Proyecto propio de Federico Posada, independiente de FA.ESTUDIO y de cualquier cliente laboral. Marca argentina de anteojos con enfoque editorial, porteño y cultural.

## Timeline documental
- 18/05/2026: Brand Core, Visual System, Product Output System y Lifestyle System.
- 19/05/2026: versiones sucesivas del agente creativo; Detail Grid; Quality Control; Motion Editorial. No fusionar versiones automáticamente.
- 27/05/2026: tarjeta A6 v2 con “entrá distinto” y copy de agradecimiento.
- 27/10/2026: informe de rentabilidad PARCIAL; sin conciliaciones de ventas, costo proveedor/factura vigente o stock para calcular contribución.
- 02/12/2026: POS-07 histórico; se buscó decidir si reutilizar o reconstruir el ecommerce y resolver la restricción de costo fijo cero.
- 02/12/2026: investigación técnica extensa concluyó temporalmente NO_IMPORT de motores externos por el conflicto entre madurez, Mercado Pago Argentina, infraestructura robusta y costo fijo cero.
- 05/12/2026 en adelante: el proyecto avanza sobre una implementación propia React/Vite/Tailwind + Cloudflare Pages Functions + D1 + Mercado Pago. El checkpoint NO_IMPORT quedó superado por decisiones e implementación posteriores; no es la situación técnica vigente.
- 07/12/2026: Book Comercial V2 de FA.ESTUDIO presenta ALTAPINT.AR como proyecto propio de Federico, catálogo editorial de 12 modelos con filtros y fichas de consulta.
- Diciembre 2026: ecommerce evoluciona con carrito, checkout, seguimiento, administración y pagos; consultar documento V2 canónico para el estado más reciente.

## Catálogo observado en GitHub
Carpetas:
Acuario — Cian Lima
Bulevar — Lima
Cairo — Mandarina Humo
Liniers — Carey Habana
Malba — Rosa Mosaico
Mármol — Botánico
Mercer — Mandarina
Nébula — Rubí
Ravena — Esmeralda Chicle
Riachuelo — Hueso Carbón
Riada — Mandarina
Rivadavia — Petróleo

El array `src/data/products.js` tenía 11 entradas activas, sin Nébula. La documentación V2 registra que Nébula se retiró del catálogo visible hasta disponer de fotografías correctas. Los 12 directorios siguen conservados en `public/catalog/`.

## Brecha comercial crítica
El informe del 27/10/2026 no pudo calcular rentabilidad por SKU. No había reportes de ventas conciliados, identificadores suficientes para unir publicaciones/operaciones a modelos, cargos y logística desglosados, costo de compra vigente, embalaje, devoluciones, impuestos y stock. No existe base documental para declarar rentable un modelo específico. Las fichas de producto con precio o estado “disponible” son históricas y no acreditan la operación actual.

## Diferencias entre fuentes de producto
Los campos de precio de `public/catalog/<slug>/product.md` difieren del `src/data/products.js` en varios modelos. Además, la arquitectura actual define D1 como única fuente de verdad comercial para precio, stock y venta online. Por tanto, los precios y estados de los Markdown deben tratarse como legado editorial/histórico, nunca como precio o disponibilidad actual.

## Archivos que todavía no aparecen
- Moodboard original independiente.
- Imágenes exactas de referencia citadas por los prompts.
- UI Kit / UI Library consolidado.
- Todas las configuraciones originales de agentes GPT.
- Listas de proveedores, facturas, costos, reposición, stock físico y reportes primarios de Mercado Libre.
- Relato histórico del origen del negocio y decisiones fundacionales aportado directamente por Federico.

## Distinción entre hecho e hipótesis
El retrato de cliente del Brand Core es una definición de marca, no una medición de mercado. El lenguaje de producto es copy editorial, no prueba de atributos técnicos. La implementación web y el pago exitoso de una transacción no prueban rentabilidad, demanda sostenida ni operación comercial consolidada.
