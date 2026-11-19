/**
 * Checkout en 3 pasos: datos, pago simulado y confirmación.
 * La conversión purchase se publica en gracias.html.
 */
import {
  cartEcommerce,
  cartItemsToGa4,
} from "../analytics/ecommerce.js";
import { EVENTS } from "../config/events.schema.js";
import {
  trackEcommerce,
  trackFormError,
  trackFormStart,
  trackFormSubmit,
} from "../analytics/tracker.js";
import { getAttributionForPush } from "../analytics/attribution.js";
import { clearCart, getCartDetails } from "../services/cart.js";
import { saveOrder } from "../services/conversions.js";
import { getCurrentUser } from "../services/session.js";
import { COURSES } from "../data/courses.js";
import { courseArt } from "../components/courseArt.js";
import { clear, el, prefersReducedMotion } from "../utils/dom.js";
import { formatCurrency } from "../utils/format.js";
import { businessId } from "../utils/id.js";
import { buildUrl } from "../utils/url.js";
import {
  bindErrorClearing,
  clearFormErrors,
  focusFirstError,
  renderErrorSummary,
  validateFormFields,
} from "../utils/validators.js";
import { waitForMain } from "../utils/boot.js";

await waitForMain();

const COUNTRY_LABELS = {
  ES: "España",
  MX: "México",
  CO: "Colombia",
  AR: "Argentina",
  CL: "Chile",
  PE: "Perú",
  US: "Estados Unidos",
  OT: "Otro",
};

const PAYMENT_LABELS = {
  card: "Tarjeta de crédito (simulada)",
  transfer: "Transferencia bancaria",
  paypal: "PayPal (ficticio)",
};

const shell = document.getElementById("checkout-shell");
const emptyState = document.getElementById("checkout-empty");
const summary = document.getElementById("checkout-summary");
const dataForm = document.getElementById("checkout-data-form");
const paymentForm = document.getElementById("checkout-payment-form");
const loadingPanel = document.getElementById("checkout-loading");
const cardFields = document.getElementById("card-fields");
const loginNote = document.getElementById("checkout-login-note");
const stepper = document.getElementById("checkout-stepper");
const payButton = document.getElementById("checkout-pay");

const dataMeta = {
  formId: "checkout_data",
  formName: "Datos de checkout",
  formType: "checkout",
};

const paymentMeta = {
  formId: "checkout_payment",
  formName: "Pago del checkout",
  formType: "checkout",
};

const reviewMeta = {
  formId: "checkout_review",
  formName: "Confirmación de matrícula",
  formType: "checkout",
};

let details = getCartDetails(COURSES);
let processing = false;
let dataFormStarted = false;
let paymentFormStarted = false;

/**
 * @param {number} step
 * @param {{ focus?: boolean }} [options]
 */
function setStep(step, options = {}) {
  const panels = Array.from(document.querySelectorAll("[data-step-panel]"));

  panels.forEach((panel) => {
    panel.hidden = panel.dataset.stepPanel !== String(step);
  });

  stepper?.querySelectorAll("[data-step]").forEach((item) => {
    const itemStep = Number(item.dataset.step);
    if (itemStep < step) {
      item.dataset.state = "complete";
      item.removeAttribute("aria-current");
    } else if (itemStep === step) {
      item.dataset.state = "current";
      item.setAttribute("aria-current", "step");
    } else {
      delete item.dataset.state;
      item.removeAttribute("aria-current");
    }
  });

  if (options.focus) {
    const panel = panels.find((item) => item.dataset.stepPanel === String(step));
    const heading = panel?.querySelector("h2");
    if (heading instanceof HTMLElement) {
      heading.setAttribute("tabindex", "-1");
      heading.focus({ preventScroll: true });
    }
    shell?.scrollIntoView({
      behavior: prefersReducedMotion() ? "auto" : "smooth",
      block: "start",
    });
  }
}

/**
 * @param {Record<string, any>} cartDetails
 */
function renderSummary(cartDetails) {
  if (!summary) return;

  summary.hidden = cartDetails.isEmpty;

  const itemsContainer = document.getElementById("checkout-items");
  if (itemsContainer) {
    clear(itemsContainer);

    cartDetails.items.forEach((line) => {
      itemsContainer.append(
        el("div", { class: "order-line" }, [
          el("div", {
            class: "order-line__media",
            html: courseArt(line.course),
          }),
          el("div", { class: "order-line__body" }, [
            el("span", { class: "order-line__title", text: line.course.name }),
            el("span", {
              class: "order-line__meta",
              text: `${line.quantity} × ${line.course.edition}`,
            }),
          ]),
          el("span", {
            class: "order-line__price",
            text: formatCurrency(line.lineTotal, { decimals: 2 }),
          }),
        ]),
      );
    });
  }

  const subtotal = document.getElementById("checkout-subtotal");
  const discountRow = document.getElementById("checkout-discount-row");
  const discount = document.getElementById("checkout-discount");
  const total = document.getElementById("checkout-total");
  const count = document.getElementById("checkout-count");
  const coupon = document.getElementById("checkout-coupon");

  if (subtotal) subtotal.textContent = formatCurrency(cartDetails.subtotal, { decimals: 2 });
  if (total) total.textContent = formatCurrency(cartDetails.total, { decimals: 2 });
  if (count) {
    count.textContent = `(${cartDetails.count} ${cartDetails.count === 1 ? "curso" : "cursos"})`;
  }
  if (discountRow && discount) {
    discountRow.hidden = cartDetails.discount <= 0;
    discount.textContent = `−${formatCurrency(cartDetails.discount, { decimals: 2 })}`;
  }
  if (coupon) {
    coupon.textContent = cartDetails.coupon ? `(${cartDetails.coupon.code})` : "";
  }
}

