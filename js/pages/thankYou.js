/**
 * Página de gracias: publica generate_lead, sign_up o purchase una sola vez
 * por identificador dentro de la sesión.
 */
import {
  trackLead,
  trackPurchase,
  trackSignUp,
} from "../analytics/tracker.js";
import { EVENTS } from "../config/events.schema.js";
import { getCourseById } from "../data/courses.js";
import {
  getLead,
  getOrder,
  getSignup,
  hasConversionFired,
  markConversionFired,
} from "../services/conversions.js";
import { icon } from "../components/icons.js";
import { clear, el } from "../utils/dom.js";
import { formatCurrency, formatDate } from "../utils/format.js";
import { getParam } from "../utils/url.js";
import { waitForMain } from "../utils/boot.js";

await waitForMain();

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
      attrs: {
        href: action.href,
        "data-track": EVENTS.CTA_CLICK,
        "data-track-cta-text": action.label,
        "data-track-cta-location": "thank_you",
        "data-track-cta-type": action.variant,
      },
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
    el("p", { class: "thanks__demo" }, [
      el("span", { html: iconMarkup("info") }),
      el("span", {
        text: "Los eventos de esta página se publican en el dataLayer. Activa ?debug=1 para verlos.",
      }),
    ]),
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
 * @returns {Promise<void>}
 */
