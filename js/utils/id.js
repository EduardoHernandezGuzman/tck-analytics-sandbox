/**
 * Generación de identificadores únicos para eventos y conversiones.
 * Usa Web Crypto cuando está disponible y cae a Math.random si no.
 */

function randomHex(bytes) {
  const buffer = new Uint8Array(bytes);

  try {
    if (globalThis.crypto?.getRandomValues) {
      globalThis.crypto.getRandomValues(buffer);
    } else {
      for (let i = 0; i < buffer.length; i += 1) {
        buffer[i] = Math.floor(Math.random() * 256);
      }
    }
  } catch {
    for (let i = 0; i < buffer.length; i += 1) {
      buffer[i] = Math.floor(Math.random() * 256);
    }
  }

  return Array.from(buffer, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Devuelve un UUID v4.
 * @returns {string}
 */
export function uuid() {
  try {
    if (globalThis.crypto?.randomUUID) {
      return globalThis.crypto.randomUUID();
    }
  } catch {
    // Se usa el fallback manual.
  }

  const hex = randomHex(16).split("");
  hex[12] = "4";
  hex[16] = ((parseInt(hex[16], 16) & 0x3) | 0x8).toString(16);

  return [
    hex.slice(0, 8).join(""),
    hex.slice(8, 12).join(""),
    hex.slice(12, 16).join(""),
    hex.slice(16, 20).join(""),
    hex.slice(20, 32).join(""),
  ].join("-");
}

/**
 * Devuelve un identificador legible con prefijo y fecha.
 * @param {string} prefix
 * @returns {string}
 */
export function businessId(prefix) {
  const now = new Date();
  const date = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, "0"),
    String(now.getDate()).padStart(2, "0"),
  ].join("");

  return `${prefix}-${date}-${randomHex(3).toUpperCase()}`;
}

