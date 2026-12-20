# Dirección visual para generar fotos nuevas de ALTAPINT.AR

Guía única para que una herramienta de generación de imágenes (o una persona) produzca fotos nuevas que no se distingan de las publicadas. Se construyó mirando las **12 carpetas de `public/catalog/` (108 imágenes y 24 videos)**, que es exactamente lo que se publica en el sitio, y cruzándolas con los documentos de `docs/contexto/`.

Etiquetas: **[Documentado]** está escrito en un documento de marca. **[Observado]** se midió o se vio en las fotos publicadas. **[Propuesta]** es una decisión nueva que necesita el OK de Federico. Si una regla escrita no coincide con lo publicado, vale lo publicado (regla 1 de `CONTRADICCIONES-Y-PRECEDENCIA.md`; las diferencias están en las filas 16 a 18 de esa tabla).

## 0. Cómo usar este documento

Orden de lectura para la herramienta:
1. Este archivo completo.
2. La referencia visual indicada en cada sección (rutas exactas dentro de `public/catalog/`). **Las referencias no son inspiración libre: se replican composición, escala, luz y márgenes, y solo cambia el armazón nuevo** (`creativo-variante-3.txt`).
3. El brief del modelo (sección 8) y su `product.md`.

Reglas de trabajo [Documentado en `creativo-variante-3.txt` y `05_quality_control_system`]:
- Una imagen por vez, una sola persona por foto, sin collages ni mosaicos. Esperar aprobación antes de la siguiente.
- Orden: Hero front, Side left, Three quarter, Rear three quarter, Detail grid, y después las cuatro lifestyle (Hombre 01, Mujer 01, Hombre 02, Mujer 02).
- Nunca inventar materiales, medidas, UV ni especificaciones: si faltan, se piden.
- Todas las imágenes salen sin texto superpuesto, sin logos, sin números y sin etiquetas.

Entradas obligatorias que **no están en este documento**: fotos reales del armazón (si el modelo es nuevo) y su ficha técnica. Para un modelo ya existente, como Nébula, el armazón se toma de `public/catalog/nebula-rubi/hero-front.webp`, `three-quarter.webp`, `side-left.webp` y `rear-three-quarter.webp`.

## 1. Esencia de la marca (qué tiene que sentirse)

**Mensaje.** «Anteojos, nada más.» El producto es el protagonista y el color lo pone el anteojo; todo lo demás es neutro y silencioso. Es una marca porteña, nacida entre Palermo, San Telmo, Chacarita y Almagro: no es lujo europeo, es criterio visual argentino. Vende «esa sensación de ponerse algo y automáticamente tener más pinta».

**Carácter** [Documentado, Brand Core]: canchera, relajada, segura, moderna, editorial, auténtica. «Una marca que no necesita gritar.»

**Cada imagen debe sentirse** [Documentado]: editorial, humana, táctil, premium sin esfuerzo, documental. Realismo humano, identidad argentina y consistencia visual pesan más que cualquier tendencia.

**Nunca** [Documentado]: dropshipping, render CGI brillante o flotante, piel plástica, sonrisa publicitaria, pose de influencer, modelo de agencia, lujo falso (dorados, mármoles, terciopelo), neones o saturación tropical, flash directo con contraste violento, streetwear hype, estética «Miami», IA perfecta.

## 2. Referencias en el repo

| Para qué | Archivo de referencia |
|---|---|
| Hero front | `public/catalog/acuario-cian-lima/hero-front.webp` (y cualquier otro modelo) |
| Three quarter | `public/catalog/acuario-cian-lima/three-quarter.webp` |
| Side left | `public/catalog/acuario-cian-lima/side-left.webp` |
| Rear three quarter | `public/catalog/acuario-cian-lima/rear-three-quarter.webp` |
| Detail grid | `public/catalog/acuario-cian-lima/detail-grid.webp` (también `malba-rosa-mosaico`, `riada-mandarina`) |
| Casting hombre (identidad a repetir) | `public/catalog/bulevar-lima/lifestyle-01.webp` y `lifestyle-03.webp` |
| Casting mujer (identidad a repetir) | `public/catalog/bulevar-lima/lifestyle-02.webp` y `lifestyle-04.webp` |
| Tono de lifestyle por color de armazón | las otras 11 carpetas: `lifestyle-01` a `lifestyle-04` |
| Video de producto | `public/catalog/nebula-rubi/product-video.mp4` o cualquier `product-video.mp4` |
| Logo | `docs/contexto/01-identidad-y-marca/logos/` |
| Reel de producto (referencia secundaria, fondo gris claro, no es brandbook) | `docs/contexto/05-referencias-visuales/` |

