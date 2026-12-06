import { createClient } from '@sanity/client';
import imageUrlBuilder from '@sanity/image-url';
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
 * las prendas recién publicadas sin retrasos de caché del CDN.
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
  categoria,
  imagen,
  "disponible": coalesce(disponible, true),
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

/**
 * Consulta las prendas públicas desde Sanity CMS ordenadas por `orden asc, _createdAt desc`.
 * Optimiza las imágenes con `@sanity/image-url` y genera `ogImageUrl` en JPG para miniaturas de WhatsApp.
 * Si `PUBLIC_SANITY_PROJECT_ID` aún no está configurado, retorna los datos locales de prueba.
 */
export async function getPrendas() {
  if (!sanityClient) {
    return sortPrendas(mockPrendas).map((item) => ({
      ...item,
      ogImageUrl: item.imagenUrl,
    }));
  }

  try {
    const docs = await sanityClient.fetch(PRENDAS_QUERY);

    if (!Array.isArray(docs)) {
      return sortPrendas(mockPrendas).map((item) => ({
        ...item,
        ogImageUrl: item.imagenUrl,
      }));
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

      return {
        _id: item._id,
        nombre: item.nombre,
        precio: item.precio,
        descripcion: item.descripcion || '',
        categoria: item.categoria || 'Camisetas',
        imagenUrl,
        ogImageUrl,
        disponible: item.disponible !== false,
        orden: item.orden ?? null,
      };
    });
  } catch (error) {
    console.warn(
      '[RAFA | SPORT] Error consultando Sanity CMS; usando datos locales de respaldo:',
      error instanceof Error ? error.message : error
    );
    return sortPrendas(mockPrendas).map((item) => ({
      ...item,
      ogImageUrl: item.imagenUrl,
    }));
  }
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
