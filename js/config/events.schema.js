/**
 * Catálogo de eventos del dataLayer y parámetros esperados.
 * La validación se ejecuta únicamente cuando el modo debug está activo.
 */

/**
 * Nombres canónicos de eventos. Evita strings mágicos repartidos por el código.
 */
export const EVENTS = Object.freeze({
  PAGE_DATA: "page_data",
  MENU_CLICK: "menu_click",
  CTA_CLICK: "cta_click",
  VIEW_PROMOTION: "view_promotion",
  SELECT_PROMOTION: "select_promotion",
  SEARCH: "search",
  FILTER_APPLY: "filter_apply",
  FILE_DOWNLOAD: "file_download",
  CONTACT_CLICK: "contact_click",
  SCROLL_DEPTH: "scroll_depth",
  OUTBOUND_CLICK: "outbound_click",
  VIEW_ITEM_LIST: "view_item_list",
  SELECT_ITEM: "select_item",
  VIEW_ITEM: "view_item",
  ADD_TO_CART: "add_to_cart",
  REMOVE_FROM_CART: "remove_from_cart",
  VIEW_CART: "view_cart",
  BEGIN_CHECKOUT: "begin_checkout",
  ADD_PAYMENT_INFO: "add_payment_info",
  PURCHASE: "purchase",
  FORM_START: "form_start",
  FORM_ERROR: "form_error",
  FORM_SUBMIT: "form_submit",
  GENERATE_LEAD: "generate_lead",
  SIGN_UP: "sign_up",
  LOGIN: "login",
  LOGOUT: "logout",
  JS_ERROR: "js_error",
});

/** Campos que tracker.js añade a todos los eventos. */
export const ENVELOPE_FIELDS = Object.freeze([
  "event_id",
  "event_timestamp",
  "page_type",
  "page_name",
  "site_language",
  "site_name",
  "user_logged_in",
]);

/** Campos obligatorios de cada item de ecommerce. */
export const ITEM_REQUIRED_FIELDS = Object.freeze([
  "item_id",
  "item_name",
  "item_category",
  "item_category2",
  "item_category3",
  "item_brand",
  "item_variant",
  "price",
  "quantity",
  "index",
]);

/** Eventos cuyo payload viaja dentro de la clave `ecommerce`. */
export const ECOMMERCE_EVENTS = Object.freeze([
  EVENTS.VIEW_ITEM_LIST,
  EVENTS.SELECT_ITEM,
  EVENTS.VIEW_ITEM,
  EVENTS.ADD_TO_CART,
  EVENTS.REMOVE_FROM_CART,
  EVENTS.VIEW_CART,
  EVENTS.BEGIN_CHECKOUT,
  EVENTS.ADD_PAYMENT_INFO,
  EVENTS.PURCHASE,
]);

/** Eventos de conversión candidatos para Google Ads. */
export const CONVERSION_EVENTS = Object.freeze([
  EVENTS.GENERATE_LEAD,
  EVENTS.SIGN_UP,
  EVENTS.PURCHASE,
]);

/**
 * Esquema por evento.
 * `required` y `optional` se refieren al payload del evento:
 * - Eventos ecommerce: claves dentro de `ecommerce`.
 * - Resto: claves en la raíz del push.
 */