## 3. Foto de producto (4 vistas)

**Formato** [Observado]: vertical 9:16. Archivo final **941×1672 px, WebP**. Se genera en 1080×1920 [Documentado, variante 3] y se reduce al publicar.

**Fondo** [Observado]: blanco cálido liso, sin degradé ni textura, sin horizonte visible. Mide entre RGB (247,241,237) y (254,253,252); como guía, `#FAF6F3`. No usar blanco puro 255 con tinte frío.

**Luz y sombra** [Documentado + Observado]: luz suave, lateral y constante, la misma en las cuatro vistas. Una sola sombra de contacto, difusa y de baja opacidad (22 a 28 %, desenfoque amplio, apenas desplazada hacia abajo). Nunca sombra dura, doble ni direccional. El armazón siempre apoyado, nunca flotando.

**Composición** [Observado en los 12 modelos]: el armazón queda **centrado en horizontal (50 a 52 %)** y un poco por encima del centro vertical (48 a 54 %), con mucho aire arriba y abajo. Ocupa casi todo el ancho y poca altura porque el anteojo es ancho:

| Vista | Ángulo | Ancho del armazón | Alto del armazón | Qué muestra |
|---|---|---|---|---|
| `hero-front.webp` | 0° | 87 a 94 % | 15 a 24 % | Frente completo, simétrico |
| `three-quarter.webp` | 35° | 90 a 95 % | 20 a 27 % | Volumen y frente, patilla que se aleja hacia la derecha |
| `side-left.webp` | 90° | 86 a 93 % | 15 a 21 % | Perfil: patilla, bisagra y espesor |
| `rear-three-quarter.webp` | 145° | 90 a 96 % | 25 a 34 % | Desde atrás, patillas abiertas, interior de los lentes |

Cámara [Documentado]: 85 mm, f/8, 1,4 m, altura de ojos del producto, misma distancia en las cuatro vistas, sin zoom ni rotación del horizonte.

Sin props, superficies, decoración ni color extra: **solo el producto aporta color**. Render hiperrealista, material legible (translúcidos, brillantina, acetato), reflejos reales y sin exagerar.

## 4. Detail grid

**Estructura** [Documentado en `06_detail_grid_system` y Observado]: cuatro recortes circulares grandes en 2×2, con borde invisible (feather muy suave) y mucho aire entre sí. Sin líneas divisorias, cajas, títulos ni números. Nunca debe parecer una interfaz.

**Contenido** [Documentado]: arriba a la izquierda, puente y montante nasal; arriba a la derecha, bisagra y unión patilla-marco; abajo a la izquierda, terminal de la patilla; abajo a la derecha, borde del marco y relación lente-material.

**Luz** [Documentado]: viene de la esquina superior izquierda y la sombra cae suave hacia la inferior derecha.

**Formato** [Observado]: lienzo 9:16 (941×1672), con el grid centrado ocupando aproximadamente del 20 al 78 % de la altura, sobre el mismo fondo cálido. El documento escrito pide lienzo cuadrado 1:1; vale lo publicado.

**Objetivo** [Documentado]: generar deseo táctil. Priorizar materialidad, transparencia, espesor y reflejos reales. Si parece un ecommerce técnico, se rehace.

## 5. Lifestyle (4 fotos por modelo)

### 5.1 Reglas de dirección
- «Realidad antes que estilo, barrio antes que set, luz antes que luminaria, grano antes que pixel» [Documentado, LS-01]. Locaciones que existen, luz natural, nada de escenografía.
- Se captura el segundo después de la pose: la persona piensa en otra cosa. **Nunca mirada a cámara con sonrisa.** Manos visibles, hombros sueltos, mandíbula relajada.
- Sin retoque que borre marcas: lunares, cicatrices y tatuajes se ven. Poros y ojeras permitidos.
- Sombra dura sobre la cara permitida: es un dato del clima, no un error. Flash solo de cobertura, nunca como estilo.
- Sin fondo infinito, sin softbox centrado, sin rooftop de bar, sin catalog stance (piernas abiertas, manos en bolsillos).

