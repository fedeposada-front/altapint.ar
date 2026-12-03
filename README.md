# ALTAPINT.AR

Catálogo editorial de anteojos y armazones. React + Vite + Tailwind CSS.

## Desarrollo local

```bash
npm install
npm run dev
npm run build
```

## Publicación: Cloudflare Pages

1. Abrí [Cloudflare Workers & Pages](https://dash.cloudflare.com/?to=/:account/workers-and-pages).
2. Create → Pages → Connect to Git.
3. Autorizá GitHub y seleccioná `fedeposada-front/altapint.ar`, rama `main`.
4. Configuración de compilación:
   - Framework preset: **Vite**
   - Build command: **npm run build**
   - Build output directory: **dist**
   - Root directory: **/** (raíz)
5. Deploy. Comprobá la URL `*.pages.dev` entregada por Cloudflare antes de modificar los DNS.
6. Agregá `altapint.ar` como dominio a Cloudflare (plan Free). Conservá todos los registros DNS existentes que correspondan a servicios activos, especialmente MX/TXT de correo, si los hubiera.
7. En el proyecto Pages → Custom domains → Set up a domain → `altapint.ar`. Para el dominio raíz Cloudflare exige que la zona use sus nameservers.
8. En NIC Argentina, sección delegación del dominio, reemplazá los nameservers por **los dos valores exactos que Cloudflare asigne a tu zona**. No uses nameservers de ejemplo ni valores de otro dominio.
9. Agregá también `www.altapint.ar` en Custom domains y configurá redirección a `https://altapint.ar` según el panel.
10. Validá DNS activo, HTTPS, carga del catálogo, imágenes, filtros, detalle y CTA WhatsApp en mobile y desktop.

**No cambiar la delegación de NIC antes de que Cloudflare muestre los nameservers específicos y la zona DNS esté revisada.**

## Evolución comercial

La decisión y los lotes vigentes están en [docs/V2-COMMERCE-FOUNDATION.md](docs/V2-COMMERCE-FOUNDATION.md); las instrucciones obligatorias están en [AGENTS.md](AGENTS.md). En esta rama el storefront funciona como catálogo editorial por defecto. El backend, D1, Access y checkout no se consideran activados por el código: requieren configurar y verificar el ambiente autorizado. No publicar ni habilitar cobros antes de resolver esos bloqueos.

Estilos y tokens compartidos: `src/index.css`. Componentes de producto: `src/storefront/Product.jsx`. La tienda usa los mismos datos y reglas de comercio de los lotes anteriores.
