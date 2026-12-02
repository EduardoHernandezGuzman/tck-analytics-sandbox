/**
 * Detalle de curso: render desde datos, ecommerce y acciones de contacto.
 */
import { CONTACT, SITE } from "../config/site.config.js";
import { EVENTS } from "../config/events.schema.js";
import {
  viewItemEcommerce,
  listEcommerce,
  toGa4Item,
} from "../analytics/ecommerce.js";
import {
  trackEcommerce,
  trackFileDownload,
} from "../analytics/tracker.js";
import { addToCart } from "../services/cart.js";
import {
  getCourseBySlug,
  getRelatedCourses,
} from "../data/courses.js";
import { initAccordion } from "../components/accordion.js";
import {
  buildListItems,
  renderCourseCards,
} from "../components/courseCard.js";
import { courseArt } from "../components/courseArt.js";
import { icon } from "../components/icons.js";
import { showToast } from "../components/toast.js";
import { clear, el } from "../utils/dom.js";
import {
  formatCurrency,
  formatDate,
  initials,
} from "../utils/format.js";
import { getParam } from "../utils/url.js";
import { waitForMain } from "../utils/boot.js";

await waitForMain();

const RELATED_LIST_ID = "related_courses";
const RELATED_LIST_NAME = "Cursos relacionados";

/**
 * @param {string} text
 * @param {string} href
 * @param {string} location
 * @returns {HTMLElement}
 */
function breadcrumbLink(text, href, location) {
  return el("a", {
    text,
    attrs: {
      href,
      "data-track": EVENTS.MENU_CLICK,
      "data-track-link-text": text,
      "data-track-menu-location": location,
    },
  });
}

/**
 * @param {string} iconName
 * @param {string} label
 * @param {string} value
 * @returns {HTMLElement}
 */
function fact(iconName, label, value) {
  return el("div", { class: "course-fact" }, [
    el("span", { html: icon(iconName, { size: 18 }) }),
    el("div", {}, [
      el("span", { class: "course-fact__label", text: label }),
      el("span", { class: "course-fact__value", text: value }),
    ]),
  ]);
}

/**
 * @param {string} text
 * @returns {HTMLElement}
 */
function guarantee(text) {
  return el("div", { class: "course-purchase__guarantee" }, [
    el("span", { html: icon("check", { size: 15 }) }),
    el("span", { text }),
  ]);
}

/**
 * @param {Record<string, any>} course
 * @returns {HTMLElement}
 */
function buildBreadcrumbs(course) {
  const nav = document.getElementById("course-breadcrumbs");
  if (!nav) return el("span");

  clear(nav);
  nav.append(
    breadcrumbLink("Inicio", "index.html", "course_breadcrumbs"),
    el("span", { class: "breadcrumbs__sep", text: "/", attrs: { "aria-hidden": "true" } }),
    breadcrumbLink("Cursos", "cursos.html", "course_breadcrumbs"),
    el("span", { class: "breadcrumbs__sep", text: "/", attrs: { "aria-hidden": "true" } }),
    breadcrumbLink(
      course.area,
      `cursos.html?area=${course.areaSlug}`,
      "course_breadcrumbs",
    ),
    el("span", { class: "breadcrumbs__sep", text: "/", attrs: { "aria-hidden": "true" } }),
    el("span", { text: course.name, attrs: { "aria-current": "page" } }),
  );

  return nav;
}

/**
 * @param {Record<string, any>} course
 * @returns {HTMLElement}
 */
