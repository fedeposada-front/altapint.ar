# Dirección visual para generar fotos nuevas de ALTAPINT.AR

Guía única para que una herramienta de generación de imágenes (o una persona) produzca fotos nuevas que no se distingan de las publicadas. Se construyó mirando las **12 carpetas de `public/catalog/` (108 imágenes y 24 videos)**, que es exactamente lo que se publica en el sitio, y cruzándolas con los documentos de `docs/contexto/`.

Etiquetas: **[Documentado]** está escrito en un documento de marca. **[Observado]** se midió o se vio en las fotos publicadas. **[Propuesta]** es una decisión nueva que necesita el OK de Federico. Si una regla escrita no coincide con lo publicado, vale lo publicado (regla 1 de `CONTRADICCIONES-Y-PRECEDENCIA.md`; las diferencias están en las filas 16 a 18 de esa tabla).

## 0. Cómo usar este documento

Orden de lectura para la herramienta:
1. Este archivo completo.
2. La referencia visual indicada en cada sección (rutas exactas dentro de `public/catalog/`). **Las referencias no son inspiración libre: se replican composición, escala, luz y márgenes, y solo cambia el armazón nuevo** (`creativo-variante-3.txt`).
3. El brief del modelo y los prompts de la sección 8.

Reglas de trabajo [Documentado en `creativo-variante-3.txt` y `05_quality_control_system`]:
- Una imagen por vez, una sola persona por foto, sin collages ni mosaicos. Esperar aprobación antes de la siguiente.
- Orden: Hero front, Side left, Three quarter, Rear three quarter, Detail grid, y después las cuatro lifestyle (Hombre 01, Mujer 01, Hombre 02, Mujer 02).
- Nunca inventar materiales, medidas, UV ni especificaciones: si faltan, se piden.
- Todas las imágenes salen sin texto superpuesto, sin logos, sin números y sin etiquetas.

**Flujo base para un modelo nuevo: una sola foto de referencia del proveedor + su descripción pegada. Todo lo demás lo genera la herramienta, una vista por vez** (sección 8.3). No hace falta fotografiar el armazón. La referencia define forma, color, brillo, grosor y lente; la herramienta deduce las vistas que la foto no muestra y cada una se controla contra esa referencia (sección 7). Primero se decide si es **anteojo de sol** (lente con tono) o **armazón** (lente transparente), porque cambia las fotos de producto y las lifestyle (secciones 3.1 y 5.7). Lo que no se puede inventar son los **datos técnicos**: solo se publica lo que dice la descripción del proveedor y aplica al producto (sección 8.2).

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

### 3.1 Armazones con lente transparente [Observado en Malba y Bulevar]
- Las mismas cuatro vistas, mismo fondo, escala y sombra. Referencias: `public/catalog/malba-rosa-mosaico/` (armazón rosa, lente transparente) y `public/catalog/bulevar-lima/`.
- El lente se ve **realmente transparente**: sin tono, sin degradé ni gris, con el fondo cálido y las patillas visibles a través. Solo un reflejo leve y real en el borde. Nunca lente oscuro en un armazón.
- En el detail grid, el cuarto recorte (borde del marco y lente) muestra el lente claro.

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

### 5.7 Lifestyle de armazones (lente transparente) [Observado en Malba y Bulevar]
- **Los ojos se ven** a través del lente: la mirada es parte de la foto (sigue siendo fuera de cuadro, nunca a cámara). Controlar el reflejo para que no tape los ojos.
- Gestos propios del armazón [Documentado en LS-01]: mirar por encima del armazón, ajustárselo con un dedo, bajar la mirada a un libro, un cuaderno o la taza.
- Referencias: `public/catalog/malba-rosa-mosaico/lifestyle-01.webp` a `04` y `public/catalog/bulevar-lima/lifestyle-01.webp` a `04`.
- El resto (casting, luz, locaciones, vestuario) no cambia.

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

## 8. Brief de un modelo nuevo (plantilla), caso Nébula — Rubí y prompts

### 8.1 Plantilla: qué hay que tener antes de generar
1. **Tipo**: anteojo de sol o armazón. Define la categoría en el panel (`anteojos-de-sol` o `armazones`).
2. **Una foto de referencia** del proveedor, la más clara disponible (idealmente tres cuartos sobre fondo liso). No se sube al repo porque el repo es público: se guarda en el Drive de Federico y se carga directo en la herramienta.
3. **Descripción del proveedor pegada tal cual**. Se separa qué datos se publican y cuáles no (8.2).
4. **Nombre y variante** (la variante describe sensación, no color literal) y descripción emocional.
5. **Shot list lifestyle** de cuatro fotos, cada una con locación, ropa, prop y gesto distintos (sección 5.6), aprobada antes de generar.
6. **Salida**: 5 imágenes de producto y detalle y 4 lifestyle, con los nombres de la sección 9. Los videos son aparte.

