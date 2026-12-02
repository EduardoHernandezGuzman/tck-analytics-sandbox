/**
 * Tarjeta de curso reutilizable en home, catálogo y relacionados.
 */
import { SITE } from "../config/site.config.js";
import { EVENTS } from "../config/events.schema.js";
import { selectItemEcommerce, toGa4Item } from "../analytics/ecommerce.js";
import { trackEcommerce } from "../analytics/tracker.js";
import { addToCart } from "../services/cart.js";
import { formatCurrency, formatNumber } from "../utils/format.js";
import { clear, el } from "../utils/dom.js";
import { icon } from "./icons.js";
import { courseArt } from "./courseArt.js";
import { showToast } from "./toast.js";

/**
 * @param {Record<string, any>} course
 * @returns {HTMLElement}
 */
function ratingNode(course) {
  return el("div", { class: "course-card__rating" }, [
    el("span", { class: "rating" }, [
      el("span", { class: "rating__stars", html: icon("star", { size: 13 }) }),
      el("span", { class: "rating__value", text: String(course.rating).replace(".", ",") }),
      el("span", {
        class: "rating__count",
        text: `(${formatNumber(course.reviews)})`,
      }),
    ]),
  ]);
}

/**
 * @param {Record<string, any>} course
 * @param {{
 *   index?: number,
 *   listId?: string,
 *   listName?: string,
 *   showQuickAdd?: boolean
 * }} [options]
 * @returns {HTMLElement}
 */
function renderCourseCard(course, options = {}) {
  const {
    index = 0,
    listId = "course_list",
    listName = "Listado de cursos",
    showQuickAdd = true,
  } = options;

  const href = `curso.html?slug=${encodeURIComponent(course.slug)}`;
  const badge = course.badge || (course.seats <= 8 ? "Plazas limitadas" : "");

  const mediaLink = el(
    "a",
    {
      class: "course-card__media",
      attrs: {
        href,
        "aria-label": `Ver el curso ${course.name}`,
        tabindex: "-1",
      },
      html: courseArt(course),
    },
  );

  if (badge) {
    mediaLink.append(
      el("span", {
        class: "badge badge--dark course-card__badge",
        text: badge,
      }),
    );
  }

  const titleLink = el("a", {
    text: course.name,
    attrs: { href },
  });

  const quickAdd = el(
    "button",
    {
      class: "btn btn--ghost btn--sm course-card__quick-add",
      attrs: {
        type: "button",
        "aria-label": `Añadir ${course.name} al carrito`,
      },
    },
    [el("span", { html: icon("plus", { size: 14 }) }), "Añadir"],
  );

  const card = el("article", {
    class: "course-card card",
    attrs: { "data-course-id": course.id },
  });

  card.append(
    mediaLink,
    el("div", { class: "course-card__body" }, [
      el("div", { class: "course-card__eyebrow" }, [
        el("span", { class: "badge badge--brand", text: course.area }),
        el("span", {
          text: `${course.modalityLabel} · ${course.levelLabel}`,
        }),
      ]),
      el("h3", { class: "course-card__title" }, [titleLink]),
      el("p", { class: "course-card__summary", text: course.summary }),
      el("ul", { class: "course-card__meta" }, [
        el("li", { html: `${icon("clock", { size: 14 })}` }, [
          el("span", { text: `${course.durationHours} h` }),
        ]),
        el("li", { html: `${icon("calendar", { size: 14 })}` }, [
          el("span", { text: course.edition }),
        ]),
        el("li", { html: `${icon("map-pin", { size: 14 })}` }, [
          el("span", { text: course.location }),
        ]),
      ]),
      ratingNode(course),
      el("div", { class: "course-card__price-row" }, [
        el("p", { class: "course-card__price" }, [
          el("strong", { text: formatCurrency(course.price) }),
          el("span", { text: "IVA incl." }),
        ]),
        el("div", { class: "course-card__actions" }, [
          showQuickAdd ? quickAdd : null,
          el("a", {
            class: "btn btn--secondary btn--sm",
            text: "Ver curso",
            attrs: { href },
          }),
        ]),
      ]),
    ]),
  );

  const trackSelection = () => {
    const item = toGa4Item(course, { index, listId, listName });
    trackEcommerce(EVENTS.SELECT_ITEM, selectItemEcommerce(item, listId, listName));
  };

  card.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (target.closest("a")) {
      trackSelection();
    }
  });

  quickAdd.addEventListener("click", (event) => {
    event.preventDefault();
    event.stopPropagation();

    const result = addToCart(course.id, 1);

    if (!result.ok) {
      showToast("Has alcanzado el máximo de 5 plazas por curso en esta demo.", {
        title: "No se pudo añadir",
        type: "error",
      });
      return;
    }

    const item = toGa4Item(course, { index, listId, listName, quantity: 1 });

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

  return card;
}

/**
 * Renderiza un grid de tarjetas.
 * @param {HTMLElement} container
 * @param {Record<string, any>[]} courses
 * @param {{ listId?: string, listName?: string, showQuickAdd?: boolean, emptyMessage?: string }} [options]
 */
export function renderCourseCards(container, courses, options = {}) {
  const {
    listId = "course_list",
    listName = "Listado de cursos",
    showQuickAdd = true,
  } = options;

  clear(container);

  courses.forEach((course, index) => {
    container.append(
      renderCourseCard(course, {
        index,
        listId,
        listName,
        showQuickAdd,
      }),
    );
  });
}

/**
 * @param {Record<string, any>[]} courses
 * @param {string} listId
 * @param {string} listName
 * @returns {Record<string, any>[]}
 */
export function buildListItems(courses, listId, listName) {
  return courses.map((course, index) =>
    toGa4Item(course, { index, listId, listName }),
  );
}

