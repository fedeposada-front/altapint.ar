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
- Orden: Hero front, Side left, Three quarter, Rear three quarter, Detail grid, y después las cuatro lifestyle, una por arquetipo (5.4), en este orden de archivos: `lifestyle-01` Mateo, `lifestyle-02` Julia, `lifestyle-03` Tomás, `lifestyle-04` Camila.
- Nunca inventar materiales, medidas, UV ni especificaciones: si faltan, se piden.
- Todas las imágenes salen sin texto superpuesto, sin logos, sin números y sin etiquetas.

**Flujo base para un modelo nuevo: una sola foto de referencia del proveedor + su descripción pegada. Todo lo demás lo genera la herramienta, una vista por vez** (sección 8.3). No hace falta fotografiar el armazón. La referencia define forma, color, brillo, grosor y lente; la herramienta deduce las vistas que la foto no muestra y cada una se controla contra esa referencia (sección 7). Primero se decide si es **anteojo de sol** (lente con tono) o **armazón** (lente transparente), porque cambia las fotos de producto y las lifestyle (secciones 3.1 y 5.7). Lo que no se puede inventar son los **datos técnicos**: solo se publica lo que dice la descripción del proveedor y aplica al producto (sección 8.2).

## 1. Esencia de la marca (qué tiene que sentirse)

**Mensaje.** «Anteojos, nada más.» El producto es el protagonista y el color lo pone el anteojo; todo lo demás es neutro y silencioso. Es una marca porteña, nacida entre Palermo, San Telmo, Chacarita y Almagro: no es lujo europeo, es criterio visual argentino. Vende «esa sensación de ponerse algo y automáticamente tener más pinta».

**Carácter** [Documentado, Brand Core]: canchera, relajada, segura, moderna, editorial, auténtica. «Una marca que no necesita gritar.»

**Cada imagen debe sentirse** [Documentado]: editorial, humana, táctil, premium sin esfuerzo, documental. Realismo humano, identidad argentina y consistencia visual pesan más que cualquier tendencia.

**Nunca** [Documentado]: dropshipping, render CGI brillante o flotante, piel plástica, sonrisa publicitaria, pose de influencer, modelo de agencia, lujo falso (dorados, mármoles, terciopelo), neones o saturación tropical, flash directo con contraste violento, streetwear hype, estética «Miami», IA perfecta.

### 1.1 Jerarquía: la marca manda [obligatorio]
1. **Fuentes de marca, mandan siempre**: `docs/contexto/01-identidad-y-marca/01_BRAND_CORE_TRANSCRIPTION_12_PAGES.txt`, `docs/contexto/01-identidad-y-marca/transcripciones/LS-01-lifestyle-system-48-frames.txt` y `docs/contexto/01-identidad-y-marca/transcripciones/02-visual-system-16-paginas.txt`.
2. **Este documento**: cómo generar a partir de esas fuentes, con las medidas observadas en lo publicado.
3. **Cualquier idea nueva [Propuesta]**: no se usa sin la aprobación de Federico, y **nunca contra 1**. Si una persona, escena, objeto o gesto no sale de las fuentes de marca ni de lo publicado, no se agrega. Esto existe porque en el primer set de Nébula se agregó una bolsa de pan que no viene de ninguna fuente de marca.

### 1.2 Núcleo de identidad: qué debe comunicar toda foto
- **Tesis** [Brand Core]: marca argentina de identidad visual fuerte, urbana y cultural. Habla desde la curaduría. No vende un lente: vende presencia, personalidad, una energía. Mantra: «esa sensación de ponerse algo y automáticamente tener más pinta».
- **Energía**: porteña, canchera, segura; **ni lujo clásico ni e-commerce genérico**. Es una marca premium *silenciosa*: «el lujo verdadero es silencio». Minimalista, producto protagonista, interfaz quieta (la sensación buscada es la de un producto de muy buena calidad, como una tienda tipo Apple).
- **Toda salida debe sentirse**: editorial, auténtica, urbana, culturalmente argentina, visualmente deseable.
- **Las personas** [LS-01]: no modelos, personas con oficio, barrio y mirada. «Cotidiano» significa su vida de oficio y de barrio (el taller, la galería, el café donde trabajan), **no trámites, mandados ni comida**.
- **Seis filtros de LS-01**: luz, gesto, encuadre, grano, paleta y silencio. «Si no cumple los seis, no se publica.»

### 1.3 Lista cerrada de objetos y situaciones [de LS-01 y de lo publicado]
**Permitido, un objeto por foto, propio del oficio o del barrio de la persona**: cámara 35 mm (Leica); mate con termo de acero; taza de espresso con vaso de agua; café helado con sorbete o vaso de café descartable; cuaderno o libreta; libro, revista doblada o diario; laptop sobre la mesa de la editora; aerosol gastado y herramientas de taller a la vista; cadenas de plata fina y aros chicos.

**Prohibido** (si la herramienta lo agrega, se rechaza la foto): comida en mano o a medio comer (pan, sándwich, facturas, empanadas, helado); bolsas de compras (pan, verdulería, supermercado, tienda); mandados y trámites; el transporte como protagonista (colectivo, subte, moto de delivery); **celular y auriculares en uso**; cigarrillo y alcohol (LS-01 menciona un cigarro armado del muralista: se omite); mascotas, niños, selfies; manos en los bolsillos tipo catálogo; cualquier escena doméstica o íntima (baño, cama, cocina); uniformes de trabajo de comercio.

