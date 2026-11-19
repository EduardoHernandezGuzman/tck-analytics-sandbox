/**
 * Sesión de usuario simulada.
 * Solo se guarda un identificador interno, nombre, email y teléfono.
 * Nunca se almacena la contraseña.
 */
import { STORAGE_KEYS } from "../config/site.config.js";
import { getLocal, removeLocal, setLocal } from "./storage.js";
import { businessId } from "../utils/id.js";

/**
 * @typedef {{
 *   id: string,
 *   firstName: string,
 *   lastName: string,
 *   email: string,
 *   phone: string,
 *   createdAt: string
 * }} User
 */

/**
 * @returns {User|null}
 */
export function getCurrentUser() {
  const user = getLocal(STORAGE_KEYS.user, null);
  if (!user || typeof user !== "object" || !user.id) return null;

  return {
    id: String(user.id),
    firstName: String(user.firstName || ""),
    lastName: String(user.lastName || ""),
    email: String(user.email || ""),
    phone: String(user.phone || ""),
    createdAt: String(user.createdAt || ""),
  };
}


/**
 * @param {User} user
 */
function persistUser(user) {
  setLocal(STORAGE_KEYS.user, user);
  document.dispatchEvent(
    new CustomEvent("tck:auth-change", {
      detail: { user, loggedIn: true },
    }),
  );
}

/**
 * Crea una sesión de usuario simulada.
 * @param {{ firstName: string, lastName: string, email: string, phone?: string }} data
 * @returns {User}
 */
export function createUser({ firstName, lastName, email, phone = "" }) {
  const user = {
    id: businessId("TCK-U"),
    firstName: String(firstName || "").trim(),
    lastName: String(lastName || "").trim(),
    email: String(email || "").trim().toLowerCase(),
    phone: String(phone || "").trim(),
    createdAt: new Date().toISOString(),
  };

  persistUser(user);
  return user;
}

/**
 * Login simulado: si existe una sesión con el mismo email, la reutiliza;
 * si no, crea una sesión nueva a partir del email.
 * @param {string} email
 * @returns {User}
 */
export function loginWithEmail(email) {
  const normalized = String(email || "").trim().toLowerCase();
  const current = getCurrentUser();

  if (current && current.email === normalized) {
    persistUser(current);
    return current;
  }

  const localPart = normalized.split("@")[0] || "alumno";
  const firstName = localPart
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

  const user = {
    id: businessId("TCK-U"),
    firstName: firstName || "Alumno",
    lastName: "",
    email: normalized,
    phone: "",
    createdAt: new Date().toISOString(),
  };

  persistUser(user);
  return user;
}

export function logout() {
  removeLocal(STORAGE_KEYS.user);
  document.dispatchEvent(
    new CustomEvent("tck:auth-change", {
      detail: { user: null, loggedIn: false },
    }),
  );
}
