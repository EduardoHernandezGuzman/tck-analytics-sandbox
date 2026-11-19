/**
 * Panel flotante de debug del dataLayer.
 * Funciona sin GTM interceptando window.dataLayer.push.
 */
import {
  clearDataLayer,
  getDataLayer,
  getDataLayerSnapshot,
  setDebugEnabled,
} from "./dataLayer.js";
import {
  CONVERSION_EVENTS,
  ECOMMERCE_EVENTS,
  validatePayload,
} from "../config/events.schema.js";
import { getSession, setSession } from "../services/storage.js";
import { el } from "../utils/dom.js";
import { icon } from "../components/icons.js";

const COLLAPSED_KEY = "tck:debug:panel-collapsed";
let initialized = false;

/**
 * @param {Record<string, unknown>} payload
 * @returns {string}
 */
function getEventLabel(payload) {
  if (payload.ecommerce === null) return "ecommerce: null";
  return String(payload.event || "sin evento");
}

/**
 * @param {Record<string, unknown>} payload
 * @returns {{ label: string, className: string }}
 */
function getTag(payload) {
  if (payload.ecommerce === null) {
    return { label: "clear", className: "" };
  }

  if (ECOMMERCE_EVENTS.includes(payload.event)) {
    return { label: "ecommerce", className: "dl-entry__tag--ecommerce" };
  }

  if (CONVERSION_EVENTS.includes(payload.event)) {
    return { label: "conversión", className: "dl-entry__tag--conversion" };
  }

  return { label: "evento", className: "" };
}

/**
 * @param {Record<string, unknown>} payload
 * @returns {string}
 */