### 8.2 Nébula — Rubí (`nebula-rubi`)
**Qué pasó** [dicho por Federico, 2026-12-20]: las fotos publicadas eran de una versión de **anteojo de sol**. El producto en stock es un **armazón con lente sin tono**. Hay que generar de nuevo las nueve imágenes (cinco de producto y cuatro lifestyle) y sus dos videos.

**Referencia** [Observado en la foto del proveedor, tres cuartos; Federico la pasó el 2026-12-20]: armazón ojo de gato oversize, rojo cereza translúcido y brillante, con **motas finas de brillantina apenas visibles**, puntas superiores externas altas y afiladas, **aros grandes y profundos** (el inferior muy redondeado y alto), puente bajo y suave, patillas planas y anchas junto al frente que se afinan hacia la punta, con un pequeño bloque en la unión. **Lente transparente, sin tono.**

**Las fotos publicadas no sirven como referencia de forma**: comparadas con el armazón real, tienen lentes más chicos, brillantina densa y un rojo más oscuro. Sí sirven como referencia de composición, luz y escala (secciones 3 a 5).

**Datos del proveedor.** El listado cubre el modelo del proveedor en varias combinaciones de color y lente (menciona «rojo-gris» y «gris-transparente», entre otras) y trae datos que valen para todo el modelo y otros que son solo de la versión de sol:
- **Se pueden publicar** (dato del proveedor, sin verificar con el producto físico; conviene decir «medidas de referencia»): material del marco policarbonato; ancho frontal 148 mm; lente 71 × 59 mm; puente 16 mm; patilla 150 mm; peso 35 g.
- **No se publican para este armazón**: «lentes HD», categoría de filtro 2, polarización, UV400 y «bloquea el 100 % de UVA y UVB», «fotocromático» y «antirreflejo» (son de las versiones de sol y nada dice que un lente transparente los tenga), y los adjetivos de marketing («lujo», «estrella»).
- **El listado se contradice**: forma «square» y también ojo de gato; género «mujeres» y también «moderado (unisex)». Se usa ojo de gato y se deja el género sin afirmar.
- El nombre de marca y el número de modelo del proveedor no se publican.

**Carácter** [`product.md`]: «profundo, como resina líquida con partículas suspendidas»; «nocturno, de vidriera prendida después de las siete, de galería en Palermo»; presencia, no delicadeza; funciona con básicos (denim negro, cuero usado, algodón crudo, remera blanca, maquillaje mínimo). La brillantina se enciende con luz lateral de tarde.

**Alerta sobre los textos de `product.md`**: se escribieron para la versión de sol (hablan de «microbrillantina encapsulada», «lentes HD», «UV400» y luz sobre el lente). Hay que reescribirlos para el armazón (8.2, datos) antes de cargarlos. Al cargar Nébula en el panel: categoría **Armazones**.

**Shot list lifestyle** [Propuesta, aprobar antes de generar]. Armazón con lente transparente: ojos visibles, mirada fuera de cuadro, luz lateral de tarde que enciende la brillantina, armazón completo y nítido.
1. **Hombre 01**: esquina de San Telmo o Palermo con vidriera encendida al fondo, campera de cuero usado y remera blanca, ajustándose el armazón con un dedo.
2. **Mujer 01**: mesa de vereda de café con pizarra, tank negro y blazer crudo, taza con las dos manos.
3. **Hombre 02**: pared de hormigón con grafiti en Chacarita, remera negra lisa, mirando por encima del armazón.
4. **Mujer 02**: puerta antigua de hierro y vidrio con reflejo de la calle, campera de cuero cerrada y remera blanca, libro o cuaderno en la mano.

### 8.3 Cómo generar desde una sola foto (una vista por vez)
**Cadena de anclas.** La foto del proveedor es la imagen A. La primera imagen generada y aprobada pasa a ser la ancla de producto (imagen P). Cada vista siguiente se genera con A + P como referencia de producto, más una foto publicada como referencia de composición (imagen C). No se generan varias vistas juntas.

**Bloque de producto** (se pega al principio de todos los prompts de Nébula):
> Armazón óptico ojo de gato oversize, idéntico al de la imagen A: acetato rojo cereza translúcido y brillante con motas muy finas de brillantina apenas visibles, puntas superiores externas altas y afiladas, aros grandes y profundos, puente bajo, patillas planas y anchas junto al frente que se afinan hacia la punta, con un pequeño bloque en la unión. **Lentes completamente transparentes, sin tono, sin degradé y sin reflejos de color: se ve el fondo a través.** No es un anteojo de sol. No cambiar forma, proporciones, color ni cantidad de brillantina.