### 5.2 Encuadre [Observado]
- Vertical 9:16 (941×1672 publicado).
- **Plano medio corto**: de la cabeza a la altura del pecho o la cintura. La persona ocupa casi todo el alto del cuadro (no el plano americano ni el 50 a 65 % que figuran en los documentos).
- Cabeza en el tercio superior; los anteojos quedan aproximadamente al 25 a 35 % de la altura.
- Cuerpo en tres cuartos o perfil, **mirada fuera de cuadro**, hacia un lado. La locación se lee detrás sin competir con la cara.
- El armazón es el único color saturado de la foto y tiene que verse nítido, de frente o en tres cuartos, completo (puente, aros y patilla visible).
- Lente 35 a 50 mm, profundidad media (f/2 a f/4), nunca bokeh extremo.

### 5.3 Luz y color [Observado + Documentado]
- Sol directo, bajo y lateral de tarde, tipo 17:00 a 18:30, con sombras duras de ventana, persiana o hoja sobre la pared y la piel.
- Altas luces cálidas, negros densos, grano leve de película 400 ISO empujada. Sin HDR ni claridad exagerada.
- Paleta del entorno apagada y baja en saturación: negros, grafitos, crudo, blanco, hormigón, revoque desgastado, madera oscura. La paleta de LS-01 (`#F5F1E8` a `#0D0D0D`) es solo para dirección de foto y vestuario.

### 5.4 Casting recurrente [Observado]
En los 12 modelos se repiten **las mismas dos personas**. El orden es Hombre 01, Mujer 01, Hombre 02, Mujer 02 (a simple vista, el segundo hombre y la segunda mujer son la misma cara con otra ropa y otro lugar). La herramienta debe tomar la identidad de las referencias de la sección 2 y no inventar personas nuevas.
- **Hombre**: treintañero, pelo castaño oscuro rizado u ondulado, bigote y barba corta, aro chico en una oreja, a veces tatuajes en el antebrazo.
- **Mujer**: treintañera, pelo oscuro recogido en rodete con flequillo recto, aros de aro, tatuajes en brazos y manos en varias fotos, cejas marcadas.
- Nunca cuerpos hipermodelizados, piel retocada, peinados de set.

### 5.5 Vestuario, props y locaciones
- **Vestuario** [Observado]: negro, grafito, crudo, blanco, denim y cuero usado: overshirt o campera negra, remera blanca o negra lisa, tank negro, pantalón de lino crudo, blazer crudo, campera de cuero gastada. Joyería de plata fina o aros chicos. Styling sobrio: la ropa no distrae del armazón.
- **Props** [Observado]: espresso con vaso de agua, café helado con sorbete, cámara 35 mm (Leica), cuaderno, mate con termo de acero, diario, vaso descartable, libros. Uno por foto, siempre a mano de la persona.
- **Locaciones** [Observado y Documentado en LS-01]: mesa de vereda de café con pizarra, puerta antigua de hierro o madera, pared de hormigón o revoque con grafiti, persiana de chapa, escalón de vereda, galería de arte con columna, librería de usados. Radio de 4 km: Palermo, San Telmo, Chacarita, Villa Crespo, Recoleta.
- **Cartelería**: los modelos de imagen suelen escribir mal. Usar carteles sin texto legible o con los textos ya publicados («Café de especialidad», «Libros Café Vinilos», «Tostadores de Buenos Aires», «Librería de usados»). No inventar direcciones ni marcas reales.

### 5.6 No repetir dentro de un mismo modelo
Cada una de las cuatro fotos cambia de fondo, ropa, prop, energía y plano. Entre modelos sí se repite el casting.

## 6. Video (si se hacen con la misma herramienta)
- Formato publicado [Observado]: 470×784 px, 5 s, 30 fps (151 cuadros), MP4.
- **Producto**: giro de 360° tipo stop motion físico, mismo fondo, escala y luz que las fotos, sin texto. El documento pide cuadros cada 15° y cierre con logo y «marcos distintos»; en los cuadros revisados no se vio el cierre con logo, decisión pendiente.
- **Lifestyle**: animación leve de la foto (giro de cabeza, micro movimiento). Que no termine con sonrisa mirando a cámara.

## 7. QA antes de entregar (si un punto falla, se rehace)
Producto: fondo cálido liso, una sola sombra difusa, armazón centrado y apoyado, sin props, solo el producto aporta color, hiperrealista, mismos ángulo, escala y luz que la referencia.
Detail grid: 4 círculos 2×2, feather invisible, luz arriba a la izquierda, sin líneas, números ni texto.
Lifestyle: ¿es la misma persona que en las referencias?, ¿mira fuera de cuadro?, ¿luz natural lateral dura?, ¿plano medio corto 9:16?, ¿gesto y no pose?, ¿styling sobrio?, ¿cartelería sin errores?
**Fidelidad del producto (obligatoria)**: el armazón de cada foto tiene que ser el mismo objeto que en `hero-front.webp`: forma, color, brillo o brillantina, grosor, escala y tamaño de las puntas. Se comparan lado a lado.
Preguntas finales [Documentado]: ¿se siente argentino, humano y editorial?, ¿parece una marca real?, ¿parece IA genérica?
Entrega: WebP, 9:16, 941×1672 px, hasta 2 MB por archivo (límite de subida del panel).

