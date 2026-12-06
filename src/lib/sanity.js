import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
import { BRAND } from '../config/brand.js';
import { mockPrendas } from '../data/mockPrendas.js';

const projectId = (import.meta.env.PUBLIC_SANITY_PROJECT_ID || '').trim();
const dataset = (import.meta.env.PUBLIC_SANITY_DATASET || 'production').trim();
const apiVersion = (import.meta.env.PUBLIC_SANITY_API_VERSION || '2025-01-01').trim();

/**
 * Verifica si las variables de entorno de Sanity ya están configuradas.
 */
export function isSanityConfigured() {
  return Boolean(
    projectId &&
      projectId !== 'tu_project_id_aqui' &&
      /^[a-z0-9-]+$/.test(projectId)
  );
}

/**
 * Devuelve la URL pública base del sitio (detecta Vercel automáticamente).
 * Se usa para construir enlaces absolutos de Open Graph y miniaturas en WhatsApp.
 */
export function getSiteUrl() {
  const custom = (import.meta.env.PUBLIC_SITE_URL || '').trim();
  if (custom) return custom.replace(/\/+$/, '');

  const vercelProd =
    typeof process !== 'undefined'
      ? (process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '').trim()
      : '';

  if (vercelProd) {
    return vercelProd.startsWith('http')
      ? vercelProd.replace(/\/+$/, '')
      : `https://${vercelProd.replace(/\/+$/, '')}`;
  }

  return '';
}

/**
 * Cliente público de solo lectura (sin tokens secretos expuestos).
 * `useCdn: false` garantiza que cada build estático en Vercel lea siempre
 * las prendas y categorías recién publicadas sin retrasos de caché del CDN.
 */
export const sanityClient = isSanityConfigured()
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: false,
    })
  : null;

const builder = sanityClient ? imageUrlBuilder(sanityClient) : null;

/**
 * Construye URLs optimizadas de Sanity respetando el hotspot (recorte inteligente).
 * @param {any} source
 */
export function urlFor(source) {
  if (!builder || !source) return null;
  return builder.image(source);
}

const PRENDAS_QUERY = `*[_type == "prenda" && defined(nombre) && defined(precio) && defined(imagen)] | order(coalesce(orden, 9999) asc, _createdAt desc) {
  _id,
  nombre,
  precio,
  descripcion,
  "categoria": coalesce(categoria->nombre, select(defined(categoria) && !defined(categoria._ref) => categoria), "Sin categoría"),
  imagen,
  galeria[]{
    asset,
    hotspot,
    crop,
    etiqueta
  },
  "disponible": coalesce(disponible, true),
  orden
}`;

const CATEGORIAS_QUERY = `*[_type == "categoria" && defined(nombre)] | order(coalesce(orden, 9999) asc, nombre asc) {
  _id,
  nombre,
  orden
}`;

/**
 * Ordena localmente por `orden` ascendente.
 * @param {Array<any>} items
 */
function sortPrendas(items) {
  return [...items].sort((a, b) => {
    const ordenA = typeof a.orden === 'number' ? a.orden : 9999;
    const ordenB = typeof b.orden === 'number' ? b.orden : 9999;
    return ordenA - ordenB;
  });
}

function normalizeMocks() {
  return sortPrendas(mockPrendas).map((item) => ({
    ...item,
    ogImageUrl: item.imagenUrl,
    imagenes: [{ url: item.imagenUrl, etiqueta: '' }],
  }));
}

/**
 * Consulta las prendas públicas desde Sanity CMS ordenadas por `orden asc, _createdAt desc`.
 * Optimiza las imágenes con `@sanity/image-url` e incluye todas las fotos de `galeria`.
 * Si `PUBLIC_SANITY_PROJECT_ID` aún no está configurado, retorna los datos locales de prueba.
 */
export async function getPrendas() {
  if (!sanityClient) {
    return normalizeMocks();
  }

  try {
    const docs = await sanityClient.fetch(PRENDAS_QUERY);

    if (!Array.isArray(docs)) {
      return normalizeMocks();
    }

    return docs.map((item) => {
      const imagenUrl =
        urlFor(item.imagen)?.auto('format').width(800).url() || '';
      const ogImageUrl =
        urlFor(item.imagen)
          ?.width(800)
          .height(800)
          .fit('crop')
          .format('jpg')
          .quality(80)
          .url() || imagenUrl;

      const extraPhotos = Array.isArray(item.galeria)
        ? item.galeria
            .filter((img) => img && img.asset)
            .map((img) => ({
              url: urlFor(img)?.auto('format').width(900).url() || '',
              etiqueta: typeof img.etiqueta === 'string' ? img.etiqueta.trim() : '',
            }))
            .filter((img) => Boolean(img.url))
        : [];

      const imagenes = [
        ...(imagenUrl ? [{ url: imagenUrl, etiqueta: 'Principal' }] : []),
        ...extraPhotos,
      ];

      return {
        _id: item._id,
        nombre: item.nombre,
        precio: item.precio,
        descripcion: item.descripcion || '',
        categoria:
          typeof item.categoria === 'string' && item.categoria.trim()
            ? item.categoria.trim()
            : 'Sin categoría',
        imagenUrl,
        ogImageUrl,
        imagenes,
        disponible: item.disponible !== false,
        orden: item.orden ?? null,
      };
    });
  } catch (error) {
    console.warn(
      '[RAFA | SPORT] Error consultando Sanity CMS; usando datos locales de respaldo:',
      error instanceof Error ? error.message : error
    );
    return normalizeMocks();
  }
}

/**
 * Obtiene la lista dinámica de categorías desde Sanity CMS + las usadas por prendas existentes,
 * siempre encabezada por "Todos" y sin duplicados.
 *
 * @param {Array<{ categoria?: string }>} [prendas]
 * @returns {Promise<string[]>}
 */
export async function getCategorias(prendas = []) {
  if (!sanityClient) {
    return [...BRAND.categories];
  }

  const ordered = ['Todos'];
  const seen = new Set(['todos']);

  const addUnique = (name) => {
    if (typeof name !== 'string') return;
    const clean = name.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    ordered.push(clean);
  };

  try {
    const docs = await sanityClient.fetch(CATEGORIAS_QUERY);
    if (Array.isArray(docs)) {
      docs.forEach((doc) => addUnique(doc.nombre));
    }
  } catch (error) {
    console.warn(
      '[RAFA | SPORT] No se pudieron cargar las categorías desde Sanity:',
      error instanceof Error ? error.message : error
    );
  }

  // Asegura que categorías de prendas anteriores (o sin documento categoría) sigan visibles en el filtro
  prendas.forEach((p) => {
    if (p.categoria && p.categoria !== 'Sin categoría') {
      addUnique(p.categoria);
    }
  });

  // Si todavía no se ha creado ninguna categoría en Sanity ni en prendas, usa las base de BRAND
  if (ordered.length === 1) {
    BRAND.categories.forEach((c) => addUnique(c));
  }

  return ordered;
}

/**
 * Alias de compatibilidad que también expone el origen activo (`sanity` | `mock`).
 */
export async function getCatalogoPrendas() {
  const prendas = await getPrendas();
  return {
    prendas,
    source: isSanityConfigured() ? 'sanity' : 'mock',
  };
}
