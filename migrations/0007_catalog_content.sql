-- Editable product content (name, variant, category, description, specs, order, visibility).
-- Own table and own revision: catalog_skus.revision moves with every stock reservation and would make text edits conflict with sales.
-- Seeded from src/data/products.js on 2026-12-18; that file remains the fallback and the list of valid SKUs. Additive: apply before deploying code that reads it.
CREATE TABLE catalog_content (
  sku TEXT PRIMARY KEY NOT NULL REFERENCES catalog_skus(sku),
  name TEXT NOT NULL CHECK (length(name) BETWEEN 1 AND 60),
  variant TEXT NOT NULL DEFAULT '' CHECK (length(variant) <= 60),
  category TEXT NOT NULL CHECK (category IN ('anteojos-de-sol', 'armazones')),
  description TEXT NOT NULL DEFAULT '' CHECK (length(description) <= 2000),
  specs TEXT NOT NULL DEFAULT '[]' CHECK (json_valid(specs) AND json_type(specs) = 'array'),
  sort_order INTEGER NOT NULL DEFAULT 0 CHECK (sort_order BETWEEN 0 AND 9999),
  visible INTEGER NOT NULL DEFAULT 1 CHECK (visible IN (0, 1)),
  revision INTEGER NOT NULL DEFAULT 1 CHECK (revision BETWEEN 1 AND 9007199254740990),
  admin_updated_by TEXT CHECK (admin_updated_by IS NULL OR length(admin_updated_by) BETWEEN 1 AND 128),
  updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
) STRICT;

