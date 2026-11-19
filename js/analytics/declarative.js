/**
 * Tracking declarativo mediante atributos data-track-*.
 * Delegación de eventos en document para HTML dinámico.
 */
import { track, trackOutbound } from "./tracker.js";
import { EVENTS } from "../config/events.schema.js";
import {
  absoluteUrl,
  getLinkDomain,
  isExternalUrl,
  isSpecialProtocol,
} from "../utils/url.js";

let initialized = false;

/**
 * Convierte data-track-cta-text en cta_text.
 * @param {string} attributeName
 * @returns {string}
 */
function paramName(attributeName) {
  return attributeName.replace(/^data-track-/, "").replaceAll("-", "_");
}

/**
 * @param {HTMLElement} element
 * @returns {Record<string, string>}
 */
function readTrackParams(element) {
  const params = {};

  Array.from(element.attributes).forEach((attribute) => {
    if (attribute.name.startsWith("data-track-")) {
      params[paramName(attribute.name)] = attribute.value;
    }
  });

  return params;
}

/**
 * Completa parámetros habituales si faltan.
 * @param {string} eventName
 * @param {HTMLElement} element
 * @param {Record<string, string>} params
 * @returns {Record<string, string>}
 */
function enrichParams(eventName, element, params) {
  const anchor = element instanceof HTMLAnchorElement ? element : element.closest("a");
  const text = (
    params.link_text ||
    params.cta_text ||
    element.getAttribute("aria-label") ||
    element.textContent ||
    ""
  )
    .trim()
    .replace(/\s+/g, " ");

  if (eventName === EVENTS.MENU_CLICK) {
    params.link_text = params.link_text || text;
    params.link_url = params.link_url || anchor?.href || window.location.href;
    params.menu_location = params.menu_location || "unknown";
  }

  if (eventName === EVENTS.CTA_CLICK) {
    params.cta_text = params.cta_text || text;
    params.cta_location = params.cta_location || "unknown";
    params.cta_type = params.cta_type || (anchor ? "link" : "button");
    if (anchor?.href) params.link_url = params.link_url || anchor.href;
  }

  if (eventName === EVENTS.CONTACT_CLICK) {
    params.link_text = params.link_text || text;
    params.contact_method = params.contact_method || "unknown";
  }

  if (eventName === EVENTS.OUTBOUND_CLICK) {
    if (anchor) {
      params.link_url = params.link_url || absoluteUrl(anchor.href);
      params.link_domain = params.link_domain || getLinkDomain(anchor.href);
    }
  }

  return params;
}

/**
 * @param {MouseEvent} event
 */
function handleClick(event) {
  const target = event.target;
  if (!(target instanceof Element)) return;

  const tracked = target.closest("[data-track]");

  if (tracked instanceof HTMLElement) {
    const eventName = tracked.dataset.track;
    if (!eventName) return;
    if (tracked.getAttribute("aria-disabled") === "true") return;

    const params = enrichParams(eventName, tracked, readTrackParams(tracked));
    track(eventName, params);
    return;
  }

  const anchor = target.closest("a[href]");
  if (!(anchor instanceof HTMLAnchorElement)) return;
  if (anchor.dataset.track) return;
  if (isSpecialProtocol(anchor.getAttribute("href") || "")) return;
  if (!isExternalUrl(anchor.href)) return;

  trackOutbound({
    linkUrl: absoluteUrl(anchor.href),
    linkDomain: getLinkDomain(anchor.href),
    linkText: (anchor.textContent || "").trim().replace(/\s+/g, " "),
  });
}

/**
 * Inicializa el tracking declarativo una sola vez.
 */
export function initDeclarativeTracking() {
  if (initialized) return;
  initialized = true;
  document.addEventListener("click", handleClick);
}