**Prueba de dos preguntas antes de agregar cualquier objeto o escena**: ¿es de su oficio o de su barrio, y lo tendría igual si nadie lo fotografiara?, ¿lo publicaría una marca editorial argentina premium? Si hay duda, no.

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

### 2.1 Referencias visuales para ver y su descripción escrita
Hojas de contacto en JPG (más fáciles de abrir que los WebP originales), generadas desde `public/catalog/`. Los originales siguen siendo la fuente: `public/catalog/<carpeta>/<archivo>.webp`. **Si la herramienta no puede ver imágenes, estas descripciones y las secciones 3 a 5 alcanzan para trabajar: no hay que pedirle nada a Federico.**

| Hoja (JPG) | Qué muestra |
|---|---|
| `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/producto-acuario-cian-lima-sol.jpg` | Las 5 imágenes de producto de un **anteojo de sol** (redondo azul cobalto, lente verde oscuro): hero-front, side-left, three-quarter, rear-three-quarter, detail-grid. Referencia de composición, escala, fondo y sombra. |
| `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/producto-malba-rosa-mosaico-armazon.jpg` | Las mismas 5 imágenes de un **armazón** (rosa con patillas de motivo mosaico, lente transparente). Referencia para armazones. |
| `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/lifestyle-bulevar-lima-armazon.jpg` | 4 lifestyle de armazón (cuadrado amarillo, lente transparente). |
| `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/lifestyle-malba-rosa-mosaico-armazon.jpg` | 4 lifestyle de armazón (rosa). |
| `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/detail-grids-los-12-modelos.jpg` | Los 12 detail grids publicados juntos. Es la referencia obligatoria del detail grid (sección 4). |
| `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/detail-grid-plano.jpg` | Plano esquemático con la posición y el tamaño de las 4 viñetas sobre el lienzo 9:16. |
| `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/lifestyle-casting-12-modelos.jpg` | **Hoja principal de lifestyle**: las fotos 01 (hombre) y 02 (mujer) de los 12 modelos publicados, juntas. Muestra el casting, el encuadre, la luz, la ropa gastada, los props y los lugares que se repiten en todo el catálogo. |
| `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/lifestyle-entornos-03-04-12-modelos.jpg` | Las fotos 03 y 04 de los 12 modelos publicados. Con la hoja de casting completan las 48 lifestyle y muestran los entornos que ya existen (5.10). |
| `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/lifestyle-acuario-cian-lima-sol.jpg` | 4 lifestyle de anteojo de sol. |

**Qué muestra cada lifestyle** [Observado]. En las ocho primeras el armazón es la única nota de color; todo lo demás es negro, crudo, blanco o denim. Siempre mirada hacia un costado, fuera de cuadro, luz lateral cálida y baja.
- **Bulevar 01** hombre: campera negra suelta sobre remera oscura, taza de café en mesa de vereda, vidriera y pizarra de café de especialidad detrás. **02** mujer: campera negra gastada, cadenas plateadas, tatuajes en el antebrazo, pantalón crudo, vereda con cartel «Libros café vinilos» y puerta negra con dibujos de tiza. **03** hombre: buzo negro de punto, cuaderno negro en las manos, pared de hormigón con placa y persiana metálica. **04** mujer: musculosa negra, pantalón crudo, vaso de café helado con pajita, sentada frente a una puerta negra con grafiti.
- **Malba 01** hombre: campera negra, jean, cámara analógica en las manos con la correa al hombro, cartel negro de galería. **02** hombre, plano más cerrado: campera negra, cadena fina, taza y cuaderno con birome sobre la mesa. **03** mujer: tejido negro, mano en el mentón, revista abierta con dibujos y café, pared descascarada. **04** mujer: musculosa negra, pantalón crudo, sentada en un escalón con los brazos sobre la rodilla, cartel de librería.
- **Acuario 01** hombre: camisa azul oscura sobre remera blanca, persiana con grafiti. **02** mujer: musculosa negra, brazo tatuado, pantalón crudo, pizarra de café y libros. **03** hombre: buzo negro, cámara colgada al cuello, mesa de café al fondo. **04** mujer: campera cruda sobre remera negra, puerta antigua negra con grafiti.

Los carteles que aparecen en esas escenas (cafés, galerías, librerías de Buenos Aires) son parte del decorado; en fotos nuevas conviene que los textos sean breves y verosímiles o evitarlos (sección 5.5).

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

Esta sección es **obligatoria y literal**. Se midió sobre los 12 detail grids publicados (`public/catalog/*/detail-grid.webp`); todos siguen el mismo patrón. Ver los 12 juntos: `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/detail-grids-los-12-modelos.jpg`, y el plano de medidas: `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/detail-grid-plano.jpg`.

### 4.1 Qué es
**Una sola imagen vertical 9:16 con exactamente CUATRO viñetas circulares, en una grilla de 2 columnas × 2 filas, sobre el mismo fondo cálido de las fotos de producto.** Cada viñeta es un macro de una parte distinta del mismo armazón. No es una grilla de fotos rectangulares, no son seis recuadros, no hay bordes duros ni líneas divisorias.

