/**
 * Formateo de importes, fechas y textos.
 */
import { SITE } from "../config/site.config.js";

/**
 * Redondea un importe a dos decimales.
 * @param {number} value
 * @returns {number}
 */
export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

/**
 * Formatea un importe monetario.
 * @param {number} value
 * @param {{ currency?: string, locale?: string, decimals?: number }} [options]
 * @returns {string}
 */
export function formatCurrency(value, options = {}) {
  const { currency = SITE.currency, locale = SITE.locale, decimals = 0 } = options;

  try {
    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(Number(value) || 0);
  } catch {
    return `${Number(value).toFixed(decimals)} ${currency}`;
  }
}

/**
 * Formatea un número.
 * @param {number} value
 * @param {{ locale?: string, maximumFractionDigits?: number }} [options]
 * @returns {string}
 */
export function formatNumber(value, options = {}) {
  const { locale = SITE.locale, maximumFractionDigits = 0 } = options;

  try {
    return new Intl.NumberFormat(locale, { maximumFractionDigits }).format(
      Number(value) || 0,
    );
  } catch {
    return String(value);
  }
}

/**
 * Formatea una fecha ISO.
 * @param {string|Date} value
 * @param {{ locale?: string, options?: Intl.DateTimeFormatOptions }} [config]
 * @returns {string}
 */
export function formatDate(value, config = {}) {
  const { locale = SITE.locale, options = { day: "2-digit", month: "long", year: "numeric" } } =
    config;

  try {
    let date;

    if (value instanceof Date) {
      date = value;
    } else if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) {
      const [year, month, day] = String(value).split("-").map(Number);
      date = new Date(year, month - 1, day);
    } else {
      date = new Date(value);
    }

    if (Number.isNaN(date.getTime())) return String(value);
    return new Intl.DateTimeFormat(locale, options).format(date);
  } catch {
    return String(value);
  }
}


/**
 * Iniciales de un nombre.
 * @param {string} firstName
 * @param {string} lastName
 * @returns {string}
 */
export function initials(firstName = "", lastName = "") {
  const first = String(firstName).trim().charAt(0);
  const last = String(lastName).trim().charAt(0);
  return `${first}${last}`.toUpperCase() || "TCK";
}

