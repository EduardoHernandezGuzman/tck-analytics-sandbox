/**
 * Validación de formularios en cliente.
 * Los mensajes se muestran junto al campo y se anuncian con aria-live.
 */

const PHONE_CHARS_PATTERN = /^[+()\d\s.-]+$/;
const POSTAL_PATTERN = /^[A-Za-z0-9\s-]{3,10}$/;
const CARD_PATTERN = /^\d{13,19}$/;
const EXPIRY_PATTERN = /^(0[1-9]|1[0-2])\s?\/\s?\d{2}$/;
const CVC_PATTERN = /^\d{3,4}$/;

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isValidPhone(value) {
  const text = String(value).trim();
  if (!text || !PHONE_CHARS_PATTERN.test(text)) return false;
  const digits = text.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 15;
}

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isValidPostalCode(value) {
  return POSTAL_PATTERN.test(String(value).trim());
}

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isValidCardNumber(value) {
  return CARD_PATTERN.test(String(value).replace(/\s/g, ""));
}

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isValidExpiry(value) {
  const text = String(value).trim();
  if (!EXPIRY_PATTERN.test(text)) return false;

  const [month, year] = text.replace(/\s/g, "").split("/");
  const now = new Date();
  const currentYear = now.getFullYear() % 100;
  const currentMonth = now.getMonth() + 1;
  const expiryYear = Number.parseInt(year, 10);
  const expiryMonth = Number.parseInt(month, 10);
  return expiryYear > currentYear || (expiryYear === currentYear && expiryMonth >= currentMonth);
}

/**
 * @param {string} value
 * @returns {boolean}
 */
export function isValidCvc(value) {
  return CVC_PATTERN.test(String(value).trim());
}

const CUSTOM_VALIDATORS = {
  phone: isValidPhone,
  postal: isValidPostalCode,
  card: isValidCardNumber,
  expiry: isValidExpiry,
  cvc: isValidCvc,
};

/**
 * Devuelve el tipo de error de un control.
 * @param {HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement} input
 * @returns {string|null}
 */
export function getErrorType(input) {
  if (input.validity.valueMissing) return "required";

  const customRule = input.dataset.validate;
  const hasValue = String(input.value || "").trim().length > 0;
  if (
    customRule &&
    hasValue &&
    CUSTOM_VALIDATORS[customRule] &&
    !CUSTOM_VALIDATORS[customRule](input.value)
  ) {
    return customRule;
  }

  if (input.validity.typeMismatch) return input.type === "email" ? "email" : "format";
  if (input.validity.patternMismatch) return "format";
  if (input.validity.tooShort) return "minlength";
  if (input.validity.tooLong) return "maxlength";
  if (input.validity.rangeUnderflow) return "min";
  if (input.validity.rangeOverflow) return "max";

  return null;
}

/**
 * Construye el mensaje de error de un control.
 * @param {HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement} input
 * @param {string} type
 * @returns {string}
 */
function getErrorMessage(input, type) {
  const custom =
    input.dataset[`error${type.charAt(0).toUpperCase()}${type.slice(1)}`] ||
    input.dataset.errorMessage;
  if (custom) return custom;

  const label = input.dataset.label || input.name || "este campo";

  const messages = {
    required:
      input.type === "checkbox"
        ? "Debes marcar esta casilla para continuar."
        : "Este campo es obligatorio.",
    email: "Introduce un email válido.",
    phone: "Introduce un teléfono válido (entre 8 y 15 dígitos).",
    postal: "Introduce un código postal válido.",
    card: "Introduce un número de tarjeta válido.",
    expiry: "Introduce una fecha de caducidad válida (MM/AA).",
    cvc: "Introduce un CVC de 3 o 4 dígitos.",
    minlength: "El valor es demasiado corto.",
    maxlength: "El valor es demasiado largo.",
    format: `El formato de ${label} no es válido.`,
    min: "El valor está por debajo del mínimo.",
    max: "El valor está por encima del máximo.",
  };

  return messages[type] || "Revisa este campo.";
}

/**
 * Muestra el error de un campo.
 * @param {HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement} input
 * @param {string} type
 * @returns {string} mensaje mostrado
 */
