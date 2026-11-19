/**
 * Home: categorías, cursos destacados y promociones.
 */
import { COURSES, getFeaturedCourses } from "../data/courses.js";
import { EVENTS } from "../config/events.schema.js";
import { listEcommerce } from "../analytics/ecommerce.js";
import { trackEcommerce, trackPromotion } from "../analytics/tracker.js";
import { getAreas } from "../services/catalog.js";
import { buildListItems, renderCourseCards } from "../components/courseCard.js";
import { icon } from "../components/icons.js";
import { $, el } from "../utils/dom.js";
import { waitForMain } from "../utils/boot.js";

await waitForMain();

const FEATURED_LIST_ID = "home_featured";
const FEATURED_LIST_NAME = "Cursos destacados";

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
          attrs: {
            href: `cursos.html?area=${area.value}`,
            "data-track": EVENTS.CTA_CLICK,
            "data-track-cta-text": area.label,
            "data-track-cta-location": "home_categories",
            "data-track-cta-type": "category",
          },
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
 * Renderiza los cursos destacados y publica view_item_list.
 */
function renderFeatured() {
  const container = $("#home-featured");
  if (!container) return;

  const featured = getFeaturedCourses(4);

  renderCourseCards(container, featured, {
    listId: FEATURED_LIST_ID,
    listName: FEATURED_LIST_NAME,
  });

  const items = buildListItems(featured, FEATURED_LIST_ID, FEATURED_LIST_NAME);
  trackEcommerce(
    EVENTS.VIEW_ITEM_LIST,
    listEcommerce(items, FEATURED_LIST_ID, FEATURED_LIST_NAME),
  );
}

/**
 * @param {HTMLElement} element
 * @returns {Record<string, string>}
 */
function promotionData(element) {
  return {
    promotionId: element.dataset.promotionId || "",
    promotionName: element.dataset.promotionName || "",
    creativeName: element.dataset.promotionCreative || "",
    locationId: element.dataset.promotionLocation || "",
  };
}

/**
 * view_promotion cuando el banner entra en viewport.
 */
function initPromotionViews() {
  const promotions = Array.from(document.querySelectorAll("[data-promotion-id]"));
  if (promotions.length === 0) return;

  const seen = new Set();

  /**
   * @param {Element} element
   */
  const fire = (element) => {
    if (!(element instanceof HTMLElement) || seen.has(element)) return;
    seen.add(element);
    trackPromotion(EVENTS.VIEW_PROMOTION, promotionData(element));
  };

  if (!("IntersectionObserver" in window)) {
    promotions.forEach(fire);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          fire(entry.target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 },
  );

  promotions.forEach((promotion) => observer.observe(promotion));
}

/**
 * select_promotion al hacer clic en el CTA del banner.
 */
function initPromotionSelection() {
  document.querySelectorAll("[data-promo-link]").forEach((link) => {
    link.addEventListener("click", () => {
      const banner = link.closest("[data-promotion-id]");
      if (banner instanceof HTMLElement) {
        trackPromotion(EVENTS.SELECT_PROMOTION, promotionData(banner));
      }
    });
  });
}

renderCategories();
renderFeatured();
initPromotionViews();
initPromotionSelection();
