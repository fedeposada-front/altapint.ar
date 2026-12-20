# Relevamiento UX/UI y plan de mejora

Carril UX/UI del plan vigente de `docs/V2-COMMERCE-FOUNDATION.md` (no es una hoja de ruta alternativa). Alcance: `src/`, estilos y textos. Infraestructura (`server/`, `functions/`, `migrations/`, CI) es del carril de Code.

Fecha: 2026-12-17. Base: `main` en `df429e7`. Marca: `docs/contexto/` (precedencia en `CONTRADICCIONES-Y-PRECEDENCIA.md`).

## Cómo se relevó

Build con `VITE_COMMERCE_CATALOG_ENABLED=1`, API simulada (`/api/catalog`, `/api/cart/quote`, `/api/checkout`), Chrome real a 1440, 768 y 390 px: home, filtros, ficha, carrito, checkout (retiro y envío), `/pedido` en 6 estados (pendiente, pagado, cancelado, en revisión, 404, sin código), información legal, teclado y métricas (scroll horizontal, áreas táctiles, fuente cargada, resolución de imágenes, CLS, peso). No se probó pago real ni producción. Capturas locales, no versionadas.

## Lo que ya está bien (no tocar)

- Sin scroll horizontal en ningún ancho; sin errores de consola; CLS 0; carga en ~60 ms local.
- Un solo `h1`, jerarquía de títulos correcta, todas las imágenes con `alt`, foco visible (2 px) en todo el recorrido por teclado, enlace "Saltar al catálogo", respeto de `prefers-reduced-motion`.
- Imágenes con resolución suficiente para su tamaño en pantalla (0 de 15 por debajo de lo necesario en 1x).
- Dirección visual: héroe oscuro con retratos, producto protagonista, interfaz callada. Coherente con la marca.
- Pantalla de pedido (PR #12): estados claros, código copiable, contacto.

## Hallazgos por criticidad

### P0 — Afectan la compra o la confianza

| # | Hallazgo | Evidencia | Arreglo |
|---|---|---|---|
| 1 | El botón de pago dice **"Confirmar pedido de prueba"**. Un comprador real lo lee como un simulacro. | `Checkout.jsx`, captura checkout | "Ir a pagar · $ total" |
| 2 | Tras enviar, se lleva a `/pedido` y recién ahí aparece "Continuar a Mercado Pago": un paso extra antes de pagar. | `window.location.assign('/pedido')` | Redirigir a `checkout_url` si el origen es `https://www.mercadopago.com.ar`; si no, `/pedido`. |
| 3 | Las tarjetas y la ficha dicen **"Disponible para consultar"** aunque se puede comprar. Contradice el carrito. | `useCommercialCatalog.js` `stockLabels` | "Disponible" |
| 4 | Aviso del carrito: "Volaron todos de la facha… Aprovechá y llevátelo" mete urgencia y chiste; la marca pide voz sobria. | `Cart.jsx:86`, contradicciones fila 9 | Texto neutro: "Queda una unidad." |
| 5 | `window.confirm` en el seguimiento ("¿Guardaste el código…?", "¿Querés solicitar la devolución…?"): diálogos del navegador, rompen el tono y se bloquean en algunos móviles. | `Checkout.jsx` | Confirmación en línea. |

### P1 — Sensación de producto premium

| # | Hallazgo | Evidencia | Arreglo |
|---|---|---|---|
| 6 | **Tipografía**: el CSS declara `Satoshi, Inter, system-ui` pero no carga ninguna fuente (`document.fonts` vacío). Cada visitante ve su fuente del sistema; el diseño no es el mismo para todos. (En este relevamiento se vio Inter solo porque está instalada en la máquina de pruebas.) | métricas `fontsLoaded: []` | Inter autoalojada (OFL), pila `"Helvetica Neue", Inter, system-ui`, `font-display: swap`. Decisión aprobada (ver abajo). |
| 7 | **Imagen de producto con bandas**: el recurso es 9:16 con fondo off-white (~245–253) dentro de un recuadro cuadrado gris `#F6F5F3` con `object-fit: contain`; se ven dos franjas laterales de distinto tono en tarjetas, ficha y carrito. | capturas catálogo y ficha | Recuadro 4:5 o fondo del contenedor igual al del recurso; no recortar el producto. |
| 8 | **Precios con decimales** ("$ 43.690,00"). El precio es entero; los ",00" ensucian. | tarjetas, ficha, carrito, checkout | Formato sin decimales cuando son cero. |
| 9 | **Botones de la ficha**: ícono a la izquierda y texto a la derecha a todo el ancho (`justify-between`); en móvil "Agregar" y "WhatsApp" son idénticos (ambos negros), sin jerarquía. | captura ficha móvil | Texto centrado; WhatsApp secundario (contorno). |
| 10 | **Carrito arriba de todo**: se abre por encima del héroe y empuja la página; en móvil el usuario ve el carrito y luego el héroe debajo. Sin cierre claro tras agregar. | capturas carrito | Panel lateral o cajón con fondo atenuado, foco atrapado y cierre con Esc. Cambio mayor: lote propio. |
| 11 | **Ficha en línea**: se abre encima de la grilla y se pierde el contexto; la galería muestra 9 imágenes + 2 videos en columna. | capturas ficha | Galería con miniaturas y una imagen grande; videos al final. |
| 12 | **Hex de 64 caracteres** como "código de seguimiento" a la vista. Es el token; no se puede acortar sin cambiar el backend. | capturas pedido | Mostrarlo plegado ("Ver código") con el botón copiar visible; el código acortado queda para Code. |
| 13 | En `/pedido` pagado en móvil, "Volver a comprar" y "Solicitar devolución" quedan desalineados (alturas y estilo distintos); en pendiente y cancelado no hay camino de vuelta a la tienda salvo el logo. | `m-10-pedido-paid` | Misma altura; "Volver a la tienda" siempre. |
| 14 | Fechas del historial en UTC crudo (`2026-12-17 21:14:05 UTC`). | `Checkout.jsx` | Hora local de Buenos Aires, formato legible. |

### P2 — Pulido

| # | Hallazgo | Arreglo |
|---|---|---|
| 15 | Áreas táctiles bajo 44 px: íconos del menú 20×20, logo 30 px de alto, "Información legal" 18 px, "Volver arriba" 16 px de ancho (8 elementos por vista). | `min-height/min-width: 44px` con padding, sin cambiar el aspecto. |
| 16 | Menú solo con íconos (rejilla, gema, bolsa, burbuja): "Identidad" es críptico para quien no conoce la marca. | Texto en escritorio ("Colección", "Marca", "Contacto"); íconos en móvil con `aria-label`. |
| 17 | `index.html` dice "consultá por WhatsApp" aunque el sitio vende online; falta imagen Open Graph. | Meta description y OG acordes a la compra online. |
| 18 | Peso: ~3,8 MB en la home; el héroe descarga 2 imágenes de ~1,5 MB (la segunda se oculta en móvil pero se descarga). | Servir tamaños menores (`srcset`) y no cargar la segunda en móvil. Requiere regenerar recursos: coordinar con Federico. |
| 19 | Tinta: el código usa `#111111`; la decisión de marca es `#0A0A0A`. Gris secundario `#8A8A86` no cumple AA (3,47:1): se mantiene `#575757` (7,23:1). | Unificar tokens en `index.css`. |
| 20 | Contraste del texto de `figcaption` y del contador "11 modelos" sobre fondos claros: revisar tras unificar tokens. | Verificar con herramienta antes de cambiar. |

## Decisiones aprobadas por Federico (2026-12-17) y registradas

Contradicciones filas 7, 8, 9 y 15 de `docs/contexto/CONTRADICCIONES-Y-PRECEDENCIA.md`:

1. Tipografía: familia Helvetica Neue; en web `"Helvetica Neue"`, luego Inter autoalojada; Satoshi descartada.
2. Paleta de interfaz: blanco, tinta `#0A0A0A`, grises neutros, sin color de acento; el color lo ponen los anteojos.
3. Voz: sobria, breve, sin chistes ni urgencia; lunfardo solo si suma.
4. `index.html`: la descripción debe reflejar la compra online.

5. Frase principal: «Anteojos, nada más.»; secundarias «Marcos distintos.» y «El color lo pone el anteojo.» (fila 13).
6. Logo: los masters están en `docs/contexto/01-identidad-y-marca/logos/`; el del sitio ya es fiel al master (fila 14).

No quedan decisiones de marca pendientes de Federico para los lotes A–D.

## Plan por lotes

Cada lote: PR chico, CI verde, verificado en navegador a 1440/390. No se mezclan con infraestructura. Ningún lote activa pagos, gastos ni cambios de producción por sí solo.

| Lote | Contenido | Hallazgos | Riesgo |
|---|---|---|---|
| **A. Compra clara** (hecho, PR de lote A) | Texto del botón de pago, redirección directa a Mercado Pago, etiqueta "Disponible", aviso de carrito sobrio, confirmaciones en línea, fechas locales, precios sin ",00", botones de pedido alineados | 1–5, 8, 13, 14 | Bajo (solo `src/`); el #2 toca el flujo de pago: probar con el simulador antes de fusionar |
| **B. Base visual** (hecho, PR de lote B; el hallazgo 9 sobre botones idénticos era un efecto de hover en la captura: se corrigió el centrado y el hover solo aplica con puntero) | Fuente cargada, tokens de tinta, recuadro de imagen sin bandas, botones de la ficha, áreas táctiles | 6, 7, 9, 15, 19, 20 | Bajo |
| **C. Estructura** (hecho, PR #21) | Carrito como cajón, ficha con galería ordenada, navegación con texto, código de seguimiento plegado | 10–12, 16 | Medio: cambia la composición; revisión visual con Federico |
| **D. Descubrimiento y peso** (parcial: descripción del sitio y segunda imagen del héroe en carga diferida; faltan imagen para compartir en redes y tamaños por dispositivo, que necesitan archivos nuevos de Federico/Code) | Meta/OG, imágenes por tamaño | 17, 18 | Medio: depende de regenerar recursos |

| **E. Fluidez y microinteracciones** (hecho, PR de lote E) | Cajón con entrada y salida, imágenes con fundido al cargar, aparición de la ficha y de la grilla al filtrar, tarjetas que aparecen al desplazarse (solo navegadores con línea de tiempo por scroll), contador del carrito que reacciona, botones con respuesta al presionar. Solo `opacity` y `transform`; todo se apaga con «reducir movimiento». | — | Bajo |

| **F. Ficha como capa** (hecho, PR de lote F) | La ficha se abre sobre la página (como el carrito) en vez de insertarse arriba de la grilla: la página de atrás no se mueve, no hay desplazamiento al abrir ni al cerrar, aunque el catálogo sea larguísimo. Reemplaza la restauración de posición del PR #27. | Observación de Federico | Bajo |
| **G. Catálogo administrable desde /admin** (hecho, PR de lote G; las fotos y videos esperan la etapa 2 de Code) | Pantalla de edición de nombre, variante, categoría, descripción, especificaciones, orden y visibilidad; alta de modelos nuevos (nacen ocultos y sin venta); la tienda lee los modelos y textos de /api/catalog y usa products.js solo para fotos y respaldo; las fichas toleran modelos sin fotos | Pedido de Federico | Bajo: solo src/. Crear un modelo real en producción queda para su primera carga |
| **H. Fotos y videos desde /admin** (hecho en código, PR de lote H; se activa cuando exista el bucket R2) | Subir fotos (recorte 9:16 y WebP en el navegador) y videos MP4, reordenar y borrar por modelo; la tienda usa los archivos subidos y, si no hay, las fotos del repositorio; sin almacenamiento el panel avisa y sigue funcionando | Pedido de Federico | Bajo: solo src/. Hasta conectar R2 no cambia nada visible |

Orden: A, B, C, D, E, F. Después de cada lote se actualiza esta tabla (marcar hecho) y se informa con HECHO / VERIFICADO / PENDIENTE.

## Coordinación con el carril de Code

- Los lotes A y C tocan `src/commerce/*.jsx`: avisar antes de abrir PR para no pisar cambios de Code.
- Pedido a Code: código de seguimiento corto (hoy es el token completo de 64 hex) y tamaños de imagen derivados, si convienen a su plan.
- Correo de confirmación: decisión de canal y activación son de Code y Federico; ver el párrafo del 2026-12-17 en `V2-COMMERCE-FOUNDATION.md`.