/**
 * @returns {string}
 */
function selectedPaymentType() {
  if (!(paymentForm instanceof HTMLFormElement)) return "card";
  const selected = paymentForm.querySelector('input[name="paymentMethod"]:checked');
  return selected instanceof HTMLInputElement ? selected.value : "card";
}

/**
 * Muestra u oculta los campos de tarjeta y los desactiva cuando no aplican.
 */
function toggleCardFields() {
  if (!(paymentForm instanceof HTMLFormElement) || !cardFields) return;

  const isCard = selectedPaymentType() === "card";
  cardFields.hidden = !isCard;

  cardFields.querySelectorAll("input, select").forEach((input) => {
    if (input instanceof HTMLInputElement || input instanceof HTMLSelectElement) {
      input.disabled = !isCard;
    }
  });
}

/**
 * @param {string} label
 * @param {string} value
 * @returns {HTMLElement}
 */
function reviewRow(label, value) {
  return el("div", { class: "review-list__row" }, [
    el("span", { text: label }),
    el("span", { text: value || "—" }),
  ]);
}

/**
 * @returns {Record<string, string>}
 */
function readCustomerData() {
  if (!(dataForm instanceof HTMLFormElement)) return {};

  const data = new FormData(dataForm);
  const get = (name) => String(data.get(name) || "").trim();

  return {
    firstName: get("firstName"),
    lastName: get("lastName"),
    email: get("email"),
    phone: get("phone"),
    country: get("country"),
    city: get("city"),
    postalCode: get("postalCode"),
  };
}

/**
 * Pinta la revisión final.
 */
function renderReview() {
  const customer = readCustomerData();
  const paymentType = selectedPaymentType();
  const dataContainer = document.getElementById("review-data");
  const paymentContainer = document.getElementById("review-payment");

  if (dataContainer) {
    clear(dataContainer);
    dataContainer.append(
      reviewRow("Nombre", `${customer.firstName} ${customer.lastName}`.trim()),
      reviewRow("Email", customer.email),
      reviewRow("Teléfono", customer.phone),
      reviewRow(
        "Ubicación",
        [customer.city, COUNTRY_LABELS[customer.country] || customer.country, customer.postalCode]
          .filter(Boolean)
          .join(", "),
      ),
    );
  }

  if (paymentContainer) {
    clear(paymentContainer);

    const cardNumber = paymentForm?.elements.namedItem("cardNumber");
    const cardHolder = paymentForm?.elements.namedItem("cardHolder");
    const digits =
      cardNumber instanceof HTMLInputElement ? cardNumber.value.replace(/\D/g, "") : "";

    paymentContainer.append(
      reviewRow("Método", PAYMENT_LABELS[paymentType] || paymentType),
      ...(paymentType === "card"
        ? [
            reviewRow("Titular", cardHolder instanceof HTMLInputElement ? cardHolder.value : ""),
            reviewRow("Tarjeta", digits ? `•••• ${digits.slice(-4)}` : ""),
          ]
        : []),
    );
  }
}

/**
 * @param {HTMLFormElement} form
 * @param {{ formId: string, formName: string, formType: string }} meta
 * @returns {boolean}
 */
function validateAndReport(form, meta) {
  clearFormErrors(form);
  const errors = validateFormFields(form);

  if (errors.length === 0) return true;

  renderErrorSummary(form, errors);
  focusFirstError(errors);
  errors.forEach((error) => {
    trackFormError(meta, error.field, error.type);
  });

  return false;
}

/**
 * Prellena los datos de sesión y muestra el aviso de login.
 */
function prefillCustomer() {
  const user = getCurrentUser();

  if (!user) {
    if (loginNote) loginNote.hidden = false;
    return;
  }

  if (loginNote) loginNote.hidden = true;

  if (!(dataForm instanceof HTMLFormElement)) return;

  const fields = {
    firstName: user.firstName,
    lastName: user.lastName,
    email: user.email,
    phone: user.phone,
  };

  Object.entries(fields).forEach(([name, value]) => {
    const input = dataForm.elements.namedItem(name);
    if (input instanceof HTMLInputElement && !input.value && value) {
      input.value = value;
    }
  });
}

/**
 * Formatea el número de tarjeta y la caducidad mientras se escribe.
 */