function buildPurchaseCard(course) {
  const addButton = el("button", {
    class: "btn btn--primary btn--lg btn--block",
    attrs: { type: "button", id: "course-add-to-cart" },
    html: `${icon("cart", { size: 18 })}<span>Añadir al carrito</span>`,
  });

  const planLink = el("a", {
    class: "btn btn--tertiary btn--block",
    attrs: {
      href: "assets/docs/plan-de-estudios.pdf",
      download: "plan-de-estudios-cursos-tck.pdf",
      id: "course-plan-download",
    },
    html: `${icon("download", { size: 16 })}<span>Plan de estudios (PDF)</span>`,
  });

  const leadLink = el("a", {
    class: "btn btn--secondary btn--block",
    attrs: {
      href: `solicitar-informacion.html?course=${encodeURIComponent(course.slug)}`,
      "data-track": EVENTS.CTA_CLICK,
      "data-track-cta-text": "Solicitar información",
      "data-track-cta-location": "course_purchase",
      "data-track-cta-type": "lead",
    },
    html: `${icon("mail", { size: 18 })}<span>Solicitar información</span>`,
  });

  const card = el("aside", { class: "course-purchase", attrs: { "aria-label": "Matrícula y precio" } }, [
    el("div", { class: "course-purchase__price" }, [
      el("strong", { text: formatCurrency(course.price) }),
      el("span", { text: "IVA incluido" }),
    ]),
    el("p", {
      class: "course-purchase__meta",
      text: `Edición ${course.edition} · Inicio ${formatDate(course.startDate, {
        options: { day: "numeric", month: "long", year: "numeric" },
      })}`,
    }),
    el("div", { class: "course-purchase__seats" }, [
      el("span", { html: icon("users", { size: 16 }) }),
      el("span", { text: `Máximo ${course.seats} plazas · grupos reducidos` }),
    ]),
    el("div", { class: "course-purchase__actions" }, [addButton, leadLink]),
    el("div", { class: "course-purchase__actions" }, [planLink]),
    el("div", { class: "course-purchase__guarantees" }, [
      guarantee("Acceso a las grabaciones durante 12 meses."),
      guarantee("Certificado digital al completar el programa."),
      guarantee("Cancelación gratuita hasta 14 días antes del inicio."),
    ]),
  ]);

  addButton.addEventListener("click", () => {
    const result = addToCart(course.id, 1);

    if (!result.ok) {
      showToast("Has alcanzado el máximo de 5 plazas por curso en esta demo.", {
        title: "No se pudo añadir",
        type: "error",
      });
      return;
    }

    const item = toGa4Item(course, { quantity: 1 });
    trackEcommerce(EVENTS.ADD_TO_CART, {
      currency: SITE.currency,
      value: course.price,
      items: [item],
    });

    showToast(`${course.name} se añadió a tu carrito.`, {
      title: "Añadido al carrito",
      type: "success",
    });
  });

  planLink.addEventListener("click", () => {
    trackFileDownload({
      fileName: "plan-de-estudios.pdf",
      fileExtension: "pdf",
      linkText: "Plan de estudios (PDF)",
      courseId: course.id,
    });
  });

  return card;
}

/**
 * @param {Record<string, any>} course
 * @returns {HTMLElement}
 */
function buildHero(course) {
  const rating = el("span", { class: "rating" }, [
    el("span", { class: "rating__stars", html: icon("star", { size: 14 }) }),
    el("span", { class: "rating__value", text: String(course.rating).replace(".", ",") }),
    el("span", { class: "rating__count", text: `(${course.reviews} valoraciones)` }),
  ]);

  const header = el("div", { class: "course-header" }, [
    el("div", { class: "course-header__badges" }, [
      el("span", { class: "badge badge--brand badge--lg", text: course.area }),
      el("span", { class: "badge badge--neutral badge--lg", text: course.modalityLabel }),
      el("span", { class: "badge badge--outline badge--lg", text: course.levelLabel }),
      course.badge
        ? el("span", { class: "badge badge--dark badge--lg", text: course.badge })
        : null,
    ]),
    el("h1", { text: course.name }),
    el("p", { class: "course-header__summary", text: course.summary }),
    el("div", { class: "cluster" }, [
      rating,
      el("span", { class: "text-small text-muted", text: `Código ${course.id}` }),
    ]),
    el("div", { class: "course-facts" }, [
      fact("clock", "Duración", `${course.durationHours} horas`),
      fact("calendar", "Inicio", course.edition),
      fact("map-pin", "Dónde", course.location),
      fact("award", "Nivel", course.levelLabel),
    ]),
  ]);

  return el("section", { class: "course-hero" }, [
    el("div", { class: "container" }, [
      el("div", { class: "course-hero__grid" }, [
        el("div", {}, [
          el("div", {
            class: "course-cover",
            html: courseArt(course),
          }),
          header,
        ]),
        buildPurchaseCard(course),
      ]),
    ]),
  ]);
}

/**
 * @param {Record<string, any>} course
 * @returns {HTMLElement}
 */