function formatTime(payload) {
  try {
    const date = payload.event_timestamp
      ? new Date(String(payload.event_timestamp))
      : new Date();

    if (Number.isNaN(date.getTime())) return "--:--:--";

    return new Intl.DateTimeFormat("es-ES", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(date);
  } catch {
    return "--:--:--";
  }
}

/**
 * Inicializa el panel. Debe ejecutarse antes del primer page_data.
 * @param {{ collapsed?: boolean }} [options]
 */
export function initDebugPanel(options = {}) {
  if (initialized) return;
  initialized = true;
  setDebugEnabled(true);

  const storedCollapsed = getSession(COLLAPSED_KEY, null);
  const collapsed =
    options.collapsed ??
    (storedCollapsed === null ? window.innerWidth < 640 : storedCollapsed === true);

  const count = el("span", {
    class: "dl-panel__count",
    text: "0",
    attrs: { "aria-live": "polite" },
  });

  const toggle = el(
    "button",
    {
      class: "dl-panel__toggle",
      attrs: {
        type: "button",
        "aria-expanded": String(!collapsed),
        "aria-controls": "tck-dl-panel-body",
      },
      html: `<span class="dl-panel__dot"></span><span class="dl-panel__title">dataLayer</span>`,
    },
    [],
  );

  toggle.append(count);
  toggle.insertAdjacentHTML(
    "beforeend",
    `<span class="dl-panel__chevron">${icon("chevron-down", { size: 14 })}</span>`,
  );

  const copyButton = el("button", {
    class: "dl-panel__btn",
    attrs: {
      type: "button",
      "aria-label": "Copiar el contenido del dataLayer",
      title: "Copiar dataLayer",
    },
    html: icon("copy", { size: 14 }),
  });

  const clearButton = el("button", {
    class: "dl-panel__btn",
    attrs: {
      type: "button",
      "aria-label": "Limpiar el dataLayer",
      title: "Limpiar dataLayer",
    },
    html: icon("trash", { size: 14 }),
  });

  const actions = el("div", { class: "dl-panel__actions" }, [copyButton, clearButton]);

  const header = el("div", { class: "dl-panel__header" }, [toggle, actions]);

  const entries = el("div", { class: "dl-panel__entries" });
  const empty = el("div", {
    class: "dl-panel__empty",
    text: "Aún no hay eventos. Interactúa con la página para verlos aquí.",
  });
  const body = el("div", { class: "dl-panel__body", attrs: { id: "tck-dl-panel-body" } }, [
    empty,
    entries,
  ]);

  const footerStatus = el("span", {
    text: "Los pushes se muestran en vivo",
    attrs: { "aria-live": "polite" },
  });
  const footer = el("div", { class: "dl-panel__footer" }, [
    footerStatus,
    el("span", { text: "?debug=1" }),
  ]);

  const panel = el(
    "aside",
    {
      class: `dl-panel${collapsed ? " dl-panel--collapsed" : ""}`,
      attrs: { "aria-label": "Panel de debug del dataLayer" },
    },
    [header, body, footer],
  );

  document.body.append(panel);

  /**
   * @param {string} message
   */
  function setStatus(message) {
    footerStatus.textContent = message;
    window.setTimeout(() => {
      footerStatus.textContent = "Los pushes se muestran en vivo";
    }, 2200);
  }

  function updateCount() {
    const total = entries.children.length;
    count.textContent = String(total);
    empty.hidden = total > 0;
  }

  /**
   * @param {Record<string, unknown>} payload
   * @param {string[]} warnings
   */
  function addEntry(payload, warnings) {
    const tag = getTag(payload);
    const label = getEventLabel(payload);

    const summary = el("summary", {}, [
      el("span", { class: "dl-entry__name", text: label }),
      el("span", { class: `dl-entry__tag ${tag.className}`.trim(), text: tag.label }),
      el("span", { class: "dl-entry__time", text: formatTime(payload) }),
    ]);

    const details = el("details", {
      class: `dl-entry${warnings.length > 0 ? " dl-entry--warn" : ""}`,
    });

    details.append(summary);

    const json = el("pre", {
      class: "dl-entry__json",
      text: JSON.stringify(payload, null, 2),
    });
    details.append(json);

    if (warnings.length > 0) {
      const warningBox = el("div", { class: "dl-entry__warnings" });
      warningBox.append(
        el("p", { text: "Avisos de validación:" }),
        el(
          "ul",
          {},
          warnings.map((warning) => el("li", { text: warning })),
        ),
      );
      details.append(warningBox);
    }

    entries.prepend(details);
    updateCount();
  }

  /**
   * @param {Record<string, unknown>} payload
   */
  function logToConsole(payload) {
    try {
      console.groupCollapsed(`[dataLayer] ${getEventLabel(payload)}`);
      console.log(payload);
      console.groupEnd();
    } catch {
      // Console no disponible: el panel sigue funcionando.
    }
  }

  toggle.addEventListener("click", () => {
    const isCollapsed = panel.classList.toggle("dl-panel--collapsed");
    toggle.setAttribute("aria-expanded", String(!isCollapsed));
    setSession(COLLAPSED_KEY, isCollapsed);
  });

  copyButton.addEventListener("click", async () => {
    const text = JSON.stringify(getDataLayerSnapshot(), null, 2);

    try {
      await navigator.clipboard.writeText(text);
      setStatus("dataLayer copiado");
      return;
    } catch {
      // Fallback para navegadores sin permiso de clipboard.
    }

    try {
      const textarea = el("textarea", {
        class: "visually-hidden",
        value: text,
        attrs: { readonly: "readonly" },
      });
      document.body.append(textarea);
      textarea.select();
      const copied = document.execCommand("copy");
      textarea.remove();
      setStatus(copied ? "dataLayer copiado" : "No se pudo copiar");
    } catch {
      setStatus("No se pudo copiar");
    }
  });

  clearButton.addEventListener("click", () => {
    clearDataLayer();
    entries.replaceChildren();
    updateCount();
    setStatus("dataLayer limpiado");
  });

  const dataLayer = getDataLayer();

  if (!dataLayer.__tckDebugWrapped) {
    const originalPush = dataLayer.push.bind(dataLayer);

    dataLayer.push = (...args) => {
      const result = originalPush(...args);

      args.forEach((payload) => {
        if (!payload || typeof payload !== "object") return;
        const warnings = validatePayload(payload);
        addEntry(payload, warnings);
        logToConsole(payload);
      });

      return result;
    };

    Object.defineProperty(dataLayer, "__tckDebugWrapped", {
      value: true,
      configurable: true,
    });
  }

  getDataLayerSnapshot().forEach((payload) => {
    if (payload && typeof payload === "object") {
      addEntry(payload, validatePayload(payload));
    }
  });

  updateCount();
}
