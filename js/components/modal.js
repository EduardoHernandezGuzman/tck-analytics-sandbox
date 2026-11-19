/**
 * Modal accesible con focus trap, cierre por Escape y retorno de foco.
 */
import { el } from "../utils/dom.js";
import { icon } from "./icons.js";

let activeModal = null;

/**
 * @param {{
 *   title: string,
 *   body: string|Node,
 *   confirmText?: string,
 *   cancelText?: string,
 *   tone?: "default"|"danger",
 *   iconName?: string,
 *   onConfirm?: () => void
 * }} options
 * @returns {{ close: () => void }}
 */
export function openModal(options) {
  const {
    title,
    body,
    confirmText = "Confirmar",
    cancelText = "Cancelar",
    tone = "default",
    iconName = "alert-triangle",
    onConfirm = () => {},
  } = options;

  activeModal?.close();

  const previouslyFocused = document.activeElement;
  const titleId = `modal-title-${Date.now()}`;

  const closeButton = el("button", {
    class: "modal__close",
    attrs: { type: "button", "aria-label": "Cerrar ventana" },
    html: icon("close", { size: 18 }),
  });

  const cancelButton = el("button", {
    class: "btn btn--secondary",
    type: "button",
    text: cancelText,
  });

  const confirmButton = el("button", {
    class: tone === "danger" ? "btn btn--danger" : "btn btn--primary",
    type: "button",
    text: confirmText,
  });

  const bodyContent =
    body instanceof Node
      ? body
      : el("p", { text: String(body) });

  const dialog = el(
    "div",
    {
      class: "modal__dialog",
      attrs: {
        role: "dialog",
        "aria-modal": "true",
        "aria-labelledby": titleId,
        tabindex: "-1",
      },
    },
    [
      el("div", { class: "modal__header" }, [
        el("h2", { class: "modal__title", text: title, attrs: { id: titleId } }),
        closeButton,
      ]),
      el("div", { class: "modal__body" }, [
        iconName
          ? el("span", {
              class: "icon-shape icon-shape--danger",
              html: icon(iconName, { size: 20 }),
            })
          : null,
        bodyContent,
      ]),
      el("div", { class: "modal__footer" }, [cancelButton, confirmButton]),
    ],
  );

  if (tone === "danger") {
    dialog.classList.add("modal--confirm");
  }

  const backdrop = el("div", { class: "modal__backdrop" });
  const modal = el("div", { class: "modal" }, [backdrop, dialog]);

  const close = () => {
    document.removeEventListener("keydown", onKeydown, true);
    modal.remove();
    document.body.classList.remove("nav-open");
    activeModal = null;

    if (previouslyFocused instanceof HTMLElement) {
      previouslyFocused.focus({ preventScroll: true });
    }
  };

  const onKeydown = (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }

    if (event.key !== "Tab") return;

    const focusables = Array.from(
      dialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ),
    ).filter((element) => element instanceof HTMLElement && element.offsetParent !== null);

    if (focusables.length === 0) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  closeButton.addEventListener("click", close);
  cancelButton.addEventListener("click", close);
  backdrop.addEventListener("click", close);
  confirmButton.addEventListener("click", () => {
    onConfirm();
    close();
  });

  document.addEventListener("keydown", onKeydown, true);
  document.body.append(modal);
  document.body.classList.add("nav-open");

  activeModal = { close };

  cancelButton.focus({ preventScroll: true });

  return activeModal;
}