function initCardFormatting() {
  if (!(paymentForm instanceof HTMLFormElement)) return;

  const cardNumber = paymentForm.elements.namedItem("cardNumber");
  const cardExpiry = paymentForm.elements.namedItem("cardExpiry");
  const cardCvc = paymentForm.elements.namedItem("cardCvc");

  if (cardNumber instanceof HTMLInputElement) {
    cardNumber.addEventListener("input", () => {
      const digits = cardNumber.value.replace(/\D/g, "").slice(0, 19);
      cardNumber.value = digits.replace(/(\d{4})(?=\d)/g, "$1 ");
    });
  }

  if (cardExpiry instanceof HTMLInputElement) {
    cardExpiry.addEventListener("input", () => {
      const digits = cardExpiry.value.replace(/\D/g, "").slice(0, 4);
      cardExpiry.value = digits.length >= 3 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    });
  }

  if (cardCvc instanceof HTMLInputElement) {
    cardCvc.addEventListener("input", () => {
      cardCvc.value = cardCvc.value.replace(/\D/g, "").slice(0, 4);
    });
  }
}

/**
 * Crea el pedido, lo guarda y redirige a gracias.html.
 */
function completePurchase() {
  if (processing) return;

  if (dataForm instanceof HTMLFormElement && !validateAndReport(dataForm, dataMeta)) {
    setStep(1, { focus: false });
    return;
  }

  if (paymentForm instanceof HTMLFormElement && !validateAndReport(paymentForm, paymentMeta)) {
    setStep(2, { focus: false });
    return;
  }

  details = getCartDetails(COURSES);

  if (details.isEmpty) {
    window.location.assign("carrito.html");
    return;
  }

  processing = true;
  trackFormSubmit(reviewMeta);

  if (payButton instanceof HTMLButtonElement) {
    payButton.disabled = true;
  }

  document.querySelectorAll("[data-step-panel]").forEach((panel) => {
    panel.hidden = true;
  });
  loadingPanel.hidden = false;

  window.setTimeout(() => {
    const customer = readCustomerData();
    const paymentType = selectedPaymentType();
    const transactionId = businessId("ORD");

    const order = {
      transaction_id: transactionId,
      value: details.total,
      tax: details.tax,
      subtotal: details.subtotal,
      discount: details.discount,
      currency: details.currency,
      coupon: details.coupon?.code || null,
      payment_type: paymentType,
      items: cartItemsToGa4(details.items, {
        coupon: details.coupon?.code || null,
      }),
      user: {
        firstName: customer.firstName,
        lastName: customer.lastName,
        email: customer.email,
        phone: customer.phone,
      },
      customer,
      attribution: getAttributionForPush(),
      created_at: new Date().toISOString(),
    };

    saveOrder(order);
    clearCart();

    window.location.assign(
      buildUrl("gracias.html", {
        type: "purchase",
        transaction_id: transactionId,
      }),
    );
  }, 900);
}

/**
 * Inicializa el checkout.
 */
function init() {
  if (details.isEmpty) {
    if (shell) shell.hidden = true;
    if (summary) summary.hidden = true;
    if (emptyState) emptyState.hidden = false;
    return;
  }

  if (emptyState) emptyState.hidden = true;
  if (shell) shell.hidden = false;
  if (summary) summary.hidden = false;

  renderSummary(details);
  prefillCustomer();
  toggleCardFields();
  initCardFormatting();
  setStep(1);

  trackEcommerce(EVENTS.BEGIN_CHECKOUT, cartEcommerce(details));

  if (dataForm instanceof HTMLFormElement) {
    bindErrorClearing(dataForm);

    dataForm.addEventListener(
      "focusin",
      () => {
        if (dataFormStarted) return;
        dataFormStarted = true;
        trackFormStart(dataMeta);
      },
      { once: true },
    );

    dataForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validateAndReport(dataForm, dataMeta)) return;

      trackFormSubmit(dataMeta);
      setStep(2, { focus: true });
    });
  }

  if (paymentForm instanceof HTMLFormElement) {
    bindErrorClearing(paymentForm);

    paymentForm.addEventListener("change", (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement && target.name === "paymentMethod") {
        toggleCardFields();
      }
    });

    paymentForm.addEventListener(
      "focusin",
      () => {
        if (paymentFormStarted) return;
        paymentFormStarted = true;
        trackFormStart(paymentMeta);
      },
      { once: true },
    );

    paymentForm.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!validateAndReport(paymentForm, paymentMeta)) return;

      trackFormSubmit(paymentMeta);

      const paymentType = selectedPaymentType();
      trackEcommerce(
        EVENTS.ADD_PAYMENT_INFO,
        cartEcommerce(details, { paymentType }),
      );

      renderReview();
      setStep(3, { focus: true });
    });
  }

  document.getElementById("checkout-back-data")?.addEventListener("click", () => {
    setStep(1, { focus: true });
  });

  document.getElementById("checkout-back-payment")?.addEventListener("click", () => {
    setStep(2, { focus: true });
  });

  document.getElementById("checkout-edit-data")?.addEventListener("click", () => {
    setStep(1, { focus: true });
  });

  document.getElementById("checkout-edit-payment")?.addEventListener("click", () => {
    setStep(2, { focus: true });
  });

  payButton?.addEventListener("click", completePurchase);
}

init();
