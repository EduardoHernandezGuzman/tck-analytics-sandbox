/**
 * Filtrado, ordenación y conteos del catálogo.
 * Lógica pura reutilizable por la página de catálogo y los enlaces filtrados.
 */

export const PRICE_BUCKETS = Object.freeze([
  { value: "all", label: "Cualquier precio", min: 0, max: Infinity },
  { value: "lt600", label: "Menos de 600 €", min: 0, max: 599.99 },
  { value: "600-900", label: "600 € - 900 €", min: 600, max: 900 },
  { value: "900-1300", label: "900 € - 1.300 €", min: 900, max: 1300 },
  { value: "gt1300", label: "Más de 1.300 €", min: 1300.01, max: Infinity },
]);

/**
 * @param {string} value
 * @returns {string}
 */
function normalize(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

/**
 * @param {{ price: number }} course
 * @param {string} bucket
 * @returns {boolean}
 */
export function matchesPrice(course, bucket) {
  const selected = PRICE_BUCKETS.find((item) => item.value === bucket);
  if (!selected || selected.value === "all") return true;
  return course.price >= selected.min && course.price <= selected.max;
}

/**
 * @param {Array<Record<string, unknown>>} courses
 * @param {{
 *   query?: string,
 *   area?: string,
 *   modalities?: string[],
 *   levels?: string[],
 *   price?: string,
 *   sort?: string
 * }} filters
 * @returns {Array<Record<string, unknown>>}
 */
export function filterCourses(courses, filters = {}) {
  const {
    query = "",
    area = "all",
    modalities = [],
    levels = [],
    price = "all",
    sort = "featured",
  } = filters;

  const term = normalize(query);

  const filtered = courses.filter((course) => {
    if (area !== "all" && course.areaSlug !== area) return false;
    if (modalities.length > 0 && !modalities.includes(course.modality)) return false;
    if (levels.length > 0 && !levels.includes(course.level)) return false;
    if (!matchesPrice(course, price)) return false;

    if (term) {
      const haystack = normalize(
        [
          course.name,
          course.summary,
          course.area,
          course.modality,
          course.level,
          course.instructor,
          course.edition,
          ...(course.tags || []),
        ].join(" "),
      );

      if (!haystack.includes(term)) return false;
    }

    return true;
  });

  return sortCourses(filtered, sort);
}

/**
 * @param {Array<Record<string, unknown>>} courses
 * @param {string} sort
 * @returns {Array<Record<string, unknown>>}
 */
export function sortCourses(courses, sort) {
  const list = [...courses];

  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "rating":
      return list.sort((a, b) => b.rating - a.rating);
    case "duration-asc":
      return list.sort((a, b) => a.durationHours - b.durationHours);
    case "featured":
    default:
      return list.sort((a, b) => {
        if (a.featured !== b.featured) return a.featured ? -1 : 1;
        if (a.reviews !== b.reviews) return b.reviews - a.reviews;
        return a.name.localeCompare(b.name, "es");
      });
  }
}

/**
 * @param {Array<Record<string, unknown>>} courses
 * @returns {Record<string, Record<string, number>>}
 */
export function countFilterValues(courses) {
  const counts = {
    area: {},
    modality: {},
    level: {},
    price: {},
  };

  courses.forEach((course) => {
    counts.area[course.areaSlug] = (counts.area[course.areaSlug] || 0) + 1;
    counts.modality[course.modality] = (counts.modality[course.modality] || 0) + 1;
    counts.level[course.level] = (counts.level[course.level] || 0) + 1;

    PRICE_BUCKETS.filter((bucket) => bucket.value !== "all").forEach((bucket) => {
      if (course.price >= bucket.min && course.price <= bucket.max) {
        counts.price[bucket.value] = (counts.price[bucket.value] || 0) + 1;
      }
    });
  });

  return counts;
}

/**
 * @param {Array<Record<string, unknown>>} courses
 * @returns {{ value: string, label: string, count: number }[]}
 */
export function getAreas(courses) {
  const map = new Map();

  courses.forEach((course) => {
    if (!map.has(course.areaSlug)) {
      map.set(course.areaSlug, {
        value: course.areaSlug,
        label: course.area,
        count: 0,
        icon: course.areaIcon,
      });
    }
    map.get(course.areaSlug).count += 1;
  });

  return Array.from(map.values());
}