### 4.2 Geometría [Observado, medido en los 12 modelos]
- **Lienzo:** 941×1672 px (9:16), fondo liso cálido ≈`#FAF6F3` (en los modelos publicados entre `#FAF6F1` y `#FFFBF7`). Es el mismo fondo y la misma luz que el hero front.
- **Viñetas:** cuatro, casi circulares (apenas más altas que anchas, ≈ +4 %). Diámetro aproximado **430 a 460 px de ancho (46 a 49 % del ancho del lienzo)** y 450 a 500 px de alto.
- **Posición de los centros:** ≈ (25 % del ancho, 34 % del alto), (75 %, 34 %), (25 %, 66 %), (75 %, 66 %).
- **Separación:** las viñetas casi se tocan: 0 a 3 % del ancho entre columnas y 1 a 8 % del alto entre filas. El bloque completo queda **centrado, entre ≈2 % y ≈98 % del ancho y entre ≈20 % y ≈80 % del alto**. Arriba y abajo queda fondo vacío (≈20 % del alto en cada extremo). No hay títulos, números, etiquetas ni marcos.
- **Borde de cada viñeta:** feather muy suave, sin contorno. El fondo dentro de la viñeta es casi idéntico al del lienzo (apenas 1 a 4 % más gris hacia el borde, como un viñeteado de estudio), así que el círculo se insinúa pero no se ve como un recuadro. El producto puede salirse del círculo: el armazón se corta suavemente contra el borde de la viñeta.

### 4.3 Qué muestra cada viñeta [Documentado en `06_detail_grid_system` y Observado]
Todas son **macros del mismo armazón**, con su propia sombra de contacto suave en el piso de la viñeta, en foco nítido en la zona principal.
1. **Arriba a la izquierda: el puente y el montante nasal, de frente**, con la cámara apenas baja. Se ven los bordes internos de los dos aros; los lentes quedan cortados por el borde del círculo.
2. **Arriba a la derecha: la bisagra y la unión patilla-marco**, vista de tres cuartos desde afuera, con la patilla abierta hacia la derecha. El herraje metálico (o su bloque transparente) es el punto de foco.
3. **Abajo a la izquierda: la punta de la patilla (terminal)**, aislada en diagonal, con su sombra en el piso. Se ve el espesor y el remate redondeado.
4. **Abajo a la derecha: la esquina o el borde del frente y la relación lente-material**, de tres cuartos, mostrando el volumen del frente, el espesor del acetato y el lente.

Un armazón con lente transparente (Malba, Bulevar) se ve en la viñeta 4 con el aro vacío: el fondo se ve a través del lente y no hay tono, reflejo oscuro ni degradé.

### 4.4 Luz y materia [Documentado y Observado]
Luz suave de estudio que viene de la **esquina superior izquierda**; sombra de contacto corta y difusa hacia abajo y a la derecha. Reflejos reales en el acetato, transparencia y espesor visibles, textura de las partículas o de la brillantina a escala macro. Sin props, sin manos, sin texto, sin logos. Objetivo [Documentado]: deseo táctil; si parece una ficha técnica de ecommerce, se rehace.

### 4.5 Errores que se rechazan (ya ocurrieron)
- Grilla de **recuadros rectangulares** de borde a borde, con bordes duros o líneas blancas entre ellos.
- **Seis** o más imágenes en lugar de cuatro; grilla de 2×3.
- Macros que ocupan todo el lienzo sin aire arriba y abajo, o que no tienen fondo cálido visible entre las viñetas.
- Viñetas con contorno dibujado, sombra tipo tarjeta o fondo blanco puro que las delata como cajas.
- Una viñeta con una vista que no corresponde al orden de 4.3, o dos viñetas de la misma parte.
- Un armazón distinto del aprobado (forma, color, brillantina, lente).

### 4.6 Forma de pedirlo
Un solo pedido: «Generá el **detail grid** siguiendo literalmente la sección 4: un lienzo 9:16 con cuatro viñetas circulares en 2×2 con feather, de las cuatro partes de 4.3, sobre fondo cálido #FAF6F3, bloque centrado entre el 20 y el 80 % del alto. Usá el armazón aprobado.» Si la herramienta no hace círculos con feather limpios, se pueden generar los cuatro macros por separado en cuadrado y componer la grilla después.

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

### 5.4 Casting: los cuatro personajes de la marca, sin género [LS-01 + decisión de Federico, 2026-12-20]
**Fuente**: LS-01, capítulo II: «No models. Personas con oficio, barrio y mirada», **cuatro arquetipos, dos hombres y dos mujeres, de 24 a 38 años**, casteados en Palermo, San Telmo y Chacarita. Cada uno tiene oficio, barrio, un objeto propio en el cuadro y un gesto característico. Siempre: tatuajes visibles, pelo natural, ropa que ya usaban.

**Lo observado** en el catálogo publicado es que se repiten solo dos de las personas. Para todo set nuevo se aplican los **cuatro arquetipos, uno por foto**. Dos hombres con la misma cara, o dos mujeres iguales con otra ropa, se rechazan: parecen gemelos.