export function setFieldError(input, type) {
  const field = input.closest(".field") || input.closest(".choice");
  const message = getErrorMessage(input, type);

  if (!field) return message;

  field.classList.add("field--error");
  field.classList.remove("field--success");
  input.setAttribute("aria-invalid", "true");

  let error = field.querySelector(`[data-error-for="${input.id}"]`);
  if (!error) {
    error = document.createElement("p");
    error.className = "field__error";
    error.dataset.errorFor = input.id;
    error.id = `${input.id}-error`;
    error.setAttribute("role", "alert");
    field.appendChild(error);
  }

  error.textContent = message;

  const describedBy = new Set((input.getAttribute("aria-describedby") || "").split(/\s+/));
  describedBy.add(error.id);
  input.setAttribute(
    "aria-describedby",
    Array.from(describedBy).filter(Boolean).join(" "),
  );

  return message;
}

/**
 * Limpia el error de un campo.
 * @param {HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement} input
 */
export function clearFieldError(input) {
  const field = input.closest(".field") || input.closest(".choice");
  if (!field) return;

  field.classList.remove("field--error");
  input.removeAttribute("aria-invalid");

  const error = field.querySelector(`[data-error-for="${input.id}"]`);
  if (error) {
    const describedBy = new Set((input.getAttribute("aria-describedby") || "").split(/\s+/));
    describedBy.delete(error.id);
    const remaining = Array.from(describedBy).filter(Boolean).join(" ");
    if (remaining) {
      input.setAttribute("aria-describedby", remaining);
    } else {
      input.removeAttribute("aria-describedby");
    }
    error.remove();
  }
}

/**
 * Limpia todos los errores visibles de un formulario.
 * @param {HTMLFormElement} form
 */
export function clearFormErrors(form) {
  form.querySelectorAll(".field--error").forEach((field) => {
    field.classList.remove("field--error");
  });

  form.querySelectorAll("[data-error-for]").forEach((error) => {
    error.remove();
  });

  form.querySelectorAll("[aria-invalid='true']").forEach((input) => {
    input.removeAttribute("aria-invalid");
  });
}

/**
 * Valida todos los controles visibles del formulario.
 * @param {HTMLFormElement} form
 * @returns {{ input: HTMLElement, field: string, type: string, message: string }[]}
 */
export function validateFormFields(form) {
  const controls = Array.from(
    form.querySelectorAll("input, select, textarea"),
  ).filter((control) => {
    if (control.disabled) return false;
    if (control.type === "hidden" || control.type === "submit" || control.type === "button") {
      return false;
    }
    return true;
  });

  const errors = [];

  controls.forEach((input) => {
    const type = getErrorType(input);
    if (type) {
      const message = setFieldError(input, type);
      errors.push({
        input,
        field: input.name || input.id,
        type,
        message,
      });
    } else {
      clearFieldError(input);
    }
  });

  return errors;
}

/**
 * Enfoca el primer control con error.
 * @param {{ input: HTMLElement }[]} errors
 */
export function focusFirstError(errors) {
  const first = errors[0]?.input;
  if (first) {
    first.focus({ preventScroll: false });
  }
}

/**
 * Limpia el error de un control al escribir.
 * @param {HTMLFormElement} form
 */
export function bindErrorClearing(form) {
  form.addEventListener("input", (event) => {
    const target = event.target;
    if (target instanceof HTMLElement && target.matches("input, select, textarea")) {
      if (target.closest(".field--error")) {
        clearFieldError(target);
      }
    }
  });

  form.addEventListener("change", (event) => {
    const target = event.target;
    if (target instanceof HTMLElement && target.matches("input, select, textarea")) {
      if (target.closest(".field--error")) {
        clearFieldError(target);
      }
    }
  });
}

/**
 * Crea un resumen de errores accesible al principio del formulario.
 * @param {HTMLFormElement} form
 * @param {{ field: string, message: string }[]} errors
 * @returns {HTMLElement|null}
 */
export function renderErrorSummary(form, errors) {
  form.querySelector("[data-error-summary]")?.remove();
  if (errors.length === 0) return null;

  const summary = document.createElement("div");
  summary.className = "field-error-summary";
  summary.dataset.errorSummary = "true";
  summary.setAttribute("role", "alert");
  summary.tabIndex = -1;

  const title = document.createElement("p");
  title.textContent = "Revisa los siguientes campos:";
  summary.appendChild(title);

  const list = document.createElement("ul");
  errors.forEach((error) => {
    const item = document.createElement("li");
    item.textContent = error.message;
    list.appendChild(item);
  });
  summary.appendChild(list);

  form.prepend(summary);
  summary.focus({ preventScroll: true });

  return summary;
}
