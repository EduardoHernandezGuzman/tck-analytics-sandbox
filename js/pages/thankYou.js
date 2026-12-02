/**
 * Página de gracias: muestra el resumen de lead, registro o compra.
 */
import { getLead, getOrder, getSignup } from "../services/conversions.js";
import { icon } from "../components/icons.js";
import { clear, el } from "../utils/dom.js";
import { formatCurrency, formatDate } from "../utils/format.js";
import { getParam } from "../utils/url.js";

const PAYMENT_LABELS = {
  card: "Tarjeta de crédito (simulada)",
  transfer: "Transferencia bancaria",
  paypal: "PayPal (ficticio)",
};

const root = document.getElementById("thanks-root");

/**
 * @param {string} name
 * @param {string} [className]
 * @returns {string}
 */
function iconMarkup(name, className = "") {
  return icon(name, { size: 20, className });
}

/**
 * @param {{
 *   variant: string,
 *   eyebrow: string,
 *   title: string,
 *   lead: string,
 *   rows: { label: string, value: string }[],
 *   status?: { message: string, tone: "success"|"info"|"warning" },
 *   nextSteps?: { title: string, text: string }[],
 *   actions?: { label: string, href: string, variant: string }[]
 * }} config
 */
function render(config) {
  if (!root) return;

  clear(root);
  root.className = `thanks thanks--${config.variant}`;

  const statusTone = config.status?.tone || "success";
  const statusIcon =
    statusTone === "success"
      ? "check-circle"
      : statusTone === "warning"
        ? "alert-triangle"
        : "info";

  const actions = (config.actions || []).map((action) =>
    el("a", {
      class: `btn btn--${action.variant}`,
      text: action.label,
      attrs: { href: action.href },
    }),
  );

  const card = el("div", { class: "thanks__card" }, [
    el("h2", { text: "Resumen" }),
    el(
      "div",
      { class: "thanks__rows" },
      config.rows.map((row) =>
        el("div", { class: "thanks__row" }, [
          el("span", { text: row.label }),
          el("span", { text: row.value }),
        ]),
      ),
    ),
    config.status
      ? el(
          "div",
          {
            class: `thanks__status thanks__status--${config.status.tone}`,
          },
          [
            el("span", { html: iconMarkup(statusIcon) }),
            el("span", { text: config.status.message }),
          ],
        )
      : null,
  ]);

  const nextSteps = config.nextSteps?.length
    ? el(
        "div",
        { class: "next-steps" },
        config.nextSteps.map((step) =>
          el("div", { class: "next-step" }, [
            el("h3", { text: step.title }),
            el("p", { text: step.text }),
          ]),
        ),
      )
    : null;

  root.append(
    el("span", { class: "thanks__icon", html: iconMarkup("check-circle") }),
    el("span", { class: "eyebrow", text: config.eyebrow }),
    el("h1", { text: config.title }),
    el("p", { class: "thanks__lead", text: config.lead }),
    card,
    nextSteps,
    el("div", { class: "thanks__actions" }, actions),
    el("p", {
      class: "thanks__fineprint",
      text: "Sitio ficticio con fines de demostración técnica. No se ha enviado ningún email ni se ha realizado ningún cargo.",
    }),
  );
}

/**
 * @param {string} message
 */
function renderMissing(message) {
  render({
    variant: "missing",
    eyebrow: "No encontramos la operación",
    title: "No hay datos para mostrar",
    lead: message,
    rows: [{ label: "Estado", value: "Sin datos en esta sesión" }],
    status: {
      tone: "warning",
      message:
        "Vuelve a completar el flujo desde el principio. Si recargaste en otra pestaña, sessionStorage puede haberse perdido.",
    },
    actions: [
      { label: "Explorar cursos", href: "cursos.html", variant: "primary" },
      { label: "Volver al inicio", href: "index.html", variant: "tertiary" },
    ],
  });
}

/**
 * @param {Record<string, any>} lead
 */
function handleLead(lead) {
  render({
    variant: "lead",
    eyebrow: "Solicitud recibida",
    title: "¡Gracias por tu interés!",
    lead: "Hemos registrado tu solicitud ficticia. Ahora puedes seguir explorando el catálogo.",
    rows: [
      { label: "Curso de interés", value: lead.course_name || "—" },
      { label: "Referencia del lead", value: String(lead.lead_id) },
      { label: "Email", value: lead.user?.email || "—" },
    ],
    nextSteps: [
      {
        title: "Revisa el plan de estudios",
        text: "Entra en la ficha del curso y descarga el PDF de demostración.",
      },
      {
        title: "Añade el curso al carrito",
        text: "Abre la ficha del curso y añádelo a tu matrícula cuando quieras.",
      },
      {
        title: "Explora más cursos",
        text: "El catálogo está abierto para que sigas comparando programas.",
      },
    ],
    actions: [
      { label: "Explorar cursos", href: "cursos.html", variant: "primary" },
      { label: "Volver al inicio", href: "index.html", variant: "tertiary" },
    ],
  });
}