**Por qué sin género**: la marca dice «a todos les queda bien». El mismo armazón sobre un hombre de un estilo, otro hombre de otro estilo, una mujer de un estilo y otra de otro. El armazón nunca se presenta como masculino o femenino.

| Arquetipo (nombre ficticio de LS-01, no se escribe en la imagen) | Oficio y barrio | Look | Objeto propio y gesto |
|---|---|---|---|
| **Mateo, 31** (hombre) | Fotógrafo de galería, Palermo Hollywood: sale de una galería | Overshirt negra, sweater azul marino | Cámara Leica 35 mm en la mano; mirada al costado, el observador silencioso |
| **Julia, 28** (mujer) | Tatuadora e ilustradora, San Telmo: pasaje empedrado, esquina Defensa | Campera grafito, pantalón de lino crudo; pelo corto; tatuajes hasta los dedos | Mate térmico de acero; mirada a media distancia |
| **Camila, 33** (mujer) | Editora y directora de arte, Villa Crespo o Palermo: café de barrio | Blazer crudo, remera grafito, dos cadenas de plata sin pulir | Taza sostenida con las dos manos; laptop, vaso de agua y revista doblada dentro del cuadro |
| **Tomás, 35** (hombre) | Muralista, Chacarita: frente al studio | Campera de trabajo color tabaco; manos con pintura; tatuajes en el cuello | Aerosol gastado; hombros relajados, mirada al borde |

**Los cuatro rostros son distintos** (forma de cara, pelo, edad aparente, rasgos) y el armazón tiene que verse bien sobre cada uno. Una vez que Federico aprueba la cara de un arquetipo, se anota acá para repetirla en los otros modelos (pendiente: se anota después del primer set de Nébula).

**Reglas comunes**
- Rasgos de vecino de barrio porteño (5.9), no de modelo: asimetrías, cuerpos cotidianos.
- **Sin vello facial en las mujeres**: piel despareja, con poros, pecas y arrugas de expresión, pero sin sombreado oscuro en mentón, mandíbula ni labio superior (en el primer intento de Nébula salió como barba recién afeitada).
- Nunca cuerpos hipermodelizados, sonrisas publicitarias, piel retocada ni peinados de set.

### 5.5 Vestuario, props y locaciones
- **Vestuario** [Observado]: negro, grafito, crudo, blanco, denim y cuero usado: overshirt o campera negra, remera blanca o negra lisa, tank negro, pantalón de lino crudo, blazer crudo, campera de cuero gastada. Joyería de plata fina o aros chicos. Styling sobrio: la ropa no distrae del armazón.
- **Props**: solo los de la lista cerrada de 1.3, uno por foto, siempre el objeto propio del arquetipo (5.4).
- **Locaciones** [Observado y Documentado en LS-01]: mesa de vereda de café con pizarra, puerta antigua de hierro o madera, pared de hormigón o revoque con grafiti, persiana de chapa, escalón de vereda, galería de arte con columna, librería de usados. Radio de 4 km: Palermo, San Telmo, Chacarita, Villa Crespo, Recoleta.
- **Cartelería** [dirección de Federico, 2026-12-20: «que no se lea todo perfecto»]: los modelos de imagen escriben mal y un cartel completo y nítido delata la IA. Los carteles se ven **cortados por el encuadre, fuera de foco, de costado, gastados, tapados por algo o con una o dos palabras legibles como mucho**. Nunca un menú ni una pizarra entera en foco. Preferir fachadas sin cartel, persianas, afiches pegados y rotos, grafiti. No inventar direcciones ni marcas reales.

### 5.6 No repetir dentro de un mismo modelo
Cada una de las cuatro fotos cambia de **persona**, fondo, ropa, prop, energía y plano (5.4 y 5.10). Los cuatro personajes (5.4) reaparecen en cada modelo, uno por foto.

### 5.7 Lifestyle de armazones (lente transparente) [Observado en Malba y Bulevar]
- **Los ojos se ven** a través del lente: la mirada es parte de la foto (sigue siendo fuera de cuadro, nunca a cámara). Controlar el reflejo para que no tape los ojos.
- Gestos [Observado]: bajar la mirada a un libro, un cuaderno o la taza, o mirar hacia afuera de cuadro con las manos ocupadas. **En las 24 fotos de la hoja `lifestyle-casting-12-modelos.jpg` nadie se toca el armazón.** Tocarse o ajustarse el armazón queda en LS-01 como idea, pero produce una pose de campaña y se descarta.
- Referencias: `public/catalog/malba-rosa-mosaico/lifestyle-01.webp` a `04` y `public/catalog/bulevar-lima/lifestyle-01.webp` a `04`.
- El resto (casting, luz, locaciones, vestuario) no cambia.

### 5.8 Realismo documental: cómo evitar el aspecto de IA [Observado + rechazo del 2026-12-20]
El primer lifestyle de Nébula generado fue rechazado: hombre con campera de cuero nueva tocándose el armazón, cara llenando el cuadro, luz dorada a contraluz con halo, piel y cuero con brillo plástico, fondo de vidriera con bokeh perfecto y ninguna señal de barrio. Se leía como modelo internacional de campaña y no como un vecino de San Telmo. Referencia de lo correcto: `https://raw.githubusercontent.com/fedeposada-front/altapint.ar/main/docs/contexto/referencias-visuales/lifestyle-casting-12-modelos.jpg`.