**Bloque de estilo producto** (se pega después del bloque de producto, para las cinco imágenes de producto y detalle): fondo blanco cálido liso (≈#FAF6F3), una sola sombra de contacto suave (22 a 28 %), producto centrado, sin props, sin texto, sin logos, formato vertical 9:16 (941×1672), cámara 85 mm f/8, luz suave de estudio. Ocupación del producto por vista: sección 3.

Prompts por vista (completar cada uno con los dos bloques anteriores):
1. **Hero front** (C = `public/catalog/acuario-cian-lima/hero-front.webp`): «Vista frontal exacta, simétrica, patillas ocultas detrás del frente. Composición, escala y márgenes de la imagen C; cambia solo el armazón.»
2. **Side left** (C = `acuario-cian-lima/side-left.webp`; refs A + P): «Perfil izquierdo puro, a 90°. Mostrar la patilla plana y ancha de punta a punta y la silueta de las puntas altas de perfil.»
3. **Three quarter** (C = `acuario-cian-lima/three-quarter.webp`; refs A + P): «Tres cuartos como la imagen A, pero con la composición y el encuadre de la imagen C.»
4. **Rear three quarter** (C = `acuario-cian-lima/rear-three-quarter.webp`; refs A + P): «Tres cuartos desde atrás: se ve el interior del frente y de las patillas, con la misma translucidez y brillantina.»
5. **Detail grid** (C = `acuario-cian-lima/detail-grid.webp`; refs A + P): «Cuatro recortes circulares 2×2 con borde difuso y luz desde arriba a la izquierda: puente (arriba izquierda), bisagra (arriba derecha), punta de patilla (abajo izquierda), borde del frente (abajo derecha). Mostrar la translucidez del acetato y la brillantina fina.»

**Lifestyle** (refs: P + casting de la sección 5.4: hombre = `bulevar-lima/lifestyle-01.webp` y `lifestyle-03.webp`, mujer = `bulevar-lima/lifestyle-02.webp` y `lifestyle-04.webp`): «Foto vertical 9:16, plano medio corto, la persona de las referencias de casting, mirada fuera de cuadro, el armazón de la imagen P puesto, con los ojos visibles a través del lente transparente y a 25 a 35 % de altura del cuadro. Sol bajo y duro desde un costado (17:00 a 18:30), luces cálidas, negros densos, grano leve, realismo documental, sin sonrisa publicitaria, sin texto ni carteles legibles. [Escena de la fila correspondiente del shot list.]»

**Fallas típicas de la herramienta con este armazón** (rechazar y regenerar): lente con tono o reflejo oscuro (se vuelve «anteojo de sol»), brillantina densa como en las fotos viejas, rojo demasiado oscuro, aros más chicos, puntas menos altas, patillas finas o asimétricas, bisagras de más.

**Qué inventa la herramienta, y se acepta:** vistas que la foto no muestra (perfil, trasera, interior de las patillas). Para limitar el riesgo de que lo recibido difiera de lo publicado, cuando llegue el primer armazón físico se lo compara una vez con la imagen P y con el lateral; si algo difiere, se regenera esa vista. Esto no bloquea la publicación.

## 9. Publicación
- **Por el repo**: reemplazar los archivos con los mismos nombres dentro de `public/catalog/nebula-rubi/` (`hero-front.webp`, `three-quarter.webp`, `side-left.webp`, `rear-three-quarter.webp`, `detail-grid.webp`, `lifestyle-01.webp` a `lifestyle-04.webp`, `product-video.mp4`, `lifestyle-video.mp4`), por pull request. El generador `npm run generate:products` lee esos nombres.
- **Por el panel `/admin`** (cuando esté conectado el almacenamiento): subir cada foto en el orden de la ficha. Al subir una foto, la tienda usa solo las del panel para ese modelo.
- Nébula sigue oculta hasta que Federico apruebe las fotos nuevas.

## 10. Decisiones pendientes de Federico
1. Aprobar el shot list de Nébula o corregirlo.
2. Confirmar qué datos del proveedor se publican (8.2) y revisar la descripción emocional reescrita para el armazón.
3. Qué herramienta de imágenes se usa y si acepta varias referencias a la vez (A, P y C). Si no acepta varias, el flujo se hace con la imagen P más el bloque de producto.
4. Para cada otro modelo en stock: tipo (sol o armazón), una foto del proveedor y su descripción (sección 8.1).
5. Si los videos se rehacen y si el cierre con logo y «marcos distintos» sigue vigente.
