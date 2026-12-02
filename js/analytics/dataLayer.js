/**
 * Acceso seguro a window.dataLayer.
 * No configura GTM: solo publica objetos y valida en modo debug.
 */
import { validatePayload } from "../config/events.schema.js";

let debugEnabled = false;

/**
 * Activa o desactiva la validación y los avisos.
 * @param {boolean} enabled
 */
export function setDebugEnabled(enabled) {
  debugEnabled = Boolean(enabled);
}


/**
 * Devuelve el array dataLayer, creándolo si no existe.
 * @returns {unknown[]}
 */
export function getDataLayer() {
  if (!Array.isArray(window.dataLayer)) {
    window.dataLayer = [];
  }

  return window.dataLayer;
}

/**
 * Publica un objeto en el dataLayer.
 * En modo debug valida el payload y avisa por consola si falta algo.
 * @param {Record<string, unknown>} payload
 * @returns {{ warnings: string[], length: number }}
 */
export function push(payload) {
  if (!payload || typeof payload !== "object") {
    return { warnings: ["Push ignorado: no es un objeto."], length: 0 };
  }

  const warnings = debugEnabled ? validatePayload(payload) : [];

  if (warnings.length > 0) {
    console.warn(`[dataLayer] Avisos de validación en "${payload.event || "sin evento"}":`, warnings);
  }

  try {
    const dataLayer = getDataLayer();
    dataLayer.push(payload);
    return { warnings, length: dataLayer.length };
  } catch (error) {
    console.error("[dataLayer] No se pudo publicar el evento:", error);
    return { warnings, length: 0 };
  }
}

/**
 * Limpia el ecommerce antes de un nuevo push ecommerce.
 * Se publica un push independiente para que GA4 no mezcle objetos.
 */
export function clearEcommerce() {
  try {
    getDataLayer().push({ ecommerce: null });
  } catch (error) {
    console.error("[dataLayer] No se pudo limpiar ecommerce:", error);
  }
}

/**
 * Vacía el array dataLayer (botón del panel de debug).
 */
export function clearDataLayer() {
  const dataLayer = getDataLayer();
  dataLayer.length = 0;
}

/**
 * Copia del contenido actual del dataLayer.
 * @returns {unknown[]}
 */
export function getDataLayerSnapshot() {
  return getDataLayer().slice();
}
