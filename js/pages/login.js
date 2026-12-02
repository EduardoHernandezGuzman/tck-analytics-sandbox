/**
 * Login simulado. Publica login/logout y permite volver al checkout.
 */
import {
  trackFormError,
  trackFormStart,
  trackFormSubmit,
  trackLogin,
  trackLogout,
} from "../analytics/tracker.js";
import { getCurrentUser, loginWithEmail, logout } from "../services/session.js";
import {
  bindErrorClearing,
  clearFormErrors,
  focusFirstError,
  renderErrorSummary,
  validateFormFields,
} from "../utils/validators.js";
import { el, clear } from "../utils/dom.js";
import { getParam } from "../utils/url.js";
import { showToast } from "../components/toast.js";
import { waitForMain } from "../utils/boot.js";

await waitForMain();

const SAFE_REDIRECTS = new Set([
  "index.html",
  "cursos.html",
  "carrito.html",
  "checkout.html",
]);

const form = document.getElementById("login-form");
const sessionPanel = document.getElementById("session-panel");

/**
 * Renderiza el estado de sesión actual.
 */
function renderSessionPanel() {
  if (!sessionPanel) return;

  const user = getCurrentUser();
  clear(sessionPanel);

  if (!user) {
    sessionPanel.hidden = true;
    return;
  }

  sessionPanel.hidden = false;

  const logoutButton = el("button", {
    class: "btn btn--ghost btn--sm",
    type: "button",
    text: "Cerrar sesión",
  });

  logoutButton.addEventListener("click", () => {
    logout();
    trackLogout();
    renderSessionPanel();
    showToast("Has cerrado la sesión de demostración.", {
      title: "Sesión cerrada",
      type: "info",
    });
  });

  sessionPanel.append(
    el("div", { class: "review-block" }, [
      el("div", { class: "review-block__head" }, [
        el("h2", { class: "review-block__title", text: "Sesión iniciada" }),
        logoutButton,
      ]),
      el("p", {
        text: `Estás dentro como ${user.firstName || "alumno"} (${user.email}). Puedes entrar con otra cuenta o continuar.`,
      }),
    ]),
  );
}

if (form instanceof HTMLFormElement) {
  const meta = {
    formId: "login_form",
    formName: "Iniciar sesión",
    formType: "login",
  };

  const submitButton = form.querySelector('button[type="submit"]');
  let startTracked = false;
  const user = getCurrentUser();

  renderSessionPanel();

  const emailInput = form.elements.namedItem("email");
  if (user && emailInput instanceof HTMLInputElement) {
    emailInput.value = user.email;
  }

  bindErrorClearing(form);

  form.addEventListener(
    "focusin",
    () => {
      if (startTracked) return;
      startTracked = true;
      trackFormStart(meta);
    },
    { once: true },
  );

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(form);

    const errors = validateFormFields(form);

    if (errors.length > 0) {
      renderErrorSummary(form, errors);
      focusFirstError(errors);
      errors.forEach((error) => {
        trackFormError(meta, error.field, error.type);
      });
      return;
    }

    trackFormSubmit(meta);

    if (submitButton instanceof HTMLButtonElement) {
      submitButton.disabled = true;
    }

    const email = form.elements.namedItem("email");
    const emailValue = email instanceof HTMLInputElement ? email.value.trim() : "";

    loginWithEmail(emailValue);
    trackLogin("email");

    const requested = getParam("next");
    const next = requested && SAFE_REDIRECTS.has(requested) ? requested : "index.html";

    window.location.assign(next);
  });
}
