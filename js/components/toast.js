/**
 * Toasts accesibles y efímeros.
 */
import { el } from "../utils/dom.js";
import { icon } from "./icons.js";

let region = null;

/**
 * @returns {HTMLElement}
 */
function getRegion() {
  if (region) return region;

  region = el("div", {
    class: "toast-region",
    attrs: {
      "aria-live": "polite",
      "aria-atomic": "false",
    },
  });

  document.body.append(region);
  return region;
}

/**
 * Muestra un toast.
 * @param {string} message
 * @param {{
 *   title?: string,
 *   type?: "info"|"success"|"error",
 *   duration?: number
 * }} [options]
 * @returns {() => void}
 */
export function showToast(message, options = {}) {
  const { title = "", type = "info", duration = 4200 } = options;
  const regionElement = getRegion();

  const iconName = type === "success" ? "check-circle" : type === "error" ? "alert-triangle" : "info";

  const closeButton = el("button", {
    class: "toast__close",
    attrs: { type: "button", "aria-label": "Cerrar aviso" },
    html: icon("close", { size: 14 }),
  });

  const toast = el(
    "div",
    {
      class: `toast toast--${type}`,
      attrs: { role: type === "error" ? "alert" : "status" },
    },
    [
      el("span", { class: "toast__icon", html: icon(iconName, { size: 18 }) }),
      el("div", { class: "toast__content" }, [
        title ? el("strong", { class: "toast__title", text: title }) : null,
        el("span", { text: message }),
      ]),
      closeButton,
    ],
  );

  let timer = null;

  const dismiss = () => {
    if (timer) window.clearTimeout(timer);
    toast.remove();
    if (regionElement.children.length === 0) {
      regionElement.remove();
      region = null;
    }
  };

  closeButton.addEventListener("click", dismiss);
  regionElement.append(toast);

  if (duration > 0) {
    timer = window.setTimeout(dismiss, duration);
  }

  return dismiss;
}