| | **Rechazar** (aspecto IA / campaña) | **Correcto** (lo publicado) |
|---|---|---|
| Encuadre | Cara enorme, retrato tipo beauty: la cabeza ocupa ≈ 42 % del alto | La cabeza ocupa ≈ 28 a 34 % del alto; se ven hombros, torso, manos y el prop sobre la mesa; el sujeto no es simétrico ni está centrado |
| Luz | Contraluz dorado con halo, borde de luz en el pelo, destellos y luces de vidriera desenfocadas | Sol bajo y lateral, duro, con sombras de bordes definidos (ventana, persiana, hojas) sobre piel y pared; sin halos; negros densos; relleno mínimo |
| Piel | Pareja, pulida o cerosa, poros hipernítidos y brillo aceitoso | Tono desparejo, brillo leve solo en frente y nariz, ojeras, arrugas de expresión, vello, lunares, barba despareja; sin retoque |
| Pelo | Rulos perfectos de peluquería | Frizz, mechones sueltos, aplastado de un lado |
| Ropa | Cuero nuevo y brillante, remera impecable | Ropa usada y lavada, opaca, con arrugas, pelusa y puños gastados; el cuero, solo gastado y mate |
| Fondo | Vidriera genérica con bokeh cálido | Revoque descascarado, hormigón manchado, persiana de chapa, puerta vieja de madera o hierro, baldosas de vereda rotas, cables, plátanos; el fondo se lee, no se derrite |
| Pose | Mano tocando el armazón, gesto de campaña | Manos ocupadas en algo cotidiano (taza, cuaderno, mate, cámara, vaso); la persona no sabe que la miran |
| Textura | Limpia y nítida al extremo, tipo HDR | Grano leve de película, algo de desenfoque en los bordes, micro-movimiento; sin nitidez exagerada |
| Producto | Reflejos especulares exagerados, veteado o tinte que no tiene | Idéntico al armazón aprobado; reflejos naturales de luz de tarde |

**Imperfección controlada** [dirección de Federico, 2026-12-20: «más roto, más imperfecto, más espontáneo, más casual»]. La marca es editorial, pero tiene que sentirse cercana: «este armazón te va a quedar tan bien como en tu día a día». La foto se ve como un momento de la vida de un argentino común, no como una producción. Se busca:
- Encuadre algo descentrado o apenas torcido, con un hombro, una mano o el borde de una mesa cortados por el cuadro.
- Algo en primer plano que estorba un poco (el hombro de un pasante, una rama, el borde de un cartel).
- Fondo con desorden real: gente de paso, bicicleta, auto estacionado, ropa tendida, cables, tachos, cajones.
- Foco no perfecto, exposición no perfecta: una zona quemada por el sol, otra en sombra cerrada.
- La persona a mitad de su propio gesto (bajar la mirada, cambiar de mano la taza, mirar hacia la calle, acomodar la cámara), con una expresión que no está lista para la cámara. Siempre dentro de lo permitido de 1.3.
- Ropa de todos los días, no «producida»: arrugas, un botón mal abrochado, una manga arremangada despareja.
- Nunca un cartel o pizarra entera y legible en foco (5.5), ni una escena donde todo esté ordenado y a juego.

**Test final**: se mira la foto chica, como en la grilla de la tienda. Si parece campaña, retrato de estudio o «modelo», se rehace.

**Bloque de realismo** (se agrega a todos los pedidos lifestyle):
> Foto documental de calle, no retrato de campaña. Cámara 35 mm, f/4, grano leve de película 400 ISO. Sol bajo y lateral de tarde, duro, con sombras definidas; sin contraluz dorado ni halo. Piel real y despareja, con poros, ojeras, vello y barba irregular, sin retoque ni brillo plástico. Pelo con frizz y mechones sueltos. Ropa usada, lavada y opaca, con arrugas. La persona está ocupada en algo cotidiano con las manos, mira hacia afuera de cuadro y no toca el armazón. La cabeza ocupa un tercio del alto del cuadro, se ven los hombros, las manos y el prop. Fondo real y legible, de barrio antiguo de Buenos Aires. Sin bokeh exagerado, sin HDR, sin look de modelo ni de publicidad.

### 5.9 Argentinidad: personas y lugares [Observado + dirección de Federico, 2026-12-20]
**Personas.** Vecinos de barrio porteño, no modelos internacionales. Rasgos de mezcla rioplatense (ítalo-española y criolla): tez trigueña u oliva, cejas marcadas, nariz con carácter, rasgos algo asimétricos, pelo oscuro, entre 30 y 38 años, físico cotidiano (ni gimnasio ni atlético). Expresión neutra o pensativa. Se evitan la mandíbula esculpida, la sonrisa blanqueada, el bronceado de playa y la simetría perfecta. Las dos personas son las del casting de 5.4 y de la hoja de casting.

