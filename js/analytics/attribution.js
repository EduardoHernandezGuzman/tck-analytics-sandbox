/**
 * Captura y persistencia de atribución (UTMs y click IDs).
 * Se guarda la primera atribución de la sesión en sessionStorage.
 */
import { STORAGE_KEYS } from "../config/site.config.js";
import { getSession, setSession } from "../services/storage.js";

const ATTRIBUTION_PARAMS = Object.freeze([
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "gbraid",
  "wbraid",
]);

/**
 * @returns {Record<string, string>}
 */
function readParamsFromUrl() {
  const empty = Object.fromEntries(ATTRIBUTION_PARAMS.map((key) => [key, ""]));

  try {
    const params = new URLSearchParams(window.location.search);
    ATTRIBUTION_PARAMS.forEach((key) => {
      empty[key] = (params.get(key) || "").trim();
    });
  } catch {
    // Sin query string legible: se devuelven valores vacíos.
  }

  return empty;
}

/**
 * @returns {Record<string, string>|null}
 */
function readStoredAttribution() {
  const stored = getSession(STORAGE_KEYS.attribution, null);
  if (!stored || typeof stored !== "object" || !stored.captured_at) return null;
  return stored;
}

/**
 * Captura la atribución si aún no existe en la sesión.
 * @returns {Record<string, string>}
 */
export function captureAttribution() {
  const stored = readStoredAttribution();
  if (stored) return stored;

  const params = readParamsFromUrl();

  const attribution = {
    ...params,
    landing_page: `${window.location.pathname}${window.location.search}`,
    referrer: document.referrer || "direct",
    captured_at: new Date().toISOString(),
  };

  setSession(STORAGE_KEYS.attribution, attribution);
  return attribution;
}

/**
 * Devuelve la atribución de la sesión, capturándola si hace falta.
 * @returns {Record<string, string>}
 */
function getAttribution() {
  return readStoredAttribution() || captureAttribution();
}

/**
 * Atribución lista para adjuntar a eventos de conversión.
 * @returns {Record<string, string>}
 */
export function getAttributionForPush() {
  return { ...getAttribution() };
}

/**
 * Rellena inputs ocultos de un formulario con la atribución capturada.
 * @param {HTMLFormElement} form
 */
export function fillAttributionFields(form) {
  const attribution = getAttribution();

  form.querySelectorAll("[data-attribution-field]").forEach((input) => {
    const field = input.dataset.attributionField;
    if (field && field in attribution) {
      input.value = attribution[field];
    }
  });

  ATTRIBUTION_PARAMS.forEach((key) => {
    const input = form.elements.namedItem(key);
    if (input instanceof HTMLInputElement && !input.value) {
      input.value = attribution[key] || "";
    }
  });
}
