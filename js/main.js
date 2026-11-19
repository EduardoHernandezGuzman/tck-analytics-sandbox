/**
 * Bootstrap común a todas las páginas.
 * Prepara atribución, debug, page_data, header/footer y tracking global.
 */
import { SITE } from "./config/site.config.js";
import { captureAttribution } from "./analytics/attribution.js";
import { setDebugEnabled } from "./analytics/dataLayer.js";
import { initDeclarativeTracking } from "./analytics/declarative.js";
import {
  getPageContext,
  trackPageData,
  trackJsError,
  trackScrollDepth,
} from "./analytics/tracker.js";
import { renderHeader } from "./components/header.js";
import { renderFooter } from "./components/footer.js";
import { COURSES, getCourseBySlug } from "./data/courses.js";
import { getCartDetails } from "./services/cart.js";
import { getSession, setSession } from "./services/storage.js";
import { getParam } from "./utils/url.js";
import { initTheme } from "./utils/theme.js";
import { markMainReady } from "./utils/boot.js";
import { rafThrottle } from "./utils/dom.js";

/**
 * Decide si el panel de debug debe activarse.
 * ?debug=1 lo activa y persiste en sessionStorage; ?debug=0 lo desactiva.
 * @returns {boolean}
 */
function resolveDebug() {
  const param = getParam(SITE.debugParam);
  let enabled = getSession(SITE.debugStorageKey, false) === true;

  if (param === "1") enabled = true;
  if (param === "0") enabled = false;

  setSession(SITE.debugStorageKey, enabled);
  return enabled;
}

/**
 * Campos de remarketing para page_data.
 * @returns {Record<string, unknown>}
 */
function buildRemarketing() {
  const page = getPageContext();
  const allIds = COURSES.map((course) => course.id);
  const cart = getCartDetails(COURSES);

  switch (page.type) {
    case "home":
      return {
        ecomm_pagetype: "home",
        ecomm_prodid: allIds,
      };
    case "category":
      return {
        ecomm_pagetype: "category",
        ecomm_prodid: allIds,
        ecomm_totalvalue: cart.total,
      };
    case "product": {
      const course = getCourseBySlug(getParam("slug"));
      return {
        ecomm_pagetype: "product",
        ecomm_prodid: course ? [course.id] : [],
        ...(course ? { ecomm_totalvalue: course.price } : {}),
      };
    }
    case "cart":
    case "checkout":
      return {
        ecomm_pagetype: "cart",
        ecomm_prodid: cart.items.map((item) => item.course.id),
        ecomm_totalvalue: cart.total,
      };
    case "thank_you":
      return {
        ecomm_pagetype: "purchase",
      };
    default:
      return {};
  }
}

/**
 * Scroll depth 25/50/75/90, una vez por umbral y carga de página.
 */
function initScrollDepth() {
  const thresholds = [25, 50, 75, 90];
  const fired = new Set();

  const check = rafThrottle(() => {
    try {
      const scrollable = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;

      const percent = Math.min(
        100,
        Math.max(0, Math.round((window.scrollY / scrollable) * 100)),
      );

      thresholds.forEach((threshold) => {
        if (percent >= threshold && !fired.has(threshold)) {
          fired.add(threshold);
          trackScrollDepth(threshold);
        }
      });
    } catch {
      // Un fallo de medición no debe romper la página.
    }
  });

  window.addEventListener("scroll", check, { passive: true });
  window.addEventListener("resize", check);
  check();
}

/**
 * Captura errores JS no controlados.
 */
function initErrorTracking() {
  const seen = new Set();

  /**
   * @param {{ message: string, source?: string, line?: number, column?: number }} data
   */
  const report = (data) => {
    try {
      const key = `${data.message}|${data.source || ""}|${data.line || ""}`;
      if (seen.has(key)) return;
      seen.add(key);
      trackJsError(data);
    } catch {
      // Nunca relanzar errores desde el propio tracking.
    }
  };

  window.addEventListener("error", (event) => {
    if (!event.message) return;
    report({
      message: event.message,
      source: event.filename || "window",
      line: event.lineno,
      column: event.colno,
    });
  });

  window.addEventListener("unhandledrejection", (event) => {
    const reason = event.reason;
    report({
      message:
        typeof reason === "string"
          ? reason
          : reason?.message || "Promesa rechazada sin detalle",
      source: "unhandledrejection",
    });
  });
}

const debugEnabled = resolveDebug();

try {
  if (debugEnabled) {
    setDebugEnabled(true);

    try {
      const { initDebugPanel } = await import("./analytics/debugPanel.js");
      initDebugPanel();
    } catch (error) {
      console.warn("[main] No se pudo cargar el panel de debug.", error);
    }
  }

  captureAttribution();

  if (getPageContext().type === "product") {
    const course = getCourseBySlug(getParam("slug"));
    if (course) {
      document.body.dataset.pageName = course.name;
    }
  }

  trackPageData(buildRemarketing());

  initTheme();
  renderHeader();
  renderFooter();
  initDeclarativeTracking();
  initScrollDepth();
  initErrorTracking();
} finally {
  markMainReady();
}
