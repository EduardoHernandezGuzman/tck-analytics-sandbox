/**
 * Alta de usuario simulada.
 */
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
const form = document.getElementById("signup-form");

if (form instanceof HTMLFormElement) {
  const submitButton = form.querySelector('button[type="submit"]');

  bindErrorClearing(form);

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    clearFormErrors(form);

    const errors = validateFormFields(form);

    if (errors.length > 0) {
      renderErrorSummary(form, errors);
      focusFirstError(errors);
      return;
    }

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
      user,
      marketing_consent: marketing instanceof HTMLInputElement ? marketing.checked : false,
      created_at: new Date().toISOString(),
    });

    window.location.assign(
      buildUrl("gracias.html", { type: "signup", signup_id: signupId }),
    );
  });
}