**Lugares.** La foto tiene que leerse como barrio con historia, antiguo pero vivido y ya actualizado: San Telmo y Palermo Viejo, también Chacarita y Almagro.
- **San Telmo**: veredas angostas de baldosa vieja y adoquines, casas coloniales e italianizantes de dos plantas con balcones de hierro, puertas altas de madera con herrajes, revoque descascarado ocre o gris, persianas de chapa, faroles, bares notables con mesas de mármol o madera, carteles de comercio de barrio pintados a mano.
- **Palermo Viejo**: casas bajas con enredadera, fachadas restauradas con carpintería negra, bares y galerías con mesas en la vereda, murales, plátanos.
- **Mezcla de lo antiguo con lo nuevo**: un local moderno detrás de una fachada vieja, una galería en una casa chorizo, un café de especialidad en un zaguán.
- **Señales de vida real**: cables, caños de gas, afiches pegados y rotos, stickers, un auto estacionado, gente de paso al fondo.
- **Se evitan**: estética de Nueva York, París o Milán, carteles en inglés, neones, rooftop de bar, bares de hotel, cartelería con texto inventado (ver 5.5), y todo lo prohibido de 1.3.

### 5.10 Variedad de entornos [LS-01, capítulo III + lo observado]
Referencias: las hojas `lifestyle-casting-12-modelos.jpg` y `lifestyle-entornos-03-04-12-modelos.jpg` (las 48 publicadas). **Lo publicado se repite**: casi todo es mesa de café, escalón o pared, y casi todo exterior. LS-01 trae más variedad y es la fuente que se usa.

**Las siete locaciones de la marca** [LS-01, radio de 4 km: Palermo, San Telmo, Chacarita, Villa Crespo, Recoleta]
1. **San Telmo, pasajes empedrados y muros pintados**: esquinas con grafiti, locales con persianas de madera, paredones color terracota. Mejor hora 17:00 a 18:30.
2. **Palermo, mesa de vereda de café**: mesas chicas, ligustro detrás.
3. **Recoleta, hormigón a la vista**: edificios brutalistas, sombras duras, líneas verticales.
4. **Palermo, interior de galería**: pisos pulidos, columna central, obras grandes.
5. **Almagro, azotea real** (no «rooftop bar»): piso de baldosa, ropa colgada, antena.
6. **Chacarita, talleres y studios compartidos**: portones de madera, paredones manchados, herramientas a la vista, vida de fondo.
7. **San Telmo, librería independiente**: estanterías llenas, una ventana a la calle, luz de fin de tarde.

**Regla por set de cuatro fotos**
- Cuatro locaciones distintas; **como máximo una mesa de café**.
- Al menos **una interior** (galería, librería, studio) y al menos **una de pie**.
- Mezclar posturas: de pie, sentada, apoyada contra una pared.
- Variar la distancia a cámara dentro del plano medio corto (5.2); no cuatro retratos iguales.
- Cada arquetipo vive en su propio entorno (tabla de 5.4); fuera de ahí se elige entre las siete locaciones.

## 6. Video (2 por modelo)
Se generan **a partir de las fotos ya aprobadas** (imagen a video), nunca desde cero, para que el armazón sea el mismo. Herramienta: cualquiera que haga imagen a video (Sora, Veo, Kling, Runway u otra); el documento no depende de una en particular. Se hace una vez aprobadas las cinco fotos de producto y las cuatro lifestyle.

### 6.1 Formato final [Observado en los 24 videos publicados]
MP4 H.264, sin audio, **470×784 px (9:16)**, **30 fps, 151 cuadros (5,03 s)**, yuv420p, con `faststart`. Peso publicado: producto 150 a 190 KB, lifestyle 280 a 800 KB. Tope del panel: **8 MB**. Sin texto, logos ni números dentro del video. Las herramientas suelen entregar otro formato: se conforma después (6.4).

### 6.2 Video de producto (`product-video.mp4`)
- **Qué es** [Observado]: el armazón gira 360° sobre su eje vertical, centrado, sobre el mismo fondo cálido, con la misma escala y luz que el hero front y una sombra de contacto suave que lo acompaña. Cámara fija, sin zoom ni cortes.
- **Dos estilos publicados**: 8 de 12 modelos tienen **giro continuo** (cada cuadro cambia) y 4 (Acuario, Bulevar, Liniers, Riada) tienen **stop motion**: 8 poses sostenidas unos 17 cuadros (≈0,55 s) con salto instantáneo entre pose y pose. **Para Nébula se usa giro continuo**, el estilo mayoritario y el que más herramientas hacen bien.
- **Cuadro inicial**: la vista tres cuartos aprobada (`three-quarter`). Cuadros finales: el giro completa la vuelta.
- **Prompt** (adjuntando la foto tres cuartos aprobada como primer cuadro): «Video de 5 segundos, cámara fija. El armazón de la imagen gira solo 360° sobre su eje vertical a velocidad constante, centrado sobre fondo cálido liso #FAF6F3, con una única sombra de contacto suave que gira con él. Luz de estudio fija. El armazón no cambia de forma, color, brillantina ni lente en ningún cuadro: lente completamente transparente. Sin zoom, sin cortes, sin texto, sin logos, sin partículas ni efectos.»
- **Se rechaza si**: el armazón se deforma o cambia de color en algún punto del giro, el lente se tiñe, aparece un segundo armazón, la sombra salta, el fondo cambia de tono o la cámara se mueve.