async function handleLead(lead) {
  const leadId = String(lead.lead_id);
  const fired = hasConversionFired("lead", leadId);
  let status;

  if (!fired) {
    const course =
      getCourseById(lead.course_id) || {
        id: lead.course_id,
        name: lead.course_name,
        area: lead.course_area,
      };

    try {
      const result = await trackLead({
        leadId,
        leadType: lead.lead_type || "information_request",
        course,
        value: lead.value,
        user: lead.user || {},
        marketingConsent: lead.marketing_consent,
        attribution: lead.attribution,
      });

      if (result.length > 0) {
        markConversionFired("lead", leadId);
        status = {
          tone: "success",
          message: "Conversión generate_lead registrada en el dataLayer.",
        };
      } else {
        status = {
          tone: "warning",
          message: "No se pudo registrar generate_lead. Revisa la consola.",
        };
      }
    } catch {
      status = {
        tone: "warning",
        message: "No se pudo registrar generate_lead. Revisa la consola.",
      };
    }
  } else {
    status = {
      tone: "info",
      message:
        "Esta conversión ya se había registrado en esta sesión. No se ha duplicado.",
    };
  }

  render({
    variant: "lead",
    eyebrow: "Solicitud recibida",
    title: "¡Gracias por tu interés!",
    lead: "Hemos registrado tu solicitud ficticia. Ahora puedes seguir explorando el catálogo o practicar el flujo de compra.",
    rows: [
      { label: "Curso de interés", value: lead.course_name || "—" },
      { label: "Referencia del lead", value: leadId },
      {
        label: "Email",
        value: lead.user?.email || "—",
      },
      {
        label: "Valor estimado",
        value: formatCurrency(lead.value || 0, { decimals: 2 }),
      },
    ],
    status,
    nextSteps: [
      {
        title: "Revisa el plan de estudios",
        text: "En una demo real recibirías el PDF por email. Aquí puedes descargarlo desde la ficha del curso.",
      },
      {
        title: "Añade el curso al carrito",
        text: "Comprueba cómo cambian los eventos de ecommerce al añadir y quitar productos.",
      },
      {
        title: "Prueba la atribución",
        text: "Los UTMs y click IDs se guardan en sessionStorage y viajan con la conversión.",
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
 * @returns {Promise<void>}
 */
async function handleSignup(signup) {
  const signupId = String(signup.signup_id);
  const fired = hasConversionFired("signup", signupId);
  let status;

  if (!fired) {
    try {
      const result = await trackSignUp({
        signupId,
        method: signup.method || "email",
        user: signup.user || {},
        value: signup.value,
        marketingConsent: signup.marketing_consent,
        attribution: signup.attribution,
      });

      if (result.length > 0) {
        markConversionFired("signup", signupId);
        status = {
          tone: "success",
          message: "Conversión sign_up registrada en el dataLayer.",
        };
      } else {
        status = {
          tone: "warning",
          message: "No se pudo registrar sign_up. Revisa la consola.",
        };
      }
    } catch {
      status = {
        tone: "warning",
        message: "No se pudo registrar sign_up. Revisa la consola.",
      };
    }
  } else {
    status = {
      tone: "info",
      message:
        "Esta conversión ya se había registrado en esta sesión. No se ha duplicado.",
    };
  }

  render({
    variant: "signup",
    eyebrow: "Cuenta creada",
    title: "Ya formas parte de la demo",
    lead: "Tu cuenta ficticia está activa en este navegador. Puedes seguir explorando o matricularte en un curso.",
    rows: [
      { label: "Email", value: signup.user?.email || "—" },
      { label: "Referencia de registro", value: signupId },
      { label: "Método", value: "Email" },
      {
        label: "Valor estimado",
        value: formatCurrency(signup.value || 0, { decimals: 2 }),
      },
    ],
    status,
    nextSteps: [
      {
        title: "Añade tu primer curso",
        text: "El carrito y la sesión se guardan en localStorage para que puedas continuar donde lo dejaste.",
      },
      {
        title: "Solicita información",
        text: "Prueba el formulario de lead y compara los eventos de captación con los de registro.",
      },
      {
        title: "Activa el modo debug",
        text: "Añade ?debug=1 a la URL actual y observa los pushes sin configurar GTM.",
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
 * @returns {Promise<void>}
 */
async function handlePurchase(order) {
  const transactionId = String(order.transaction_id);
  const fired = hasConversionFired("purchase", transactionId);
  let status;

  if (!fired) {
    try {
      const result = await trackPurchase({
        transactionId,
        value: order.value,
        tax: order.tax,
        items: order.items,
        coupon: order.coupon,
        paymentType: order.payment_type,
        user: order.user || {},
        attribution: order.attribution,
      });

      if (result.length > 0) {
        markConversionFired("purchase", transactionId);
        status = {
          tone: "success",
          message: "Conversión purchase registrada en el dataLayer.",
        };
      } else {
        status = {
          tone: "warning",
          message: "No se pudo registrar purchase. Revisa la consola.",
        };
      }
    } catch {
      status = {
        tone: "warning",
        message: "No se pudo registrar purchase. Revisa la consola.",
      };
    }
  } else {
    status = {
      tone: "info",
      message:
        "Esta compra ya se había registrado en esta sesión. No se ha duplicado.",
    };
  }

  const itemNames = Array.isArray(order.items)
    ? order.items.map((item) => item.item_name).join(", ")
    : "—";

  render({
    variant: "purchase",
    eyebrow: "Matrícula completada",
    title: "¡Bienvenido a Cursos TCK!",
    lead: "Tu matrícula ficticia está confirmada. No se ha realizado ningún cargo: este flujo existe para practicar el ecommerce de GA4 y Google Ads.",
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
    status,
    nextSteps: [
      {
        title: "Descarga tu plan de estudios",
        text: "Entra en la ficha del curso y usa el enlace de descarga para probar file_download.",
      },
      {
        title: "Comprueba la deduplicación",
        text: "Recarga esta página: purchase no se volverá a publicar dentro de la misma sesión.",
      },
      {
        title: "Reinicia la demo",
        text: "El botón del footer borra el carrito, la sesión y los flags para repetir el flujo.",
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
async function init() {
  if (!root) return;

  const type = getParam("type") || "generic";
  const id = getParam("id") || getParam("lead_id") || getParam("signup_id") || getParam("transaction_id");

  if (type === "lead") {
    const lead = getLead(id);
    if (!lead) {
      renderMissing("No encontramos los datos del lead en esta sesión.");
      return;
    }
    await handleLead(lead);
    document.title = "Solicitud recibida · Cursos TCK";
    return;
  }

  if (type === "signup") {
    const signup = getSignup(id);
    if (!signup) {
      renderMissing("No encontramos los datos del registro en esta sesión.");
      return;
    }
    await handleSignup(signup);
    document.title = "Cuenta creada · Cursos TCK";
    return;
  }

  if (type === "purchase") {
    const order = getOrder(id);
    if (!order) {
      renderMissing("No encontramos los datos de la compra en esta sesión.");
      return;
    }
    await handlePurchase(order);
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