## 8. Brief del modelo: Nébula — Rubí (`nebula-rubi`)

**Producto** [`public/catalog/nebula-rubi/product.md`; verificar contra el producto físico antes de publicar]: marco de policarbonato translúcido rojo, lentes HD de policarbonato, protección UV400, forma ojo de gato oversize, ancho frontal 148 mm, altura de lente 59 mm, patilla 150 mm, peso aproximado 35 g. Los precios y el estado de esa ficha son históricos; manda la base.

**Aspecto real** [Observado en sus fotos de producto]: rojo rubí translúcido con **microbrillantina encapsulada** visible de cerca, ojo de gato oversize de puntas altas y afiladas, patillas rectas del mismo rojo translúcido, lentes gris humo en degradé, bisagra metálica plateada. Es el único modelo con brillantina y con esa silueta; es lo primero que hay que respetar.

**Carácter** [`product.md`]: «profundo, como resina líquida con partículas suspendidas»; «nocturno, de vidriera prendida después de las siete, de galería en Palermo»; presencia, no delicadeza; funciona con básicos (denim negro, cuero usado, algodón crudo, remera blanca, maquillaje mínimo). La brillantina se enciende con el sol o con luz lateral de tarde.

**Qué falla en el set actual** [Observado, mi lectura; confirmar con Federico]:
1. Las cinco fotos de producto están alineadas con el resto del catálogo (mismos ángulos, fondo y composición).
2. En las cuatro lifestyle **el armazón no es el del producto**: aparece más oscuro (bordó), más chico y casi sin brillantina, con las puntas menos altas.
3. **El casting no es el del catálogo**: las dos personas son otras (la mujer sin flequillo, el hombre con otra cara).
4. El styling de las dos lifestyle de mujer es más escotado y con el hombro descubierto que el resto del catálogo, que es sobrio.
5. El video lifestyle termina con la mujer mirando a cámara.

**Qué producir.** [Propuesta] Reutilizar las cinco imágenes de producto de Nébula, que son correctas, y regenerar las cuatro lifestyle (y sus dos videos si se quiere la serie completa) con la fidelidad de producto y el casting de las secciones 5.4 y 7.

**Shot list lifestyle** [Propuesta, aprobar antes de generar]. Cada una con luz de tarde lateral que prenda la brillantina, mirada fuera de cuadro, armazón completo y nítido:
1. **Hombre 01**: esquina de San Telmo o Palermo con vidriera encendida al fondo, campera de cuero usado y remera blanca, sin prop.
2. **Mujer 01**: mesa de vereda de café con pizarra, tank negro y blazer crudo, taza con las dos manos.
3. **Hombre 02**: pared de hormigón con grafiti en Chacarita, remera negra lisa, vaso descartable en la mano.
4. **Mujer 02**: puerta antigua de hierro y vidrio con reflejo de la calle, campera de cuero cerrada y remera blanca. Si la herramienta lo logra con fidelidad, un reflejo apenas legible de un taxi en el lente (idea del texto del producto), sin forzarlo.

## 9. Publicación
- **Por el repo**: reemplazar los archivos con los mismos nombres dentro de `public/catalog/nebula-rubi/` (`hero-front.webp`, `three-quarter.webp`, `side-left.webp`, `rear-three-quarter.webp`, `detail-grid.webp`, `lifestyle-01.webp` a `lifestyle-04.webp`, `product-video.mp4`, `lifestyle-video.mp4`), por pull request. El generador `npm run generate:products` lee esos nombres.
- **Por el panel `/admin`** (cuando esté conectado el almacenamiento): subir cada foto en el orden de la ficha. Al subir una foto, la tienda usa solo las del panel para ese modelo.
- Nébula sigue oculta hasta que Federico apruebe las fotos nuevas.

## 10. Decisiones pendientes de Federico
1. Confirmar la lectura de la sección 8 (qué se regenera y qué se conserva).
2. Aprobar el shot list de Nébula o corregirlo.
3. Qué herramienta de imágenes se va a usar y si acepta referencias múltiples (producto más casting).
4. Si los videos de Nébula se rehacen.
5. Si el cierre con logo y «marcos distintos» en los videos sigue vigente.