### 6.3 Video lifestyle (`lifestyle-video.mp4`)
- **Qué es** [Observado]: la foto lifestyle 01 (Hombre 01) en movimiento leve durante 5 s: cámara fija, la persona respira, parpadea, gira apenas la cabeza o mueve una mano, y el entorno se mueve apenas (sombras de hojas, gente al fondo, vapor). En los publicados la persona mira fuera de cuadro casi todo el video y al final gira un poco la cabeza hacia cámara con gesto serio.
- **Cuadro inicial**: la lifestyle 01 aprobada.
- **Prompt** (adjuntando esa foto como primer cuadro): «Video de 5 segundos de esta foto, cámara fija y sin zoom. Movimiento mínimo y natural: respira, parpadea una vez, mueve apenas la cabeza y las manos; se mueven levemente las sombras y la gente del fondo. La persona sigue mirando hacia afuera de cuadro y, al final, gira un poco la cabeza hacia la cámara con gesto serio. No sonríe, no hace gestos de publicidad, no se toca el armazón. El rostro, el armazón y la ropa no cambian de forma ni de color. Luz y grano de documental, sin efectos, sin texto.»
- **Se rechaza si**: la cara cambia o se deforma, sonríe a cámara, el armazón cambia o se tiñe el lente, el movimiento es exagerado o parece animación, o aparece texto.

### 6.4 Conformar al formato publicado
Se hace después de generar, con `ffmpeg` (sirve para cualquier video de cualquier herramienta): recorta a 9:16, escala a 470×784, fija 30 fps y 151 cuadros, quita el audio y comprime:
`ffmpeg -i entrada.mp4 -vf "scale=470:784:force_original_aspect_ratio=increase,crop=470:784,fps=30" -frames:v 151 -an -c:v libx264 -preset veryfast -crf 28 -pix_fmt yuv420p -movflags +faststart product-video.mp4`
Si el video original dura menos de 5 s se estira o se repite el último cuadro; si dura más, se recorta lo que sobra. Revisar el peso (tope 8 MB) y mirarlo completo antes de publicar. Se publica por el repo (`public/catalog/<slug>/product-video.mp4` y `lifestyle-video.mp4`) o por el panel (subir MP4).

### 6.5 Decisión pendiente
El documento original pide cierre con logo y «marcos distintos» al final del video. No se vio en los cuadros publicados que se revisaron: no se agrega salvo que Federico lo pida.

## 7. QA antes de entregar (si un punto falla, se rehace)
Producto: fondo cálido liso, una sola sombra difusa, armazón centrado y apoyado, sin props, solo el producto aporta color, hiperrealista, mismos ángulo, escala y luz que la referencia.
Detail grid (sección 4, punto por punto): exactamente 4 viñetas circulares 2×2 de ≈46 a 49 % del ancho, casi tangentes, bloque centrado entre el 20 y el 80 % del alto, feather invisible, fondo cálido entre ellas, partes en el orden de 4.3, luz arriba a la izquierda, sin recuadros, líneas, números ni texto.
Lifestyle: ¿pasa el filtro de marca de 1.3 (sin comida, bolsas ni celular)?, ¿son los cuatro arquetipos de 5.4, con caras distintas?, ¿cuatro locaciones distintas, una interior y una de pie (5.10)?, ¿mira fuera de cuadro?, ¿luz natural lateral dura?, ¿plano medio corto 9:16?, ¿gesto y no pose?, ¿styling sobrio?, ¿cartelería sin errores?, ¿pasa el test de realismo de 5.8 y la argentinidad de 5.9?, ¿nadie se toca el armazón?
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

**Shot list lifestyle** [Propuesta v4, 2026-12-20: reemplaza a las anteriores, que incluían escenas de mandados. Sale solo de los cuatro arquetipos de LS-01 (5.4) y de sus locaciones (5.10)]. Armazón con lente transparente: ojos visibles, mirada fuera de cuadro, armazón completo y nítido, nadie se toca el armazón, nada de cartel completo en foco.
1. **Mateo (hombre)**: de pie junto a una columna de hormigón, adentro de una galería de Palermo, overshirt negra y sweater azul marino, cámara 35 mm en la mano, mirando hacia un costado. Interior, de pie.
2. **Julia (mujer)**: sentada o apoyada en un muro pintado de un pasaje empedrado de San Telmo, campera grafito, pantalón de lino crudo, pelo corto, tatuajes en las manos, mate térmico de acero, mirada a media distancia. Exterior.
3. **Tomás (hombre)**: frente a un portón de madera de un studio de Chacarita, campera de trabajo color tabaco, manos con pintura, aerosol gastado, hombros relajados, mirada al borde. Exterior, de pie.
4. **Camila (mujer)**: mesa de vereda de un café de Villa Crespo o Palermo, blazer crudo y remera grafito, dos cadenas de plata, taza con las dos manos, laptop, vaso de agua y revista doblada sobre la mesa. Exterior, sentada. Es el único café del set.

### 8.3 Cómo generar desde una sola foto (una vista por vez)
**Entradas.** La herramienta lee el repo público por su cuenta (este documento y las fotos de `public/catalog/`). Federico solo pega el prompt de arranque; después la herramienta le pide una foto del producto y la descripción técnica del proveedor, y recién ahí empieza a generar.

