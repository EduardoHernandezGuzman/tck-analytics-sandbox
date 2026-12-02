/**
 * API pública de analítica.
 * Los módulos de página nunca publican en dataLayer directamente: usan tracker.
 */
import { SITE } from "../config/site.config.js";
import {
  CONVERSION_EVENTS,
  EVENTS,
  isEcommerceEvent,
} from "../config/events.schema.js";
import { clearEcommerce, push } from "./dataLayer.js";
import { getAttributionForPush } from "./attribution.js";
import { buildUserData } from "./userData.js";
import { getCurrentUser } from "../services/session.js";
import { businessId, uuid } from "../utils/id.js";
import { roundMoney } from "../utils/format.js";

/**
 * @returns {{ type: string, name: string, category: string }}
 */
export function getPageContext() {
  const body = document.body;

  return {
    type: body?.dataset.pageType || "unknown",
    name: body?.dataset.pageName || document.title || "Sin título",
    category: body?.dataset.pageCategory || "general",
  };
}

/**
 * Envelope común a todos los eventos.
 * @returns {Record<string, unknown>}
 */
function buildEnvelope() {
  const page = getPageContext();
  const user = getCurrentUser();

  return {
    event_id: uuid(),
    event_timestamp: new Date().toISOString(),
    page_type: page.type,
    page_name: page.name,
    site_language: SITE.language,
    site_name: SITE.siteName,
    user_logged_in: Boolean(user),
    ...(user ? { user_id: user.id } : {}),
  };
}

/**
 * Elimina claves undefined o null de un objeto.
 * @param {Record<string, unknown>} params
 * @returns {Record<string, unknown>}
 */
function cleanParams(params = {}) {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => value !== undefined && value !== null),
  );
}

/**
 * Evento page_data. Debe llamarse una vez por carga, lo antes posible.
 * @param {Record<string, unknown>} [extra]
 * @returns {{ warnings: string[], length: number }}
 */
export function trackPageData(extra = {}) {
  const page = getPageContext();

  return push({
    event: EVENTS.PAGE_DATA,
    ...buildEnvelope(),
    page_category: page.category,
    page_language: SITE.language,
    ...cleanParams(extra),
  });
}

/**
 * Evento genérico de engagement.
 * @param {string} eventName
 * @param {Record<string, unknown>} [params]
 * @returns {{ warnings: string[], length: number }|undefined}
 */
export function track(eventName, params = {}) {
  if (
    isEcommerceEvent(eventName) ||
    CONVERSION_EVENTS.includes(eventName) ||
    eventName === EVENTS.PAGE_DATA
  ) {
    console.warn(
      `[tracker] "${eventName}" requiere un helper específico (trackEcommerce, trackLead, trackSignUp, trackPurchase o trackPageData).`,
    );
    return undefined;
  }

  return push({
    event: eventName,
    ...buildEnvelope(),
    ...cleanParams(params),
  });
}

/**
 * Evento ecommerce con limpieza previa de ecommerce.
 * @param {string} eventName
 * @param {Record<string, unknown>} ecommerce
 * @param {{ remarketing?: Record<string, unknown> }} [options]
 * @returns {{ warnings: string[], length: number }|undefined}
 */
export function trackEcommerce(eventName, ecommerce, options = {}) {
  if (!isEcommerceEvent(eventName)) {
    console.warn(`[tracker] "${eventName}" no está registrado como evento ecommerce.`);
    return undefined;
  }

  clearEcommerce();

  return push({
    event: eventName,
    ...buildEnvelope(),
    ...(options.remarketing ? cleanParams(options.remarketing) : {}),
    ecommerce,
  });
}

/**
 * @param {{ formId: string, formName: string, formType: string }} meta
 * @returns {Record<string, string>}
 */
function formParams(meta) {
  return {
    form_id: meta.formId,
    form_name: meta.formName,
    form_type: meta.formType,
  };
}

/**
 * @param {{ formId: string, formName: string, formType: string }} meta
 */
export function trackFormStart(meta) {
  return track(EVENTS.FORM_START, formParams(meta));
}

/**
 * @param {{ formId: string, formName: string, formType: string }} meta
 * @param {string} fieldName
 * @param {string} errorType
 */
export function trackFormError(meta, fieldName, errorType) {
  return track(EVENTS.FORM_ERROR, {
    ...formParams(meta),
    field_name: fieldName,
    error_type: errorType,
  });
}

/**
 * @param {{ formId: string, formName: string, formType: string }} meta
 */
export function trackFormSubmit(meta) {
  return track(EVENTS.FORM_SUBMIT, formParams(meta));
}

/**
 * @param {string} term
 * @param {number} resultsCount
 */
export function trackSearch(term, resultsCount) {
  return track(EVENTS.SEARCH, {
    search_term: term,
    results_count: resultsCount,
  });
}

/**
 * @param {string} filterType
 * @param {string} filterValue
 * @param {number} resultsCount
 */
export function trackFilter(filterType, filterValue, resultsCount) {
  return track(EVENTS.FILTER_APPLY, {
    filter_type: filterType,
    filter_value: filterValue,
    results_count: resultsCount,
  });
}

/**
 * @param {{ fileName: string, fileExtension: string, linkText: string, courseId?: string }} data
 */
export function trackFileDownload(data) {
  return track(EVENTS.FILE_DOWNLOAD, {
    file_name: data.fileName,
    file_extension: data.fileExtension,
    link_text: data.linkText,
    ...(data.courseId ? { course_id: data.courseId } : {}),
  });
}


/**
 * @param {number} percent
 */
export function trackScrollDepth(percent) {
  return track(EVENTS.SCROLL_DEPTH, { percent_scrolled: percent });
}

