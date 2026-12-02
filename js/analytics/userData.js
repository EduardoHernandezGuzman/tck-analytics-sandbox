/**
 * Normalización y hash SHA-256 de datos de usuario para Enhanced Conversions.
 * Si Web Crypto no está disponible, se omite el hash sin bloquear el flujo.
 */

/**
 * @param {string} value
 * @returns {string}
 */
export function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

/**
 * Devuelve un teléfono en formato E.164 aproximado.
 * @param {string} value
 * @returns {string}
 */
export function normalizePhone(value) {
  const raw = String(value || "").trim();
  if (!raw) return "";

  let digits = raw.replace(/\D/g, "");

  if (raw.startsWith("00")) {
    digits = digits.replace(/^00/, "");
    return digits ? `+${digits}` : "";
  }

  if (raw.startsWith("+")) {
    return digits ? `+${digits}` : "";
  }

  if (digits.length === 9 && /^[679]/.test(digits)) {
    return `+34${digits}`;
  }

  return digits ? `+${digits}` : "";
}

/**
 * @param {string} value
 * @returns {string}
 */
export function normalizeName(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/[^\p{L}\s]/gu, "")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * @param {string} value
 * @returns {Promise<string|null>}
 */
export async function sha256Hex(value) {
  if (!value) return null;

  try {
    if (!globalThis.crypto?.subtle) return null;

    const data = new TextEncoder().encode(value);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", data);

    return Array.from(new Uint8Array(digest))
      .map((byte) => byte.toString(16).padStart(2, "0"))
      .join("");
  } catch {
    return null;
  }
}

/**
 * Construye el objeto user_data hasheado para generate_lead, sign_up y purchase.
 * @param {{ email?: string, phone?: string, firstName?: string, lastName?: string }} user
 * @returns {Promise<Record<string, string>>}
 */
export async function buildUserData(user = {}) {
  const output = {};

  try {
    const [emailHash, phoneHash, firstNameHash, lastNameHash] = await Promise.all([
      sha256Hex(normalizeEmail(user.email)),
      sha256Hex(normalizePhone(user.phone)),
      sha256Hex(normalizeName(user.firstName)),
      sha256Hex(normalizeName(user.lastName)),
    ]);

    if (emailHash) output.sha256_email_address = emailHash;
    if (phoneHash) output.sha256_phone_number = phoneHash;
    if (firstNameHash) output.sha256_first_name = firstNameHash;
    if (lastNameHash) output.sha256_last_name = lastNameHash;
  } catch {
    return {};
  }

  return output;
}

