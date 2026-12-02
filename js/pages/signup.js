/**
 * Alta de usuario simulada. sign_up se publica en gracias.html.
 */
import { SITE } from "../config/site.config.js";
import { getAttributionForPush } from "../analytics/attribution.js";
import {
  trackFormError,
  trackFormStart,
  trackFormSubmit,
} from "../analytics/tracker.js";
import { saveSignup } from "../services/conversions.js";
import { createUser } from "../services/session.js";
import {
  bindErrorClearing,
  clearFormErrors,
  focusFirstError,
  renderErrorSummary,
  validateFormFields,
} from "../utils/validators.js";
import { businessId } from "../utils/id.js";
import { buildUrl } from "../utils/url.js";
import { waitForMain } from "../utils/boot.js";

await waitForMain();

const form = document.getElementById("signup-form");

if (form instanceof HTMLFormElement) {
  const meta = {
    formId: "signup_form",
    formName: "Crear cuenta",
    formType: "signup",
  };

  const submitButton = form.querySelector('button[type="submit"]');
  let startTracked = false;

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

    const firstName = form.elements.namedItem("firstName");
    const lastName = form.elements.namedItem("lastName");
    const email = form.elements.namedItem("email");
    const phone = form.elements.namedItem("phone");
    const marketing = form.elements.namedItem("marketing");

    const user = {
      firstName: firstName instanceof HTMLInputElement ? firstName.value.trim() : "",
      lastName: lastName instanceof HTMLInputElement ? lastName.value.trim() : "",
      email: email instanceof HTMLInputElement ? email.value.trim() : "",
      phone: phone instanceof HTMLInputElement ? phone.value.trim() : "",
    };

    createUser(user);

    const signupId = businessId("SIGN");
    saveSignup({
      signup_id: signupId,
      method: "email",
      value: SITE.signupValue,
      currency: SITE.currency,
      user,
      marketing_consent: marketing instanceof HTMLInputElement ? marketing.checked : false,
      attribution: getAttributionForPush(),
      created_at: new Date().toISOString(),
    });

    window.location.assign(
      buildUrl("gracias.html", { type: "signup", signup_id: signupId }),
    );
  });
}