INSERT INTO catalog_content (sku, name, variant, category, description, specs, sort_order) VALUES
  ('acuario-cian-lima', 'Acuario', 'Cian Lima', 'anteojos-de-sol', 'Hay lentes que intentan mezclarse.

Estos hacen exactamente lo contrario.

El azul eléctrico levanta cualquier look sin ponerse pesado. El frente redondo exagerado tiene algo retro, pero pasado por una mirada más gráfica, más porteña, más de galería que de playa.

Funcionan mejor cuando el resto está simple: remera blanca, camisa abierta, concreto, sombra de tarde.

De esos anteojos que entran primero al lugar.', '["Marco plástico translúcido color azul cian","Lentes de policarbonato verde degradé","Protección solar UV400","Forma circular / redondeada","Ancho total del armazón: 142.5 mm","Ancho del lente: 63 mm","Alto del lente: 53 mm","Puente: 17 mm","Largo de patillas: 147 mm","Bisagras metálicas integradas"]', 10),
  ('bulevar-lima', 'Bulevar', 'Lima', 'armazones', 'Hay marcos que acompañan.

Y hay otros que entran primero al lugar.

Este tiene algo de objeto gráfico porteño. Amarillo intenso adelante. Verde profundo en las patillas. Una mezcla rara entre pieza de diseño noventosa y biblioteca de arte contemporáneo.

No busca quedar bien con todo.

Busca levantar cualquier básico.

Funciona con remera blanca, campera gastada, pelo recién lavado y café en mano. Tiene presencia sin caer en el exceso. Se nota desde lejos, pero el gesto sigue siendo relajado.

Un marco para gente que mira antes de hablar.', '["Lentes transparentes de policarbonato (PC)","Marco y patillas en policarbonato","Bisagra metálica de aleación dorada","Formato rectangular oversize","Uso estético / fashion eyewear","Terminación brillante","Peso liviano"]', 20),
  ('cairo-mandarina-humo', 'Cairo', 'Mandarina Humo', 'anteojos-de-sol', 'Hay marcos que acompañan.

Y hay otros que cambian cómo entrás a un lugar.

Este tiene algo de galería en Palermo un jueves a la tarde.

Algo de pared naranja gastada por el sol.

Algo de mesa compartida, café frío y una conversación que se estira más de la cuenta.

La transparencia caramelo le baja solemnidad al rectángulo duro.

Los lentes celestes enfrían todo justo lo necesario.

Queda re bien con ropa simple: denim, negro, algodón lavado, campera de trabajo. No necesita mucho alrededor.

Tiene presencia, pero no busca llamar la atención a los gritos.

Es más esa gente que alguien termina mirando dos veces sin saber bien por qué.

Liviano, firme y cómodo para usar todos los días.

Ciudad, viaje, vereda, oficina, recital o domingo lento.', '["Armazón de policarbonato translúcido color ámbar","Lentes de plástico con acabado espejo degradé","Protección UV400","Formato rectangular pequeño / urbano","Bisagras metálicas integradas","Peso: 54,5 g","Ancho de lente: 4,9 cm","Alto de lente: 4,4 cm","Puente: 2,3 cm","Largo de patilla: 14,6 cm","Ancho total frontal: 14,8 cm"]', 30),
  ('liniers-carey-habana', 'Liniers', 'Carey Habana', 'anteojos-de-sol', 'Una silueta filosa.

De esas que entran antes que la persona.

El frente negro brillante baja el tono justo para que las patillas hagan el resto: carey tabaco, manchas cálidas, un gesto más nocturno que playero. Tiene algo de galería en Palermo después de las seis. Algo de mesa sobre vereda y mirada corta.

No busca verse clásica.

Busca presencia.

El frente angular y apenas agresivo le da estructura a la cara sin caer en el exagerado Y2K. La patilla ancha suma peso visual y hace que el marco se sienta más objeto que accesorio. Re queda con básicos negros, denim crudo, cuero usado o camisas amplias.

Un lente para gente que ya sabe cómo quiere entrar a un lugar.

Silencioso. Pero imposible de ignorar.', '["Tipo: Gafas de sol","Estilo: Cuadrado / Angular","Material del marco: Plástico","Material de lentes: Policarbonato (PC)","Protección: UV400","Atributos ópticos: Visión HD","Peso: Ligero","Bisagras: Metálicas","Ancho del lente: 51 mm","Alto del lente: 34 mm","Puente: 20 mm","Ancho total frontal: 143 mm","Largo de patillas: 138 mm"]', 40),
  ('malba-rosa-mosaico', 'Malba', 'Rosa Mosaico', 'armazones', 'Hay marcos que gritan y otros que aparecen de a poco. Este va por el segundo camino.

El frente rosa baja la voz. La patilla cambia el ritmo. Cuando gira aparecen manchas, textura y movimiento. Tiene esa energía de alguien que mezcla básicos con una pieza distinta y hace que todo cierre sin esfuerzo.

De esos anteojos que quedan re bien con una remera blanca, un café largo y una mañana sin apuro.', '["Materiales: marco PC (policarbonato)","Tipo: borde completo","Forma: ovalada","Peso: 29 g","Bisagras: metálicas laminadas","Apoyo nasal: ergonómico","Patillas: ergonómicas curvas con diseño multicolor técnico","Alto lente: 4.9 cm","Ancho lente: 5 cm","Puente nasal: 2 cm","Ancho total frente: 13.6 cm","Largo patilla: 14 cm"]', 50),
  ('marmol-botanico', 'Mármol', 'Botánico', 'anteojos-de-sol', 'Hay marcos que acompañan.

Y hay otros que entran antes que vos.

Este tiene algo de objeto gráfico porteño: frente carey profundo, geometría cuadrada exagerada y una patilla verde que corta la escena como un detalle de diseño industrial. Se siente más galería de Palermo que accesorio de temporada.

Pesan visualmente. Pero no cansan.

Tienen presencia sin ponerse gritones.

Quedan tremendos con básicos, sastrería relajada, remera blanca o cuero usado. Funcionan cuando querés levantar todo el look sin parecer producido de más.

Son de esos anteojos que hacen silencio y aun así se notan.', '["Marco de policarbonato","Patillas de policarbonato (PC)","Lente material C.A.","Forma cuadrada oversized","Alto del lente: 5 cm","Ancho total del frente: 14.5 cm","Puente nasal: 2.2 cm","Largo de patilla: 13.5 cm","Color: frente carey ámbar oscuro + patilla verde intenso"]', 60),
  ('mercer-mandarina', 'Mercer', 'Mandarina', 'anteojos-de-sol', 'Hay marcos que acompañan y otros que entran primero al lugar.

Este cae en la segunda categoría. El naranja empuja la escena, pero la geometría baja el volumen justo antes de exagerar. Tiene algo de galería un martes a la tarde, de café largo y de mirar una vidriera un rato más de lo necesario.

Te los ponés y la ropa pasa a segundo plano. La presencia ya está hecha.', '["Materiales: marco y patillas PC (policarbonato), lentes PC","Ancho lente: 5,7 cm","Alto lente: 4,3 cm","Puente: 2,2 cm","Ancho armazón: 13,7 cm","Largo patillas: 14,1 cm","Protección: UV400 · categoría 2 · protección diaria contra reflejos","Peso: 36 g","Bisagras: aleación dorada 2+1"]', 70),
  ('ravena-esmeralda-chicle', 'Ravena', 'Esmeralda Chicle', 'anteojos-de-sol', 'Hay marcos que acompañan. Y hay otros que entran antes que vos.

El verde profundo y la patilla rosa generan esa mezcla rara entre seguridad y juego. Tiene algo de salir de una galería en Palermo y cruzarte media ciudad sin cambiar nada más que la actitud. Re va con una remera lisa, una camisa abierta o esa campera que ya tiene historia.

Se hacen notar sin levantar la voz.', '["Materiales del marco: plástico","Materiales de las lentes: PC (policarbonato)","Materiales de las patillas: PC (policarbonato)","Alto lente: 6.5 cm","Ancho total frente: 15.3 cm","Ancho lente: 5.5 cm","Puente nasal: 2.0 cm","Peso: 50 g","Bisagra: metálica laminada"]', 80),
  ('riachuelo-hueso-carbon', 'Riachuelo', 'Hueso Carbón', 'anteojos-de-sol', 'Hay marcos que acompañan.

Y otros que entran primero al lugar.

Riachuelo tiene algo escultórico. Frente ancho, líneas tensas y una geometría que parece salida de una galería en Barracas. El contraste hueso brillante con las patillas negras le da una presencia rara: fuerte, limpia y bastante canchera sin necesitar logos gigantes.

Queda tremendo con básicos. Campera negra, remera blanca, pelo atado, café en mano. Tiene esa energía medio editorial que funciona igual de bien en Palermo al mediodía o saliendo tarde por San Telmo.

No intenta ser clásico.

Tampoco minimalista.

Es un marco protagonista. De esos que cambian la cara apenas te los ponés.', '["Tipo: gafas de sol fashion cuadradas","Material del marco: plástico","Material de lentes: policarbonato","Protección: UV400","Ancho total del frente: 145 mm","Alto del marco/lente: 47 mm","Ancho de lente: 54 mm","Puente nasal: 15 mm","Largo de patilla: 139 mm","Terminación: frontal blanco brillante con patillas negras oversize"]', 90),
  ('riada-mandarina', 'Riada', 'Mandarina', 'anteojos-de-sol', 'Hay colores que piden permiso.

Este no.

Riada — Mandarina entra primero y habla después.

Una silueta rectangular bien baja, con frente ancho y patillas gruesas que empujan toda la energía hacia adelante. Tiene algo de verano porteño exagerado, de persiana pintada en Chacarita, de tarde pesada sobre hormigón caliente.

El naranja no busca combinar. Busca aparecer.

La geometría recta y apenas agresiva equilibra el brillo plástico del marco con una actitud más seca, más urbana. Queda tremendo con básicos apagados: denim lavado, negro, gris cemento, blanco roto.

Son esos anteojos que transforman una remera simple en una decisión.', '["Marco plástico color naranja brillante","Lentes de policarbonato color humo","Protección UV400","Frente total: 145 mm","Ancho de lente: 70 mm","Alto del armazón: 38 mm","Puente nasal: 20 mm","Largo de patillas: 143 mm","Estilo rectangular slim","Bisagras laterales integradas","Diseño liviano para uso urbano y exterior"]', 100),
  ('rivadavia-petroleo', 'Rivadavia', 'Petróleo', 'armazones', 'Un marco con presencia tranquila.

Geométrico, filoso, pero sin rigidez. Tiene esa energía de alguien que entra a un café en Palermo y no necesita llamar la atención para que lo miren igual.

El azul profundo cambia según la luz. A veces tinta. A veces petróleo.

La patilla con acento interno suma un gesto inesperado sin romper la limpieza del frente.

Se siente más editorial que clásico.

Más diseño independiente que oficina corporativa.

Funciona con ropa simple. Remera blanca, saco gastado, denim oscuro, pilotín negro. El lente hace el resto.

Ideal para alguien que mezcla objetos funcionales con piezas que tienen carácter.

No exagera. Pero tampoco pasa desapercibido.', '["Material lente: policarbonato","Material patillas: policarbonato (PC)","Bisagras: aleación metálica dorada","Ancho total del marco: 14.7 cm","Ancho lente: 5.1 cm","Alto lente: 4.4 cm","Puente: 2.2 cm","Largo patilla: 14 cm","Apoyos nasales: integrados, confortables, baja presión"]', 110);
