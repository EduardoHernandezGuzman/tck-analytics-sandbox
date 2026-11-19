/**
 * Formulario de lead: validación, atribución y creación del lead pendiente.
 * generate_lead se publica en gracias.html para evitar duplicados.
 */
import { SITE } from "../config/site.config.js";
import {
  fillAttributionFields,
  getAttributionForPush,
} from "../analytics/attribution.js";
import {
  estimateLeadValue,
  trackFormError,
  trackFormStart,
  trackFormSubmit,
} from "../analytics/tracker.js";
import { COURSES, getCourseBySlug } from "../data/courses.js";
import { saveLead } from "../services/conversions.js";
import { getCurrentUser } from "../services/session.js";
import {
  bindErrorClearing,
  clearFormErrors,
  focusFirstError,
  renderErrorSummary,
  validateFormFields,
} from "../utils/validators.js";
import { businessId } from "../utils/id.js";
import { buildUrl, getParam } from "../utils/url.js";
import { el } from "../utils/dom.js";
import { waitForMain } from "../utils/boot.js";

await waitForMain();

const form = document.getElementById("lead-form");

if (form instanceof HTMLFormElement) {
  const meta = {
    formId: "lead_form",
    formName: "Solicitud de información",
    formType: "lead",
  };

  const courseSelect = form.elements.namedItem("course");
  const submitButton = form.querySelector('button[type="submit"]');
  const user = getCurrentUser();
  let startTracked = false;

  if (courseSelect instanceof HTMLSelectElement) {
    courseSelect.replaceChildren();
    courseSelect.append(
      el("option", {
        value: "",
        text: "Selecciona un curso",
      }),
    );

    [...COURSES]
      .sort((a, b) => a.area.localeCompare(b.area, "es") || a.name.localeCompare(b.name, "es"))
      .forEach((course) => {
        courseSelect.append(
          el("option", {
            value: course.slug,
            text: `${course.name} · ${course.area}`,
          }),
        );
      });

    const requestedCourse = getParam("course");
    if (requestedCourse && COURSES.some((course) => course.slug === requestedCourse)) {
      courseSelect.value = requestedCourse;
    }
  }

  const firstName = form.elements.namedItem("firstName");
  const lastName = form.elements.namedItem("lastName");
  const email = form.elements.namedItem("email");
  const phone = form.elements.namedItem("phone");

  if (user) {
    if (firstName instanceof HTMLInputElement && !firstName.value) {
      firstName.value = user.firstName;
    }
    if (lastName instanceof HTMLInputElement && !lastName.value) {
      lastName.value = user.lastName;
    }
    if (email instanceof HTMLInputElement && !email.value) {
      email.value = user.email;
    }
    if (phone instanceof HTMLInputElement && !phone.value) {
      phone.value = user.phone;
    }
  }

  fillAttributionFields(form);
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

    const selectedSlug = courseSelect instanceof HTMLSelectElement ? courseSelect.value : "";
    const course = getCourseBySlug(selectedSlug);

    if (!course) {
      if (courseSelect instanceof HTMLSelectElement) {
        const errorsFallback = validateFormFields(form);
        renderErrorSummary(form, errorsFallback);
        focusFirstError(errorsFallback);
      }
      return;
    }

    trackFormSubmit(meta);

    if (submitButton instanceof HTMLButtonElement) {
      submitButton.disabled = true;
    }

    const leadId = businessId("LEAD");
    const marketing = form.elements.namedItem("marketing");
    const country = form.elements.namedItem("country");

    const lead = {
      lead_id: leadId,
      lead_type: "information_request",
      course_id: course.id,
      course_name: course.name,
      course_area: course.area,
      course_slug: course.slug,
      value: estimateLeadValue(course),
      currency: SITE.currency,
      user: {
        email: email instanceof HTMLInputElement ? email.value.trim() : "",
        phone: phone instanceof HTMLInputElement ? phone.value.trim() : "",
        firstName: firstName instanceof HTMLInputElement ? firstName.value.trim() : "",
        lastName: lastName instanceof HTMLInputElement ? lastName.value.trim() : "",
      },
      marketing_consent: marketing instanceof HTMLInputElement ? marketing.checked : false,
      country: country instanceof HTMLSelectElement ? country.value : "",
      attribution: getAttributionForPush(),
      created_at: new Date().toISOString(),
    };

    saveLead(lead);
    window.location.assign(
      buildUrl("gracias.html", { type: "lead", lead_id: leadId }),
    );
  });
}
