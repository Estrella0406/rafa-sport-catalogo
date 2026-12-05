import { BRAND } from '../config/brand.js';

/**
 * Formatea el precio en USD sin decimales innecesarios ($18 o $18.50).
 * @param {number} precio
 * @returns {string}
 */
export function formatPrecio(precio) {
  const num = Number(precio);
  if (!Number.isFinite(num)) return '0';
  return Number.isInteger(num) ? String(num) : num.toFixed(2);
}

/**
 * Genera el enlace oficial de WhatsApp para pedir una prenda específica del catálogo.
 * Si existe `siteUrl` (en producción/Vercel), añade el enlace de la ficha `/prenda/[id]`
 * para que WhatsApp muestre automáticamente la miniatura de la foto + título + precio.
 *
 * @param {{ _id?: string, nombre: string, precio: number }} prenda
 * @param {string} [siteUrl]
 * @returns {string}
 */
export function buildPrendaWhatsAppUrl({ _id, nombre, precio }, siteUrl = '') {
  const precioFmt = formatPrecio(precio);
  const baseMessage = `Hola ${BRAND.name}, me interesa la prenda: ${nombre} ($${precioFmt}). ¿Tienen disponibilidad?`;

  const cleanSite = (siteUrl || '').trim().replace(/\/+$/, '');
  const fullMessage =
    cleanSite && _id
      ? `${baseMessage}\n${cleanSite}/prenda/${encodeURIComponent(_id)}`
      : baseMessage;

  return `${BRAND.whatsappBaseUrl}?text=${encodeURIComponent(fullMessage)}`;
}

/**
 * Genera un enlace directo general al WhatsApp de la tienda con mensaje predeterminado.
 * @param {string} [mensaje]
 * @returns {string}
 */
export function buildGeneralWhatsAppUrl(mensaje = BRAND.whatsappDefaultMessage) {
  return `${BRAND.whatsappBaseUrl}?text=${encodeURIComponent(mensaje)}`;
}