/**
 * @param {{ linkUrl: string, linkDomain: string, linkText?: string }} data
 */
export function trackOutbound(data) {
  return track(EVENTS.OUTBOUND_CLICK, {
    link_url: data.linkUrl,
    link_domain: data.linkDomain,
    ...(data.linkText ? { link_text: data.linkText } : {}),
  });
}

/**
 * @param {"view_promotion"|"select_promotion"} action
 * @param {{
 *   promotionId: string,
 *   promotionName: string,
 *   creativeName: string,
 *   locationId: string,
 *   items?: Record<string, unknown>[]
 * }} promotion
 */
export function trackPromotion(action, promotion) {
  const payload = {
    promotion_id: promotion.promotionId,
    promotion_name: promotion.promotionName,
    creative_name: promotion.creativeName,
    location_id: promotion.locationId,
  };

  if (promotion.items) {
    payload.items = promotion.items;
  }

  return track(action, payload);
}

/**
 * @param {string} method
 */
export function trackLogin(method = "email") {
  return track(EVENTS.LOGIN, { method });
}

export function trackLogout() {
  return track(EVENTS.LOGOUT);
}

/**
 * Valor estimado de un lead.
 * @param {{ price: number }} course
 * @returns {number}
 */
export function estimateLeadValue(course) {
  return Math.max(
    SITE.leadValueMin,
    roundMoney((Number(course?.price) || 0) * SITE.leadValueRate),
  );
}

/**
 * @param {Record<string, unknown>} user
 * @returns {Promise<Record<string, string>>}
 */
async function safeUserData(user) {
  try {
    return await buildUserData(user);
  } catch {
    return {};
  }
}

/**
 * Conversión de lead.
 * @param {{
 *   leadId?: string,
 *   leadType?: string,
 *   course: Record<string, any>,
 *   value?: number,
 *   user: Record<string, string>,
 *   marketingConsent?: boolean,
 *   attribution?: Record<string, string>
 * }} data
 * @returns {Promise<{ warnings: string[], length: number }>}
 */
export async function trackLead(data) {
  const { course } = data;
  const leadId = data.leadId || businessId("LEAD");
  const userData = await safeUserData(data.user || {});
  const value =
    data.value !== undefined ? roundMoney(data.value) : estimateLeadValue(course);

  return push({
    event: EVENTS.GENERATE_LEAD,
    ...buildEnvelope(),
    lead_id: leadId,
    lead_type: data.leadType || "information_request",
    course_id: course.id,
    course_name: course.name,
    course_area: course.area,
    value,
    currency: SITE.currency,
    ...(data.marketingConsent !== undefined
      ? { marketing_consent: Boolean(data.marketingConsent) }
      : {}),
    ...(Object.keys(userData).length ? { user_data: userData } : {}),
    attribution: data.attribution || getAttributionForPush(),
  });
}

/**
 * Conversión de registro.
 * @param {{
 *   signupId?: string,
 *   method?: string,
 *   user: Record<string, string>,
 *   value?: number,
 *   marketingConsent?: boolean,
 *   attribution?: Record<string, string>
 * }} data
 * @returns {Promise<{ warnings: string[], length: number }>}
 */
export async function trackSignUp(data) {
  const signupId = data.signupId || businessId("SIGN");
  const userData = await safeUserData(data.user || {});

  return push({
    event: EVENTS.SIGN_UP,
    ...buildEnvelope(),
    signup_id: signupId,
    method: data.method || "email",
    value: data.value !== undefined ? roundMoney(data.value) : SITE.signupValue,
    currency: SITE.currency,
    ...(data.marketingConsent !== undefined
      ? { marketing_consent: Boolean(data.marketingConsent) }
      : {}),
    ...(Object.keys(userData).length ? { user_data: userData } : {}),
    attribution: data.attribution || getAttributionForPush(),
  });
}

/**
 * Conversión de compra.
 * @param {{
 *   transactionId: string,
 *   value: number,
 *   tax: number,
 *   items: Record<string, unknown>[],
 *   coupon?: string|null,
 *   paymentType?: string,
 *   user: Record<string, string>,
 *   attribution?: Record<string, string>
 * }} data
 * @returns {Promise<{ warnings: string[], length: number }>}
 */
export async function trackPurchase(data) {
  const userData = await safeUserData(data.user || {});
  clearEcommerce();

  return push({
    event: EVENTS.PURCHASE,
    ...buildEnvelope(),
    transaction_id: data.transactionId,
    value: roundMoney(data.value),
    tax: roundMoney(data.tax),
    currency: SITE.currency,
    ...(data.coupon ? { coupon: data.coupon } : {}),
    ...(data.paymentType ? { payment_type: data.paymentType } : {}),
    ...(Object.keys(userData).length ? { user_data: userData } : {}),
    attribution: data.attribution || getAttributionForPush(),
    ecommerce: {
      transaction_id: data.transactionId,
      currency: SITE.currency,
      value: roundMoney(data.value),
      tax: roundMoney(data.tax),
      ...(data.coupon ? { coupon: data.coupon } : {}),
      ...(data.paymentType ? { payment_type: data.paymentType } : {}),
      items: data.items,
    },
  });
}

/**
 * Error JS no capturado.
 * @param {{ message: string, source?: string, line?: number, column?: number }} data
 */
export function trackJsError(data) {
  return track(EVENTS.JS_ERROR, {
    error_message: data.message,
    error_source: data.source || "window",
    ...(data.line !== undefined ? { error_line: data.line } : {}),
    ...(data.column !== undefined ? { error_column: data.column } : {}),
  });
}
