/**
 * Wrapper seguro de localStorage y sessionStorage.
 * Nunca lanza excepciones hacia la aplicación.
 */
import { SITE } from "../config/site.config.js";

/**
 * @param {"local"|"session"} type
 * @returns {Storage|null}
 */
function getStore(type) {
  try {
    const store = type === "session" ? window.sessionStorage : window.localStorage;
    const probe = "__tck_probe__";
    store.setItem(probe, "1");
    store.removeItem(probe);
    return store;
  } catch {
    return null;
  }
}

/**
 * @param {"local"|"session"} type
 * @param {string} key
 * @param {unknown} fallback
 * @returns {unknown}
 */
function read(type, key, fallback) {
  const store = getStore(type);
  if (!store) return fallback;

  try {
    const raw = store.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

/**
 * @param {"local"|"session"} type
 * @param {string} key
 * @param {unknown} value
 * @returns {boolean}
 */
function write(type, key, value) {
  const store = getStore(type);
  if (!store) return false;

  try {
    store.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

/**
 * @param {"local"|"session"} type
 * @param {string} key
 * @returns {boolean}
 */
function remove(type, key) {
  const store = getStore(type);
  if (!store) return false;

  try {
    store.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

/**
 * @param {string} key
 * @param {unknown} fallback
 * @returns {unknown}
 */
export function getLocal(key, fallback = null) {
  return read("local", key, fallback);
}

/**
 * @param {string} key
 * @param {unknown} value
 * @returns {boolean}
 */
export function setLocal(key, value) {
  return write("local", key, value);
}

/**
 * @param {string} key
 * @returns {boolean}
 */
export function removeLocal(key) {
  return remove("local", key);
}

/**
 * @param {string} key
 * @param {unknown} fallback
 * @returns {unknown}
 */
export function getSession(key, fallback = null) {
  return read("session", key, fallback);
}

/**
 * @param {string} key
 * @param {unknown} value
 * @returns {boolean}
 */
export function setSession(key, value) {
  return write("session", key, value);
}


/**
 * Borra exclusivamente el estado de la demo (prefijo tck:).
 * @returns {number} número de claves eliminadas
 */
export function clearDemoStorage() {
  let removed = 0;
  const prefix = SITE.demoStoragePrefix;
  const preserved = new Set([SITE.themeStorageKey, SITE.debugStorageKey]);

  ["local", "session"].forEach((type) => {
    const store = getStore(type);
    if (!store) return;

    try {
      const keys = [];

      for (let index = 0; index < store.length; index += 1) {
        const key = store.key(index);
        if (key && key.startsWith(prefix) && !preserved.has(key)) {
          keys.push(key);
        }
      }

      keys.forEach((key) => {
        store.removeItem(key);
        removed += 1;
      });
    } catch {
      // Sin acceso al storage: no hay nada que borrar.
    }
  });

  return removed;
}

