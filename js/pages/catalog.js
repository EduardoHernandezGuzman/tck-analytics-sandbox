/**
 * Catálogo: búsqueda, filtros, ordenación y eventos de analítica.
 */
import {
  AREAS,
  COURSES,
  LEVELS,
  MODALITIES,
} from "../data/courses.js";
import {
  PRICE_BUCKETS,
  countFilterValues,
  filterCourses,
} from "../services/catalog.js";
import { listEcommerce } from "../analytics/ecommerce.js";
import { EVENTS } from "../config/events.schema.js";
import {
  trackEcommerce,
  trackFilter,
  trackSearch,
} from "../analytics/tracker.js";
import {
  buildListItems,
  renderCourseCards,
} from "../components/courseCard.js";
import { icon } from "../components/icons.js";
import { $, clear, debounce, el } from "../utils/dom.js";
import { getParam, replaceQuery } from "../utils/url.js";
import { waitForMain } from "../utils/boot.js";

await waitForMain();

const LIST_ID = "catalog_results";
const LIST_NAME = "Catálogo de cursos";

const state = {
  query: (getParam("q") || "").trim(),
  area: getParam("area") || "all",
  modalities: (getParam("modality") || "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value in MODALITIES),
  levels: (getParam("level") || "")
    .split(",")
    .map((value) => value.trim())
    .filter((value) => value in LEVELS),
  price: getParam("price") || "all",
  sort: getParam("sort") || "featured",
};

const validAreas = new Set(["all", ...AREAS.map((area) => area.slug)]);
const validPrices = new Set(PRICE_BUCKETS.map((bucket) => bucket.value));
const validSorts = new Set(["featured", "price-asc", "price-desc", "rating", "duration-asc"]);

if (!validAreas.has(state.area)) state.area = "all";
if (!validPrices.has(state.price)) state.price = "all";
if (!validSorts.has(state.sort)) state.sort = "featured";

let lastTrackedSearch = { term: "", at: 0 };

const filtersPanel = $("#catalog-filters");
const filterToggle = $("#filter-toggle");
const searchForm = $("#catalog-search");
const searchInput = $("#catalog-query");
const sortSelect = $("#catalog-sort");
const grid = $("#catalog-grid");
const emptyState = $("#catalog-empty");
const loading = $("#catalog-loading");
const countLabel = $("#results-count");
const activeFilters = $("#active-filters");
const desktopFilters = window.matchMedia("(min-width: 1024px)");

/**
 * @param {string} value
 * @returns {string}
 */
function safeId(value) {
  return String(value).replace(/[^a-z0-9-]/gi, "-").toLowerCase();
}

/**
 * @param {string} type
 * @param {string} label
 * @param {string} value
 * @param {boolean} checked
 * @param {string} count
 * @returns {HTMLElement}
 */
function checkboxRow(type, label, value, checked, count) {
  const id = `filter-${type}-${safeId(value)}`;
  const input = el("input", {
    attrs: {
      type: "checkbox",
      id,
      name: type,
      value,
      ...(checked ? { checked: "checked" } : {}),
    },
  });

  return el("label", { class: "filter-option", attrs: { for: id } }, [
    input,
    el("span", { text: label }),
    el("span", { class: "filter-option__count", text: String(count) }),
  ]);
}

/**
 * @param {string} type
 * @param {string} label
 * @param {string} value
 * @param {boolean} checked
 * @param {string} count
 * @returns {HTMLElement}
 */
function radioRow(type, label, value, checked, count) {
  const id = `filter-${type}-${safeId(value)}`;
  const input = el("input", {
    attrs: {
      type: "radio",
      id,
      name: type,
      value,
      ...(checked ? { checked: "checked" } : {}),
    },
  });

  return el("label", { class: "filter-option", attrs: { for: id } }, [
    input,
    el("span", { text: label }),
    el("span", { class: "filter-option__count", text: String(count) }),
  ]);
}

/**
 * Construye las opciones de filtro con contadores.
 */
function renderFilterOptions() {
  const counts = countFilterValues(COURSES);

  const areas = $("#filter-areas");
  const modalities = $("#filter-modalities");
  const levels = $("#filter-levels");
  const prices = $("#filter-prices");

  if (!areas || !modalities || !levels || !prices) return;

  clear(areas);
  clear(modalities);
  clear(levels);
  clear(prices);

  areas.append(radioRow("area", "Todas las áreas", "all", state.area === "all", COURSES.length));
  AREAS.forEach((area) => {
    areas.append(
      radioRow(
        "area",
        area.name,
        area.slug,
        state.area === area.slug,
        counts.area[area.slug] || 0,
      ),
    );
  });

  Object.entries(MODALITIES).forEach(([value, label]) => {
    modalities.append(
      checkboxRow(
        "modality",
        label,
        value,
        state.modalities.includes(value),
        counts.modality[value] || 0,
      ),
    );
  });

  Object.entries(LEVELS).forEach(([value, label]) => {
    levels.append(
      checkboxRow(
        "level",
        label,
        value,
        state.levels.includes(value),
        counts.level[value] || 0,
      ),
    );
  });

  PRICE_BUCKETS.forEach((bucket) => {
    prices.append(
      radioRow(
        "price",
        bucket.label,
        bucket.value,
        state.price === bucket.value,
        bucket.value === "all" ? COURSES.length : counts.price[bucket.value] || 0,
      ),
    );
  });
}

/**
 * @returns {string}
 */
function modalityEventValue() {
  return state.modalities.length ? state.modalities.join(",") : "all";
}

/**
 * @returns {string}
 */
function levelEventValue() {
  return state.levels.length ? state.levels.join(",") : "all";
}

/**
 * @param {string} type
 * @returns {string}
 */
function filterValueFor(type) {
  switch (type) {
    case "area":
      return state.area;
    case "modality":
      return modalityEventValue();
    case "level":
      return levelEventValue();
    case "price":
      return state.price;
    case "sort":
      return state.sort;
    default:
      return "all";
  }
}

/**
 * Sincroniza el estado con la URL sin recargar.
 */
function syncUrl() {
  replaceQuery({
    q: state.query || null,
    area: state.area === "all" ? null : state.area,
    modality: state.modalities.length ? state.modalities.join(",") : null,
    level: state.levels.length ? state.levels.join(",") : null,
    price: state.price === "all" ? null : state.price,
    sort: state.sort === "featured" ? null : state.sort,
  });
}

function renderActiveFilters() {
  if (!activeFilters) return;
  clear(activeFilters);

  /**
   * @param {string} label
   * @param {string} type
   * @param {string} [value]
   */
  const addChip = (label, type, value = "") => {
    const remove = el("button", {
      class: "chip__remove",
      attrs: {
        type: "button",
        "aria-label": `Quitar filtro ${label}`,
      },
      html: icon("close", { size: 12 }),
    });

    remove.addEventListener("click", () => {
      removeFilter(type, value);
    });

    activeFilters.append(
      el("span", { class: "chip chip--active" }, [
        el("span", { text: label }),
        remove,
      ]),
    );
  };

  if (state.query) addChip(`Búsqueda: “${state.query}”`, "query", state.query);

  if (state.area !== "all") {
    const area = AREAS.find((item) => item.slug === state.area);
    if (area) addChip(area.name, "area", state.area);
  }

  if (state.modalities.length) {
    addChip(
      state.modalities.map((value) => MODALITIES[value]).join(", "),
      "modality",
    );
  }

  if (state.levels.length) {
    addChip(state.levels.map((value) => LEVELS[value]).join(", "), "level");
  }

  if (state.price !== "all") {
    const bucket = PRICE_BUCKETS.find((item) => item.value === state.price);
    if (bucket) addChip(bucket.label, "price", state.price);
  }
}

/**
 * Publica view_item_list con el resultado actual.
 * @param {Record<string, any>[]} filtered
 */
function trackViewItemList(filtered) {
  if (filtered.length === 0) return;

  const items = buildListItems(filtered, LIST_ID, LIST_NAME);
  trackEcommerce(
    EVENTS.VIEW_ITEM_LIST,
    listEcommerce(items, LIST_ID, LIST_NAME),
  );
}

/**
 * Aplica filtros, renderiza y publica eventos.
 * @param {{ filterType?: string, filterValue?: string } | null} [filterEvent]
 */
function applyFilters(filterEvent = null) {
  const filtered = filterCourses(COURSES, state);

  if (grid) {
    renderCourseCards(grid, filtered, {
      listId: LIST_ID,
      listName: LIST_NAME,
    });
  }

  if (countLabel) {
    countLabel.textContent = `${filtered.length} ${
      filtered.length === 1 ? "curso encontrado" : "cursos encontrados"
    }`;
  }

  if (emptyState) emptyState.hidden = filtered.length > 0;
  if (grid) grid.hidden = filtered.length === 0;
  if (loading) loading.hidden = true;

  renderActiveFilters();

  if (filterEvent) {
    trackFilter(filterEvent.filterType, filterEvent.filterValue, filtered.length);
  }

  trackViewItemList(filtered);
}

/**
 * @param {string} type
 * @param {string} value
 */
function removeFilter(type, value) {
  if (type === "query") {
    state.query = "";
    lastTrackedSearch = { term: "", at: 0 };
    if (searchInput) searchInput.value = "";
  }

  if (type === "area") state.area = "all";
  if (type === "price") state.price = "all";

  if (type === "modality") {
    state.modalities = state.modalities.filter((item) => item !== value);
  }

  if (type === "level") {
    state.levels = state.levels.filter((item) => item !== value);
  }

  syncUrl();
  renderFilterOptions();
  applyFilters({ filterType: type, filterValue: filterValueFor(type) });
}

/**
 * @param {Event} event
 */
function handleFilterChange(event) {
  const target = event.target;
  if (!(target instanceof HTMLInputElement)) return;

  if (target.name === "area") {
    state.area = target.value;
  }

  if (target.name === "price") {
    state.price = target.value;
  }

  if (target.name === "modality" || target.name === "level") {
    const values = Array.from(
      filtersPanel?.querySelectorAll(`input[name="${target.name}"]:checked`) || [],
    ).map((input) => input.value);

    if (target.name === "modality") state.modalities = values;
    if (target.name === "level") state.levels = values;
  }

  syncUrl();
  applyFilters({
    filterType: target.name,
    filterValue: filterValueFor(target.name),
  });
}

/**
 * @param {string} term
 * @param {number} count
 */
function emitSearch(term, count) {
  const now = Date.now();
  if (!term) return;
  if (lastTrackedSearch.term === term && now - lastTrackedSearch.at < 1500) return;

  lastTrackedSearch = { term, at: now };
  trackSearch(term, count);
}

/**
 * Ejecuta la búsqueda actual.
 * @param {{ track?: boolean }} [options]
 */
function applySearch(options = {}) {
  const { track = true } = options;
  const term = (searchInput?.value || "").trim();
  state.query = term;
  syncUrl();

  if (track && term) {
    const count = filterCourses(COURSES, state).length;
    emitSearch(term, count);
  }

  applyFilters();
}

/**
 * @param {boolean} open
 */
function setFiltersOpen(open) {
  if (!filtersPanel || !filterToggle) return;

  if (desktopFilters.matches) {
    filtersPanel.hidden = false;
    filterToggle.setAttribute("aria-expanded", "false");
    return;
  }

  filtersPanel.hidden = !open;
  filterToggle.setAttribute("aria-expanded", String(open));
}

/**
 * Limpia todos los filtros.
 * @param {boolean} track
 */
function resetFilters(track = true) {
  state.query = "";
  state.area = "all";
  state.modalities = [];
  state.levels = [];
  state.price = "all";
  state.sort = "featured";

  if (searchInput) searchInput.value = "";
  if (sortSelect) sortSelect.value = "featured";
  lastTrackedSearch = { term: "", at: 0 };

  syncUrl();
  renderFilterOptions();
  applyFilters(track ? { filterType: "clear_all", filterValue: "all" } : null);
}

/**
 * Inicializa el catálogo.
 */
function init() {
  if (searchInput) searchInput.value = state.query;
  if (sortSelect) sortSelect.value = state.sort;

  renderFilterOptions();
  setFiltersOpen(false);

  filtersPanel?.addEventListener("change", handleFilterChange);

  sortSelect?.addEventListener("change", () => {
    state.sort = sortSelect.value;
    syncUrl();
    applyFilters({ filterType: "sort", filterValue: state.sort });
  });

  searchForm?.addEventListener("submit", (event) => {
    event.preventDefault();
    applySearch({ track: true });
  });

  const debouncedSearch = debounce(() => applySearch({ track: true }), 350);
  searchInput?.addEventListener("input", debouncedSearch);

  $("#clear-filters")?.addEventListener("click", () => resetFilters(true));
  $("#empty-reset")?.addEventListener("click", () => resetFilters(true));

  filterToggle?.addEventListener("click", () => {
    const isOpen = filterToggle.getAttribute("aria-expanded") === "true";
    setFiltersOpen(!isOpen);
  });

  desktopFilters.addEventListener?.("change", () => setFiltersOpen(false));

  applyFilters();
}

init();
