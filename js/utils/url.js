/**
 * Utilidades de URL seguras para un sitio estático multipágina.
 */

/**
 * Lee un parámetro de la query string.
 * @param {string} name
 * @param {string|null} fallback
 * @returns {string|null}
 */
export function getParam(name, fallback = null) {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get(name) ?? fallback;
  } catch {
    return fallback;
  }
}


/**
 * Construye una URL relativa con query string.
 * @param {string} path
 * @param {Record<string, string|number|boolean|null|undefined>} params
 * @returns {string}
 */
export function buildUrl(path, params = {}) {
  const search = new URLSearchParams();

  Object.entries(params).forEach(([key, value]) => {
    if (value !== null && value !== undefined && value !== "") {
      search.set(key, String(value));
    }
  });

  const query = search.toString();
  return query ? `${path}?${query}` : path;
}

/**
 * Devuelve la ruta absoluta de un enlace sin lanzar errores.
 * @param {string} url
 * @returns {string}
 */
export function absoluteUrl(url) {
  try {
    return new URL(url, window.location.href).href;
  } catch {
    return url;
  }
}

/**
 * Dominio de un enlace.
 * @param {string} url
 * @returns {string}
 */
export function getLinkDomain(url) {
  try {
    return new URL(url, window.location.href).hostname;
  } catch {
    return "";
  }
}

/**
 * Determina si un enlace apunta a otro dominio http(s).
 * @param {string} url
 * @returns {boolean}
 */
export function isExternalUrl(url) {
  try {
    const parsed = new URL(url, window.location.href);
    return /^https?:$/.test(parsed.protocol) && parsed.host !== window.location.host;
  } catch {
    return false;
  }
}

/**
 * Indica si el enlace es un protocolo especial que no debe tratarse como salida.
 * @param {string} url
 * @returns {boolean}
 */
export function isSpecialProtocol(url) {
  return /^(mailto:|tel:|sms:|javascript:|#)/i.test(url);
}


/**
 * Añade o actualiza parámetros en la URL actual sin recargar.
 * @param {Record<string, string|null>} params
 */
export function replaceQuery(params) {
  try {
    const url = new URL(window.location.href);

    Object.entries(params).forEach(([key, value]) => {
      if (value === null || value === "") {
        url.searchParams.delete(key);
      } else {
        url.searchParams.set(key, value);
      }
    });

    window.history.replaceState({}, "", url);
  } catch {
    // Si falla, la página sigue funcionando sin sincronizar la URL.
  }
}
