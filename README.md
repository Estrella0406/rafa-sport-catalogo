# RAFA | SPORT — Catálogo Web Editorial

Catálogo web tipo revista interactiva para **RAFA | SPORT** (*"Calidad y precio"*), construido con **Astro**, **Tailwind CSS**, **Swiper.js** y **Sanity CMS**, optimizado para despliegue a **$0 de infraestructura en Vercel**.

---

## 1. Vista previa inmediata (con datos de prueba)

El proyecto arranca funcionando al instante usando las 6 prendas deportivas de ejemplo en `src/data/mockPrendas.js` (sin necesidad de configurar Sanity todavía):

```bash
cd rafa-sport
npm install
npm run dev
```

Abre `http://localhost:4321` en tu navegador. Puedes:
- Deslizar las páginas tipo revista (en móvil muestra `1.15` tarjetas, en tablet `2`, en escritorio `3`).
- Filtrar por categoría (*Todos, Camisetas, Shorts, Conjuntos, Accesorios*) sin recargar la página.
- Probar tanto el botón **"Pedir por WhatsApp"** (prendas en stock) como **"Consultar reposición"** + etiqueta **"Agotado"** (`Short Deportivo Flex Lima`).
- Probar el botón **"Compartir catálogo"** del footer (Web Share API en móvil, copiar enlace en escritorio).

### Reemplazar el logotipo oficial
Solo sobrescribe el archivo `public/logo.png` con el logotipo oficial en blanco y negro de **RAFA | SPORT** (el sitio ya está preparado para mostrarlo con contraste limpio en la barra superior, la portada negra y el pie de página).

---

## 2. Estructura del proyecto

```text
rafa-sport/
├── public/
│   ├── logo.png                   # Logotipo oficial de RAFA | SPORT (reemplazable)
│   ├── favicon.svg                # Favicon de marca
│   └── images/mock/               # Fotos 3:4 de ejemplo para vista previa local
├── schemaTypes/
│   ├── index.js                   # Registro de esquemas de Sanity
│   └── prenda.js                  # Modelo de datos de cada prenda
├── src/
│   ├── config/brand.js            # Identidad, WhatsApp, dirección, horario y categorías
│   ├── data/mockPrendas.js        # 6 prendas deportivas simuladas
│   ├── lib/
│   │   ├── sanity.js              # Conexión Sanity + GROQ + recorte inteligente + fallback a mocks
│   │   └── whatsapp.js            # Generador de enlaces codificados a wa.me/584245563770
│   ├── styles/global.css          # Tailwind CSS v4 + paleta editorial + ajustes Swiper
│   ├── layouts/Layout.astro       # Layout base SEO y OpenGraph
│   ├── components/
│   │   ├── Navbar.astro           # Barra superior minimalista y filtros rápidos
│   │   ├── HeroCover.astro        # Portada editorial compacta en negro carbón (#111111)
│   │   ├── PrendaCard.astro       # Página/tarjeta de revista (foto 3:4, precio, desc, WhatsApp)
│   │   ├── CatalogMagazine.astro  # Visor Swiper.js con contador 1/N y barra de progreso
│   │   └── Footer.astro           # Dirección en Barquisimeto, horario, WhatsApp y Web Share API
│   └── pages/index.astro          # Página principal estática de solo lectura
├── astro.config.mjs               # Astro + Tailwind + integración @sanity/astro automática
├── sanity.config.js               # Configuración de Sanity Studio para el dueño
├── sanity.cli.js                  # CLI de Sanity para desplegar el panel
├── vercel.json                    # Configuración de despliegue $0 en Vercel
└── .env.example                   # Plantilla de variables de entorno
```

---

## 3. Conectar Sanity CMS (Plan Gratuito $0)

1. Crea un proyecto gratuito en [sanity.io/manage](https://www.sanity.io/manage) (dataset `production`).
2. Copia el **Project ID** y crea tu archivo `.env` a partir de `.env.example`:
   ```env
   PUBLIC_SANITY_PROJECT_ID=tu_project_id
   PUBLIC_SANITY_DATASET=production
   PUBLIC_SANITY_API_VERSION=2025-01-01
   ```
3. Instala el CLI de Sanity Studio e inicia sesión para desplegar el panel editable desde el que Rafa administrará el catálogo desde su teléfono (por ejemplo `https://rafa-sport.sanity.studio`):
   ```bash
   npm install -D sanity react react-dom styled-components
   npx sanity login
   npx sanity deploy
   ```
4. **Control de Acceso Único (Sin registro público):**
   - El catálogo web no tiene formularios de login ni registro.
   - En [sanity.io/manage](https://www.sanity.io/manage) → **Members** → **Invite member**, invita únicamente el correo del dueño de la tienda con el rol **Editor** (puede crear, editar, ocultar o eliminar prendas, sin tocar configuración ni facturación).

---

## 4. Despliegue en Vercel ($0) + Rebuild automático con Webhook

1. Sube la carpeta `rafa-sport` a GitHub e impórtala en [vercel.com](https://vercel.com) (Framework: **Astro**).
2. En **Project Settings → Environment Variables**, añade:
   - `PUBLIC_SANITY_PROJECT_ID`
   - `PUBLIC_SANITY_DATASET` (`production`)
3. En **Project Settings → Git → Deploy Hooks**, crea un hook llamado `Sanity Catalog Update` para la rama `main` y copia la URL generada.
4. En **Sanity Manage → API → Webhooks → Create webhook**:
   - **URL:** pega la URL del Deploy Hook de Vercel.
   - **Dataset:** `production`.
   - **Trigger on:** `Create`, `Update`, `Delete`.
   - **Filter:** `_type == "prenda"`.
   - **HTTP method:** `POST`.

A partir de ese momento, cada vez que Rafa suba una foto nueva o marque una prenda como **Agotada** desde su teléfono, Vercel reconstruirá y publicará el catálogo actualizado automáticamente en ~30 segundos.

