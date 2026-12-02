/**
 * Home: categorías y cursos destacados.
 */
import { COURSES, getFeaturedCourses } from "../data/courses.js";
import { getAreas } from "../services/catalog.js";
import { renderCourseCards } from "../components/courseCard.js";
import { icon } from "../components/icons.js";
import { $, el } from "../utils/dom.js";

/**
 * Renderiza las tarjetas de área.
 */
function renderCategories() {
  const container = $("#home-categories");
  if (!container) return;

  const areas = getAreas(COURSES);

  areas.forEach((area) => {
    container.append(
      el(
        "a",
        {
          class: "category-card",
          attrs: { href: `cursos.html?area=${area.value}` },
        },
        [
          el("span", {
            class: "icon-shape icon-shape--lg",
            html: icon(area.icon || "graduation", { size: 26 }),
          }),
          el("h3", { class: "category-card__title", text: area.label }),
          el("span", { class: "category-card__meta" }, [
            el("span", {
              text: `${area.count} ${area.count === 1 ? "curso" : "cursos"}`,
            }),
            el("span", { html: icon("arrow-right", { size: 16 }) }),
          ]),
        ],
      ),
    );
  });
}

/**
 * Renderiza los cursos destacados.
 */
function renderFeatured() {
  const container = $("#home-featured");
  if (!container) return;

  renderCourseCards(container, getFeaturedCourses(4));
}

renderCategories();
renderFeatured();