**Prompt de arranque** (se pega una sola vez, en un chat nuevo):
> Sos el generador de fotos de ALTAPINT.AR. Leé el repo público https://github.com/fedeposada-front/altapint.ar en este orden: 1) `docs/contexto/README.md`; 2) las fuentes de marca `docs/contexto/01-identidad-y-marca/01_BRAND_CORE_TRANSCRIPTION_12_PAGES.txt` y `docs/contexto/01-identidad-y-marca/transcripciones/LS-01-lifestyle-system-48-frames.txt`, que mandan sobre todo lo demás; 3) `docs/contexto/DIRECCION-VISUAL-FOTOS.md` completo, que dice cómo generar a partir de ellas (sección 1.1: la marca manda, y la lista cerrada de 1.3); 4) `docs/contexto/CONTRADICCIONES-Y-PRECEDENCIA.md`. No agregues escenas, personas ni objetos que no salgan de esas fuentes. Las referencias visuales son las hojas JPG de la sección 2.1 del documento (abrilas por su URL). Si no podés ver imágenes, trabajá con las descripciones escritas y las medidas de las secciones 2.1 a 5: son suficientes, y no me pidas que te adjunte nada.
> Cuando termines, decime en cinco líneas qué entendiste y pedime solo tres cosas: la foto del producto, la descripción técnica del proveedor y si es anteojo de sol o armazón con lente transparente.
> Con eso, respondé primero con el bloque de producto (descripción precisa del producto de la foto, que va a ser su definición fija) y qué vistas vas a tener que deducir. Esperá mi OK. Después generá una imagen por vez, en el orden del documento, y esperá mi aprobación antes de la siguiente. El producto de todas las imágenes es exactamente el de mi foto. Sin texto, logos ni números dentro de la imagen. No inventes datos técnicos.

**Si la herramienta pide una orden por vista**, estas son las instrucciones cortas (misma conversación):
1. «Generá **Hero front** según la sección 3.» 2. «Generá **Side left** según la sección 3.» 3. «**Three quarter**…» 4. «**Rear three quarter**…» 5. «Generá el **detail grid** siguiendo literalmente la sección 4 (cuatro viñetas circulares 2×2).»
6. a 9. «Generá **Lifestyle 01** (y luego 02, 03, 04) siguiendo literalmente las secciones 5, 5.4, 5.7 [si es armazón], 5.8 (con su bloque de realismo), 5.9 y 5.10, con este arquetipo y esta escena: [fila del shot list]. Mirá las hojas de lifestyle de la sección 2.1.»

Cada vez que una vista se aprueba, pasa a ser el ancla de producto para las siguientes. Si una sale mal, se corrige con una frase en el mismo chat («el lente salió con tono, tiene que ser transparente como en la imagen A»).

**Bloque de producto validado de Nébula** (para comparar con el que escriba la herramienta, o pegarlo directo si no lo hace bien):
> Armazón óptico ojo de gato oversize, idéntico al de la imagen A: acetato rojo cereza translúcido y brillante con motas muy finas de brillantina apenas visibles, puntas superiores externas altas y afiladas, aros grandes y profundos, puente bajo, patillas planas y anchas junto al frente que se afinan hacia la punta, con un pequeño bloque en la unión. **Lentes completamente transparentes, sin tono, sin degradé y sin reflejos de color: se ve el fondo a través.** No es un anteojo de sol.

**Fallas típicas con este armazón** (rechazar y regenerar): lente con tono o reflejo oscuro, brillantina densa como en las fotos viejas, rojo demasiado oscuro, aros más chicos, puntas menos altas, patillas finas o asimétricas, bisagras de más.

**Qué inventa la herramienta, y se acepta:** las vistas que la foto no muestra (perfil, trasera, interior de las patillas) y la cara y el cuerpo de las personas de las lifestyle, que se describen por rasgos en 5.4 (sin fotos de casting, el parecido entre modelos es aproximado). Cuando llegue el primer armazón físico se lo compara una vez con la imagen aprobada y con el perfil; si algo difiere, se regenera esa vista. No bloquea la publicación.

## 9. Publicación
- **Por el repo**: reemplazar los archivos con los mismos nombres dentro de `public/catalog/nebula-rubi/` (`hero-front.webp`, `three-quarter.webp`, `side-left.webp`, `rear-three-quarter.webp`, `detail-grid.webp`, `lifestyle-01.webp` a `lifestyle-04.webp`, `product-video.mp4`, `lifestyle-video.mp4`), por pull request. El generador `npm run generate:products` lee esos nombres.
- **Por el panel `/admin`** (cuando esté conectado el almacenamiento): subir cada foto en el orden de la ficha. Al subir una foto, la tienda usa solo las del panel para ese modelo.
- Nébula sigue oculta hasta que Federico apruebe las fotos nuevas.

## 10. Decisiones pendientes de Federico
1. Aprobar el shot list de Nébula o corregirlo.
2. Confirmar qué datos del proveedor se publican (8.2) y revisar la descripción emocional reescrita para el armazón.
3. Qué herramienta de imágenes se usa (hoy, ChatGPT con el prompt de arranque de la sección 8.3).
4. Para cada otro modelo en stock: tipo (sol o armazón), una foto del proveedor y su descripción (sección 8.1).
5. Si los videos se rehacen y si el cierre con logo y «marcos distintos» sigue vigente.
