# ALTAPINT.AR — catálogo recuperado desde GitHub

Fuente de catálogo/editorial: `src/data/products.js` (rama main).
Fuente de activos y fichas: `public/catalog/<slug>/product.md`.
Fuente operativa de precio/stock/venta online: Cloudflare D1, según `docs/V2-COMMERCE-FOUNDATION.md`.

## Entradas visibles en el array `src/data/products.js` en la revisión
| Modelo | Variante | Slug |
|---|---|---|
| Acuario | Cian Lima | `acuario-cian-lima` |
| Bulevar | Lima | `bulevar-lima` |
| Cairo | Mandarina Humo | `cairo-mandarina-humo` |
| Liniers | Carey Habana | `liniers-carey-habana` |
| Malba | Rosa Mosaico | `malba-rosa-mosaico` |
| Mármol | Botánico | `marmol-botanico` |
| Mercer | Mandarina | `mercer-mandarina` |
| Ravena | Esmeralda Chicle | `ravena-esmeralda-chicle` |
| Riachuelo | Hueso Carbón | `riachuelo-hueso-carbon` |
| Riada | Mandarina | `riada-mandarina` |
| Rivadavia | Petróleo | `rivadavia-petroleo` |

## Carpeta conservada pero no activa
- Nébula — Rubí (`nebula-rubi`). La carpeta y sus activos siguen en el repo, pero no estaba entre las entradas del array observado. El documento V2 dice que fue retirada del catálogo visible hasta corregir sus fotografías.

## Activos por modelo
Cada carpeta contiene `product.md`, `hero-front.webp`, `side-left.webp`, `three-quarter.webp`, `rear-three-quarter.webp`, `detail-grid.webp`, cuatro lifestyle WebP y dos MP4 (product-video y lifestyle-video). El árbol revisado sumó 12 carpetas, 108 WebP y 24 MP4.

## Advertencias
- No reutilizar precios escritos en `product.md` como precios actuales.
- Los precios en `products.js` son contenido de frontend y no prevalecen sobre D1.
- No asumir que los estados textuales “disponible” en `product.md` acreditan stock.
- No publicar atributos técnicos sin verificar la ficha del proveedor, el producto físico o la documentación original.