export const EVENT_SCHEMA = Object.freeze({
  [EVENTS.PAGE_DATA]: {
    required: ["page_type", "page_name", "page_category", "page_language", "user_logged_in"],
    optional: ["user_id", "ecomm_prodid", "ecomm_pagetype", "ecomm_totalvalue"],
  },
  [EVENTS.MENU_CLICK]: {
    required: ["link_text", "link_url", "menu_location"],
    optional: [],
  },
  [EVENTS.CTA_CLICK]: {
    required: ["cta_text", "cta_location", "cta_type"],
    optional: ["link_url"],
  },
  [EVENTS.VIEW_PROMOTION]: {
    required: ["promotion_id", "promotion_name", "creative_name", "location_id"],
    optional: ["items"],
  },
  [EVENTS.SELECT_PROMOTION]: {
    required: ["promotion_id", "promotion_name", "creative_name", "location_id"],
    optional: ["items"],
  },
  [EVENTS.SEARCH]: {
    required: ["search_term", "results_count"],
    optional: [],
  },
  [EVENTS.FILTER_APPLY]: {
    required: ["filter_type", "filter_value", "results_count"],
    optional: [],
  },
  [EVENTS.FILE_DOWNLOAD]: {
    required: ["file_name", "file_extension", "link_text"],
    optional: ["course_id"],
  },
  [EVENTS.CONTACT_CLICK]: {
    required: ["contact_method", "link_text"],
    optional: [],
  },
  [EVENTS.SCROLL_DEPTH]: {
    required: ["percent_scrolled"],
    optional: [],
  },
  [EVENTS.OUTBOUND_CLICK]: {
    required: ["link_url", "link_domain"],
    optional: ["link_text"],
  },
  [EVENTS.VIEW_ITEM_LIST]: {
    required: ["item_list_id", "item_list_name", "items"],
    optional: ["currency"],
  },
  [EVENTS.SELECT_ITEM]: {
    required: ["item_list_id", "item_list_name", "items"],
    optional: ["currency"],
  },
  [EVENTS.VIEW_ITEM]: {
    required: ["currency", "value", "items"],
    optional: [],
  },
  [EVENTS.ADD_TO_CART]: {
    required: ["currency", "value", "items"],
    optional: ["coupon"],
  },
  [EVENTS.REMOVE_FROM_CART]: {
    required: ["currency", "value", "items"],
    optional: ["coupon"],
  },
  [EVENTS.VIEW_CART]: {
    required: ["currency", "value", "items"],
    optional: ["coupon"],
  },
  [EVENTS.BEGIN_CHECKOUT]: {
    required: ["currency", "value", "items"],
    optional: ["coupon"],
  },
  [EVENTS.ADD_PAYMENT_INFO]: {
    required: ["currency", "value", "payment_type", "items"],
    optional: ["coupon"],
  },
  [EVENTS.PURCHASE]: {
    required: ["transaction_id", "currency", "value", "tax", "items"],
    optional: ["coupon", "shipping", "user_data", "attribution", "payment_type"],
  },
  [EVENTS.FORM_START]: {
    required: ["form_id", "form_name", "form_type"],
    optional: [],
  },
  [EVENTS.FORM_ERROR]: {
    required: ["form_id", "form_name", "field_name", "error_type"],
    optional: [],
  },
  [EVENTS.FORM_SUBMIT]: {
    required: ["form_id", "form_name", "form_type"],
    optional: [],
  },
  [EVENTS.GENERATE_LEAD]: {
    required: ["lead_id", "lead_type", "course_id", "course_name", "course_area", "value", "currency"],
    optional: ["user_data", "attribution", "marketing_consent"],
  },
  [EVENTS.SIGN_UP]: {
    required: ["signup_id", "method", "value", "currency"],
    optional: ["user_data", "attribution", "marketing_consent"],
  },
  [EVENTS.LOGIN]: {
    required: ["method"],
    optional: [],
  },
  [EVENTS.LOGOUT]: {
    required: [],
    optional: [],
  },
  [EVENTS.JS_ERROR]: {
    required: ["error_message", "error_source"],
    optional: ["error_line", "error_column"],
  },
});

/** Campos numéricos que deben publicarse como number, no como string. */
export const NUMERIC_FIELDS = Object.freeze([
  "value",
  "tax",
  "shipping",
  "price",
  "quantity",
  "index",
  "discount",
  "results_count",
  "percent_scrolled",
  "ecomm_totalvalue",
]);

/** Eventos que usan el objeto `ecommerce` para sus parámetros. */
export function isEcommerceEvent(eventName) {
  return ECOMMERCE_EVENTS.includes(eventName);
}

/**
 * Valida un push completo contra el esquema.
 * @param {Record<string, unknown>} payload
 * @returns {string[]} Lista de avisos; vacía si todo es correcto.
 */
export function validatePayload(payload) {
  const warnings = [];
  if (!payload || typeof payload !== "object") {
    return ["El push no es un objeto válido."];
  }

  const eventName = payload.event;
  if (!eventName) {
    if (payload.ecommerce === null) return warnings;
    return ["El push no incluye la propiedad event."];
  }

  const schema = EVENT_SCHEMA[eventName];
  if (!schema) {
    return [`Evento no documentado en events.schema.js: ${eventName}.`];
  }

  for (const field of ENVELOPE_FIELDS) {
    if (payload[field] === undefined || payload[field] === null || payload[field] === "") {
      warnings.push(`Falta el campo de envelope "${field}" en ${eventName}.`);
    }
  }

  const target = isEcommerceEvent(eventName) ? payload.ecommerce : payload;
  if (isEcommerceEvent(eventName) && (!target || typeof target !== "object")) {
    warnings.push(`El evento ${eventName} no incluye el objeto ecommerce.`);
    return warnings;
  }

  for (const field of schema.required) {
    if (target[field] === undefined || target[field] === null || target[field] === "") {
      warnings.push(`Falta el parámetro obligatorio "${field}" en ${eventName}.`);
    }
  }

  for (const field of NUMERIC_FIELDS) {
    if (target[field] !== undefined && typeof target[field] !== "number") {
      warnings.push(`El parámetro "${field}" de ${eventName} debería ser number.`);
    }
  }

  if (isEcommerceEvent(eventName) && Array.isArray(target.items)) {
    if (target.items.length === 0) {
      warnings.push(`El evento ${eventName} incluye un array items vacío.`);
    }

    target.items.forEach((item, index) => {
      for (const field of ITEM_REQUIRED_FIELDS) {
        if (item[field] === undefined || item[field] === null || item[field] === "") {
          warnings.push(`El item ${index} de ${eventName} no incluye "${field}".`);
        }
      }

      if (item.price !== undefined && typeof item.price !== "number") {
        warnings.push(`El item ${index} de ${eventName} tiene price no numérico.`);
      }
    });
  }

  return warnings;
}