function buildSyllabus(course) {
  const accordion = el("div", { class: "accordion" });

  course.syllabus.forEach((module, index) => {
    const triggerId = `syllabus-trigger-${index + 1}`;
    const panelId = `syllabus-panel-${index + 1}`;

    const trigger = el(
      "button",
      {
        class: "accordion__trigger",
        attrs: {
          type: "button",
          id: triggerId,
          "data-accordion-trigger": "true",
          "aria-controls": panelId,
        },
      },
      [
        el("span", {
          text: `${index + 1}. ${module.title}`,
        }),
        el("span", { html: icon("chevron-down", { size: 16 }) }),
      ],
    );

    const topics = el(
      "ul",
      {},
      module.topics.map((topic) => el("li", { text: topic })),
    );

    const panel = el(
      "div",
      {
        class: "accordion__panel",
        attrs: {
          id: panelId,
          role: "region",
          "aria-labelledby": triggerId,
        },
      },
      [topics],
    );

    accordion.append(
      el("div", { class: "accordion__item" }, [trigger, panel]),
    );
  });

  return accordion;
}

/**
 * @param {Record<string, any>} course
 * @returns {HTMLElement}
 */
function buildMainContent(course) {
  const syllabus = buildSyllabus(course);

  const content = el("div", { class: "course-main" }, [
    el("section", { class: "course-section" }, [
      el("h2", { text: "Sobre este curso" }),
      el("p", { text: course.description }),
    ]),
    el("section", { class: "course-section" }, [
      el("h2", { text: "Qué vas a conseguir" }),
      el(
        "div",
        { class: "outcomes" },
        course.outcomes.map((outcome) =>
          el("p", { class: "outcome" }, [
            el("span", { html: icon("check", { size: 16 }) }),
            el("span", { text: outcome }),
          ]),
        ),
      ),
    ]),
    el("section", { class: "course-section" }, [
      el("h2", { text: "Temario" }),
      el("p", {
        class: "text-small text-muted",
        text: `${course.syllabus.length} módulos · ${course.durationHours} horas de formación práctica.`,
      }),
      syllabus,
    ]),
    el("section", { class: "course-section" }, [
      el("h2", { text: "Tu mentor" }),
      el("div", { class: "instructor" }, [
        el("span", {
          class: "avatar avatar--xl",
          text: initials(course.instructor.split(" ")[0], course.instructor.split(" ")[1] || ""),
          attrs: { "aria-hidden": "true" },
        }),
        el("div", { class: "instructor__info" }, [
          el("h3", { class: "instructor__name", text: course.instructor }),
          el("p", { class: "instructor__role", text: course.instructorRole }),
          el("p", { text: course.instructorBio }),
        ]),
      ]),
    ]),
  ]);

  return content;
}

/**
 * @param {Record<string, any>} course
 * @returns {HTMLElement}
 */
function buildAside(course) {
  const whatsapp = el("a", {
    class: "contact-link",
    attrs: {
      href: CONTACT.whatsappHref,
      target: "_blank",
      rel: "noopener noreferrer",
      "data-track": EVENTS.CONTACT_CLICK,
      "data-track-contact-method": "whatsapp",
      "data-track-link-text": "WhatsApp",
    },
    html: `${icon("whatsapp", { size: 18 })}<span>WhatsApp</span><span class="contact-link__hint">Respuesta rápida</span>`,
  });

  const phone = el("a", {
    class: "contact-link",
    attrs: {
      href: CONTACT.phoneHref,
      "data-track": EVENTS.CONTACT_CLICK,
      "data-track-contact-method": "telefono",
      "data-track-link-text": "Teléfono",
    },
    html: `${icon("phone", { size: 18 })}<span>Teléfono</span><span class="contact-link__hint">${CONTACT.phoneLabel}</span>`,
  });

  const email = el("a", {
    class: "contact-link",
    attrs: {
      href: CONTACT.emailHref,
      "data-track": EVENTS.CONTACT_CLICK,
      "data-track-contact-method": "email",
      "data-track-link-text": "Email",
    },
    html: `${icon("mail", { size: 18 })}<span>Email</span><span class="contact-link__hint">24 h laborables</span>`,
  });

  return el("aside", { class: "course-aside" }, [
    el("div", { class: "card" }, [
      el("h3", { text: "¿Te ayudamos a decidir?" }),
      el("p", {
        class: "text-small",
        text: "Escríbenos y te contamos si este curso encaja con tu perfil y tus objetivos.",
      }),
      el("div", { class: "contact-list" }, [whatsapp, phone, email]),
    ]),
    el("div", { class: "card" }, [
      el("h3", { text: "Este curso incluye" }),
      el("ul", { class: "benefit-list" }, [
        el("li", {}, [el("span", { html: icon("check-circle", { size: 16 }) }), "Clases en directo y grabadas."]),
        el("li", {}, [el("span", { html: icon("check-circle", { size: 16 }) }), "Materiales y plantillas descargables."]),
        el("li", {}, [el("span", { html: icon("check-circle", { size: 16 }) }), "Proyecto final revisado por el mentor."]),
        el("li", {}, [el("span", { html: icon("check-circle", { size: 16 }) }), "Certificado digital de finalización."]),
      ]),
    ]),
    el("div", { class: "card" }, [
      el("h3", { text: "Financiación simulada" }),
      el("p", {
        class: "text-small",
        text: "En esta demo puedes fraccionar el pago en 3 cuotas sin intereses. No se procesa ningún cargo real.",
      }),
    ]),
  ]);
}

