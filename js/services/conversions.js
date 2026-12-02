/**
 * Persistencia temporal de conversiones y protección contra duplicados.
 * Los datos viven en sessionStorage: una recarga no duplica; cerrar la
 * pestaña inicia una sesión limpia.
 */
import { STORAGE_KEYS } from "../config/site.config.js";
import { getSession, setSession } from "./storage.js";

/**
 * @param {"lead"|"signup"|"order"} type
 * @param {string} id
 * @returns {string}
 */
function keyFor(type, id) {
  const prefix =
    type === "lead"
      ? STORAGE_KEYS.leadPrefix
      : type === "signup"
        ? STORAGE_KEYS.signupPrefix
        : STORAGE_KEYS.orderPrefix;

  return `${prefix}${id}`;
}

/**
 * @param {Record<string, unknown>} lead
 * @returns {Record<string, unknown>}
 */
export function saveLead(lead) {
  const id = String(lead.lead_id);
  setSession(keyFor("lead", id), lead);
  setSession("tck:last-lead", id);
  return lead;
}

/**
 * @param {string|null} id
 * @returns {Record<string, unknown>|null}
 */
export function getLead(id = null) {
  const leadId = id || getSession("tck:last-lead", null);
  if (!leadId) return null;
  return getSession(keyFor("lead", leadId), null);
}

/**
 * @param {Record<string, unknown>} signup
 * @returns {Record<string, unknown>}
 */
export function saveSignup(signup) {
  const id = String(signup.signup_id);
  setSession(keyFor("signup", id), signup);
  setSession("tck:last-signup", id);
  return signup;
}

/**
 * @param {string|null} id
 * @returns {Record<string, unknown>|null}
 */
export function getSignup(id = null) {
  const signupId = id || getSession("tck:last-signup", null);
  if (!signupId) return null;
  return getSession(keyFor("signup", signupId), null);
}

/**
 * @param {Record<string, unknown>} order
 * @returns {Record<string, unknown>}
 */
export function saveOrder(order) {
  const id = String(order.transaction_id);
  setSession(keyFor("order", id), order);
  setSession("tck:last-order", id);
  return order;
}

/**
 * @param {string|null} id
 * @returns {Record<string, unknown>|null}
 */
export function getOrder(id = null) {
  const transactionId = id || getSession("tck:last-order", null);
  if (!transactionId) return null;
  return getSession(keyFor("order", transactionId), null);
}

/**
 * @param {"lead"|"signup"|"purchase"} type
 * @param {string} id
 * @returns {boolean}
 */
export function hasConversionFired(type, id) {
  return getSession(`${STORAGE_KEYS.conversionPrefix}${type}:${id}`, false) === true;
}

/**
 * @param {"lead"|"signup"|"purchase"} type
 * @param {string} id
 */
export function markConversionFired(type, id) {
  setSession(`${STORAGE_KEYS.conversionPrefix}${type}:${id}`, true);
}
