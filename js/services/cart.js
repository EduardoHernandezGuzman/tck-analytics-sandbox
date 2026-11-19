/**
 * Carrito persistido en localStorage.
 * No publica eventos: de eso se encargan los módulos de página con tracker.js.
 */
import { SITE, STORAGE_KEYS } from "../config/site.config.js";
import { getLocal, setLocal } from "./storage.js";
import { roundMoney } from "../utils/format.js";

const MAX_QUANTITY = 5;

/** @type {ReturnType<typeof normalizeCart>|null} */
let cache = null;

/**
 * @param {unknown} raw
 * @returns {{ items: {courseId: string, quantity: number}[], coupon: {code: string, discountRate: number}|null, updatedAt: string|null }}
 */
function normalizeCart(raw) {
  const base = {
    items: [],
    coupon: null,
    updatedAt: null,
  };

  if (!raw || typeof raw !== "object") return base;

  const items = Array.isArray(raw.items)
    ? raw.items
        .map((item) => ({
          courseId: String(item?.courseId || ""),
          quantity: Math.min(
            MAX_QUANTITY,
            Math.max(1, Number.parseInt(item?.quantity, 10) || 1),
          ),
        }))
        .filter((item) => item.courseId)
    : [];

  const coupon =
    raw.coupon && raw.coupon.code === SITE.couponCode
      ? { code: SITE.couponCode, discountRate: SITE.couponDiscount }
      : null;

  return {
    items,
    coupon,
    updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt : null,
  };
}

/**
 * @returns {{ items: {courseId: string, quantity: number}[], coupon: {code: string, discountRate: number}|null, updatedAt: string|null }}
 */
export function getCart() {
  if (!cache) {
    cache = normalizeCart(getLocal(STORAGE_KEYS.cart, null));
  }

  return {
    items: cache.items.map((item) => ({ ...item })),
    coupon: cache.coupon ? { ...cache.coupon } : null,
    updatedAt: cache.updatedAt,
  };
}

/**
 * @param {ReturnType<typeof normalizeCart>} cart
 */
function persist(cart) {
  cache = {
    ...cart,
    updatedAt: new Date().toISOString(),
  };

  setLocal(STORAGE_KEYS.cart, cache);

  document.dispatchEvent(
    new CustomEvent("tck:cart-change", {
      detail: {
        count: getCartCount(),
        isEmpty: cache.items.length === 0,
      },
    }),
  );
}

/**
 * @returns {number}
 */
export function getCartCount() {
  return getCart().items.reduce((total, item) => total + item.quantity, 0);
}

/**
 * @param {string} courseId
 * @param {number} [quantity]
 * @returns {{ ok: boolean, quantity: number }}
 */
export function addToCart(courseId, quantity = 1) {
  const cart = getCart();
  const increment = Math.max(1, Number.parseInt(quantity, 10) || 1);
  const existing = cart.items.find((item) => item.courseId === courseId);

  if (existing) {
    const previous = existing.quantity;
    existing.quantity = Math.min(MAX_QUANTITY, existing.quantity + increment);
    persist(cart);
    return { ok: existing.quantity > previous, quantity: existing.quantity };
  }

  cart.items.push({
    courseId,
    quantity: Math.min(MAX_QUANTITY, increment),
  });
  persist(cart);

  return { ok: true, quantity: Math.min(MAX_QUANTITY, increment) };
}

/**
 * @param {string} courseId
 * @returns {{ ok: boolean, removedQuantity: number }}
 */
export function removeFromCart(courseId) {
  const cart = getCart();
  const existing = cart.items.find((item) => item.courseId === courseId);
  if (!existing) return { ok: false, removedQuantity: 0 };

  cart.items = cart.items.filter((item) => item.courseId !== courseId);
  persist(cart);

  return { ok: true, removedQuantity: existing.quantity };
}

/**
 * Actualiza la cantidad de una línea.
 * @param {string} courseId
 * @param {number} quantity
 * @returns {{ ok: boolean, quantity: number }}
 */
export function updateQuantity(courseId, quantity) {
  const cart = getCart();
  const existing = cart.items.find((item) => item.courseId === courseId);
  if (!existing) return { ok: false, quantity: 0 };

  const next = Math.min(MAX_QUANTITY, Math.max(1, Number.parseInt(quantity, 10) || 1));
  existing.quantity = next;
  persist(cart);

  return { ok: true, quantity: next };
}

/**
 * Aplica el cupón de demostración.
 * @param {string} code
 * @returns {{ ok: boolean, message: string }}
 */
export function applyCoupon(code) {
  const normalized = String(code).trim().toUpperCase();

  if (normalized !== SITE.couponCode) {
    return {
      ok: false,
      message: `El cupón "${normalized || "vacío"}" no es válido. Prueba con ${SITE.couponCode}.`,
    };
  }

  const cart = getCart();
  cart.coupon = { code: SITE.couponCode, discountRate: SITE.couponDiscount };
  persist(cart);

  return {
    ok: true,
    message: `Cupón ${SITE.couponCode} aplicado: ${Math.round(SITE.couponDiscount * 100)}% de descuento.`,
  };
}

/**
 * @returns {boolean}
 */
export function removeCoupon() {
  const cart = getCart();
  if (!cart.coupon) return false;

  cart.coupon = null;
  persist(cart);
  return true;
}

export function clearCart() {
  persist({ items: [], coupon: null, updatedAt: new Date().toISOString() });
}

/**
 * Cruza el carrito con el catálogo y calcula totales.
 * Los precios se consideran IVA incluido.
 * @param {Array<{id: string, name: string, price: number, area: string, modality: string, level: string, edition: string, slug: string, accent: string, icon: string}>} courses
 * @param {ReturnType<typeof getCart>} [cart]
 */
export function getCartDetails(courses, cart = getCart()) {
  const byId = new Map(courses.map((course) => [course.id, course]));
  const discountRate = cart.coupon?.discountRate || 0;

  const items = cart.items
    .map((item, index) => {
      const course = byId.get(item.courseId);
      if (!course) return null;

      const unitPrice = course.price;
      const unitDiscount = roundMoney(unitPrice * discountRate);
      const lineSubtotal = roundMoney(unitPrice * item.quantity);
      const lineDiscount = roundMoney(unitDiscount * item.quantity);

      return {
        course,
        quantity: item.quantity,
        index,
        unitPrice,
        unitDiscount,
        lineSubtotal,
        lineDiscount,
        lineTotal: roundMoney(lineSubtotal - lineDiscount),
      };
    })
    .filter(Boolean);

  const subtotal = roundMoney(items.reduce((total, item) => total + item.lineSubtotal, 0));
  const discount = roundMoney(items.reduce((total, item) => total + item.lineDiscount, 0));
  const total = roundMoney(subtotal - discount);
  const tax = roundMoney(total - total / (1 + SITE.taxRate));
  const count = items.reduce((totalItems, item) => totalItems + item.quantity, 0);

  return {
    items,
    coupon: cart.coupon,
    subtotal,
    discount,
    total,
    tax,
    count,
    currency: SITE.currency,
    discountRate,
    isEmpty: items.length === 0,
  };
}

/**
 * Fuerza la relectura desde storage (útil en eventos de otras pestañas).
 */
export function refreshCart() {
  cache = normalizeCart(getLocal(STORAGE_KEYS.cart, null));
}