/**
 * @param {Record<string, any>} course
 */
function renderCourse(course) {
  const root = document.getElementById("course-root");
  if (!root) return;

  clear(root);

  const layout = el("div", { class: "container" }, [
    el("div", { class: "course-layout" }, [
      buildMainContent(course),
      buildAside(course),
    ]),
  ]);

  root.append(buildHero(course), layout);

  const accordion = root.querySelector(".accordion");
  if (accordion) {
    initAccordion(accordion, { defaultOpen: 0 });
  }

  document.title = `${course.name} · Cursos TCK`;
  buildBreadcrumbs(course);

  trackEcommerce(EVENTS.VIEW_ITEM, viewItemEcommerce(course));

  const related = getRelatedCourses(course, 3);
  const relatedSection = document.getElementById("course-related");
  const relatedGrid = document.getElementById("related-courses");

  if (related.length > 0 && relatedGrid && relatedSection) {
    renderCourseCards(relatedGrid, related, {
      listId: RELATED_LIST_ID,
      listName: RELATED_LIST_NAME,
    });

    const items = buildListItems(related, RELATED_LIST_ID, RELATED_LIST_NAME);
    trackEcommerce(
      EVENTS.VIEW_ITEM_LIST,
      listEcommerce(items, RELATED_LIST_ID, RELATED_LIST_NAME),
    );

    relatedSection.hidden = false;
  }
}

/**
 * @param {string} slug
 */
function renderNotFound(slug) {
  const root = document.getElementById("course-root");
  if (!root) return;

  const nav = document.getElementById("course-breadcrumbs");
  if (nav) {
    clear(nav);
    nav.append(
      breadcrumbLink("Inicio", "index.html", "course_breadcrumbs"),
      el("span", { class: "breadcrumbs__sep", text: "/", attrs: { "aria-hidden": "true" } }),
      breadcrumbLink("Cursos", "cursos.html", "course_breadcrumbs"),
      el("span", { class: "breadcrumbs__sep", text: "/", attrs: { "aria-hidden": "true" } }),
      el("span", { text: "Curso no encontrado", attrs: { "aria-current": "page" } }),
    );
  }

  clear(root);
  root.append(
    el("div", { class: "container" }, [
      el("div", { class: "empty-state", attrs: { role: "alert" } }, [
        el("span", { class: "icon-shape icon-shape--danger", html: icon("x-circle", { size: 26 }) }),
        el("h1", { class: "empty-state__title", text: "No encontramos ese curso" }),
        el("p", {
          class: "empty-state__text",
          text: slug
            ? `El curso "${slug}" no existe o ha cambiado de nombre. Prueba a buscarlo en el catálogo.`
            : "El enlace no incluye un curso válido. Vuelve al catálogo y elige uno.",
        }),
        el("div", { class: "empty-state__actions" }, [
          el("a", {
            class: "btn btn--primary",
            text: "Ir al catálogo",
            attrs: {
              href: "cursos.html",
              "data-track": EVENTS.CTA_CLICK,
              "data-track-cta-text": "Ir al catálogo",
              "data-track-cta-location": "course_not_found",
              "data-track-cta-type": "primary",
            },
          }),
          el("a", {
            class: "btn btn--tertiary",
            text: "Solicitar información",
            attrs: { href: "solicitar-informacion.html" },
          }),
        ]),
      ]),
    ]),
  );

  document.title = "Curso no encontrado · Cursos TCK";
}

const slug = getParam("slug");
const course = getCourseBySlug(slug);

if (course) {
  renderCourse(course);
} else {
  renderNotFound(slug);
}