/**
 * @param {Record<string, any>} signup
 */
function handleSignup(signup) {
  render({
    variant: "signup",
    eyebrow: "Cuenta creada",
    title: "Ya formas parte de la demo",
    lead: "Tu cuenta ficticia está activa en este navegador. Puedes seguir explorando o matricularte en un curso.",
    rows: [
      { label: "Email", value: signup.user?.email || "—" },
      { label: "Referencia de registro", value: String(signup.signup_id) },
      { label: "Método", value: "Email" },
    ],
    nextSteps: [
      {
        title: "Añade tu primer curso",
        text: "El carrito y la sesión se guardan en localStorage para que puedas continuar donde lo dejaste.",
      },
      {
        title: "Solicita información",
        text: "Si dudas entre programas, el formulario de contacto sigue disponible.",
      },
      {
        title: "Inicia sesión cuando quieras",
        text: "Tu cuenta de demostración te espera en la página de acceso.",
      },
    ],
    actions: [
      { label: "Ver cursos", href: "cursos.html", variant: "primary" },
      { label: "Iniciar sesión", href: "login.html", variant: "tertiary" },
    ],
  });
}

/**
 * @param {Record<string, any>} order
 */
function handlePurchase(order) {
  const transactionId = String(order.transaction_id);
  const itemNames = Array.isArray(order.items)
    ? order.items.map((item) => item.name).join(", ")
    : "—";

  render({
    variant: "purchase",
    eyebrow: "Matrícula completada",
    title: "¡Bienvenido a Cursos TCK!",
    lead: "Tu matrícula ficticia está confirmada. No se ha realizado ningún cargo: esta demo permite recorrer el flujo de compra de principio a fin.",
    rows: [
      { label: "Referencia", value: transactionId },
      { label: "Cursos", value: itemNames },
      {
        label: "Método de pago",
        value: PAYMENT_LABELS[order.payment_type] || order.payment_type || "—",
      },
      {
        label: "Total",
        value: formatCurrency(order.value || 0, { decimals: 2 }),
      },
      {
        label: "Impuestos incluidos",
        value: formatCurrency(order.tax || 0, { decimals: 2 }),
      },
      { label: "Cupón", value: order.coupon || "—" },
      {
        label: "Fecha",
        value: formatDate(order.created_at || new Date(), {
          options: { day: "numeric", month: "long", year: "numeric" },
        }),
      },
    ],
    nextSteps: [
      {
        title: "Descarga tu plan de estudios",
        text: "Entra en la ficha del curso y usa el enlace de descarga.",
      },
      {
        title: "Revisa tu matrícula",
        text: "Puedes consultar los datos de la operación en este resumen.",
      },
      {
        title: "Explora más cursos",
        text: "El catálogo sigue disponible para ampliar tu formación.",
      },
    ],
    actions: [
      { label: "Explorar más cursos", href: "cursos.html", variant: "primary" },
      { label: "Ir a mi cuenta", href: "login.html", variant: "tertiary" },
    ],
  });
}

/**
 * Punto de entrada de la página.
 */
function init() {
  if (!root) return;

  const type = getParam("type") || "generic";
  const id =
    getParam("id") ||
    getParam("lead_id") ||
    getParam("signup_id") ||
    getParam("transaction_id");

  if (type === "lead") {
    const lead = getLead(id);
    if (!lead) {
      renderMissing("No encontramos los datos del lead en esta sesión.");
      return;
    }
    handleLead(lead);
    document.title = "Solicitud recibida · Cursos TCK";
    return;
  }

  if (type === "signup") {
    const signup = getSignup(id);
    if (!signup) {
      renderMissing("No encontramos los datos del registro en esta sesión.");
      return;
    }
    handleSignup(signup);
    document.title = "Cuenta creada · Cursos TCK";
    return;
  }

  if (type === "purchase") {
    const order = getOrder(id);
    if (!order) {
      renderMissing("No encontramos los datos de la compra en esta sesión.");
      return;
    }
    handlePurchase(order);
    document.title = "Matrícula completada · Cursos TCK";
    return;
  }

  render({
    variant: "generic",
    eyebrow: "Gracias",
    title: "Gracias por pasarte por TCK",
    lead: "Esta página recibe los flujos de lead, registro y compra. Si has llegado sin un tipo válido, vuelve al catálogo para empezar.",
    rows: [{ label: "Estado", value: "Sin operación asociada" }],
    actions: [
      { label: "Explorar cursos", href: "cursos.html", variant: "primary" },
      { label: "Volver al inicio", href: "index.html", variant: "tertiary" },
    ],
  });
}

init();
