/**
 * Carrito: render, cantidades, cupón y eventos ecommerce.
 */
import { SITE } from "../config/site.config.js";
import { EVENTS } from "../config/events.schema.js";
import {
  cartEcommerce,
  cartItemsToGa4,
  toGa4Item,
} from "../analytics/ecommerce.js";
import { trackEcommerce } from "../analytics/tracker.js";
import {
  addToCart,
  applyCoupon,
  clearCart,
  getCartDetails,
  removeCoupon,
  removeFromCart,
  updateQuantity,
} from "../services/cart.js";
import { COURSES } from "../data/courses.js";
import { courseArt } from "../components/courseArt.js";
import { icon } from "../components/icons.js";
import { openModal } from "../components/modal.js";
import { showToast } from "../components/toast.js";
import { clear, el } from "../utils/dom.js";
import { formatCurrency } from "../utils/format.js";
import { waitForMain } from "../utils/boot.js";

await waitForMain();

const itemsContainer = document.getElementById("cart-items");
const emptyState = document.getElementById("cart-empty");
const summary = document.getElementById("cart-summary");
const subtotalEl = document.getElementById("cart-subtotal");
const discountRow = document.getElementById("cart-discount-row");
const discountEl = document.getElementById("cart-discount");
const totalEl = document.getElementById("cart-total");
const countLabel = document.getElementById("cart-count-label");
const couponCodeEl = document.getElementById("cart-coupon-code");
const couponArea = document.getElementById("coupon-area");
const clearButton = document.getElementById("cart-clear");

/**
 * @param {Record<string, any>} details
 * @returns {Record<string, any>}
 */
function ecommerceForCart(details) {
  return cartEcommerce(details);
}

/**
 * @param {Record<string, any>} details
 */
function renderSummary(details) {
  if (!summary) return;

  summary.hidden = details.isEmpty;

  if (subtotalEl) subtotalEl.textContent = formatCurrency(details.subtotal, { decimals: 2 });
  if (totalEl) totalEl.textContent = formatCurrency(details.total, { decimals: 2 });
  if (countLabel) {
    countLabel.textContent = details.count > 0 ? `(${details.count} ${details.count === 1 ? "curso" : "cursos"})` : "";
  }

  if (discountRow && discountEl) {
    discountRow.hidden = details.discount <= 0;
    discountEl.textContent = `−${formatCurrency(details.discount, { decimals: 2 })}`;
  }

  if (couponCodeEl) {
    couponCodeEl.textContent = details.coupon ? `(${details.coupon.code})` : "";
  }

  renderCoupon(details);
}

/**
 * @param {Record<string, any>} details
 */
function renderCoupon(details) {
  if (!couponArea) return;
  clear(couponArea);

  if (details.coupon) {
    const removeButton = el("button", {
      type: "button",
      text: "Quitar",
      attrs: { "aria-label": `Quitar cupón ${details.coupon.code}` },
    });

    removeButton.addEventListener("click", () => {
      removeCoupon();
      render();
    });

    couponArea.append(
      el("div", { class: "coupon-applied" }, [
        el("span", { html: icon("check-circle", { size: 16 }) }),
        el("span", { text: `Cupón ${details.coupon.code} aplicado` }),
        removeButton,
      ]),
    );
    return;
  }

  const input = el("input", {
    class: "input",
    attrs: {
      id: "cart-coupon",
      name: "coupon",
      type: "text",
      placeholder: SITE.couponCode,
      autocomplete: "off",
      "aria-describedby": "coupon-feedback",
    },
  });

  const feedback = el("p", {
    class: "field__hint",
    attrs: { id: "coupon-feedback", role: "status", "aria-live": "polite" },
  });

  const form = el("form", { class: "coupon-form", attrs: { novalidate: "novalidate" } }, [
    el("label", {
      class: "coupon-form__label",
      text: "Cupón de descuento",
      attrs: { for: "cart-coupon" },
    }),
    el("div", { class: "input-group" }, [
      input,
      el("button", {
        class: "btn btn--secondary",
        type: "submit",
        text: "Aplicar",
      }),
    ]),
    feedback,
  ]);

  input.addEventListener("input", () => {
    feedback.textContent = "";
    feedback.classList.remove("text-danger");
    input.removeAttribute("aria-invalid");
  });

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const result = applyCoupon(input.value);

    if (result.ok) {
      showToast(result.message, { title: "Cupón aplicado", type: "success" });
      render();
      return;
    }

    feedback.textContent = result.message;
    feedback.classList.add("text-danger");
    input.setAttribute("aria-invalid", "true");
    input.focus();
  });

  couponArea.append(form);
}

/**
 * @param {Record<string, any>} details
 * @param {Record<string, any>} line
 */
function renderCartItem(details, line) {
  const { course, quantity, lineTotal } = line;
  const href = `curso.html?slug=${encodeURIComponent(course.slug)}`;

  const media = el("a", {
    class: "cart-item__media",
    attrs: { href, "aria-label": `Ver el curso ${course.name}`, tabindex: "-1" },
    html: courseArt(course),
  });

  const decrease = el("button", {
    class: "qty-control__btn",
    attrs: {
      type: "button",
      "aria-label": `Reducir cantidad de ${course.name}`,
    },
    html: icon("minus", { size: 14 }),
  });

  const increase = el("button", {
    class: "qty-control__btn",
    attrs: {
      type: "button",
      "aria-label": `Aumentar cantidad de ${course.name}`,
    },
    html: icon("plus", { size: 14 }),
  });

  const removeButton = el("button", {
    class: "cart-item__remove",
    type: "button",
    text: "Quitar",
    attrs: { "aria-label": `Quitar ${course.name} del carrito` },
  });

  const quantityValue = el("span", {
    class: "qty-control__value",
    text: String(quantity),
    attrs: { "aria-live": "polite" },
  });

  const title = el("a", { text: course.name, attrs: { href } });

  const article = el("article", { class: "cart-item" }, [
    media,
    el("div", { class: "cart-item__body" }, [
      el("p", {
        class: "cart-item__eyebrow",
        text: `${course.area} · ${course.modalityLabel}`,
      }),
      el("h3", { class: "cart-item__title" }, [title]),
      el("p", {
        class: "cart-item__meta",
        text: `${course.edition} · ${course.durationHours} h · ${course.levelLabel}`,
      }),
      el("div", { class: "cart-item__footer" }, [
        el("div", { class: "qty-control" }, [
          decrease,
          quantityValue,
          increase,
        ]),
        el("div", { class: "cluster cluster--tight" }, [
          el("span", {
            class: "cart-item__price",
            html: `${formatCurrency(lineTotal, { decimals: 2 })} <small>IVA incl.</small>`,
          }),
          removeButton,
        ]),
      ]),
    ]),
  ]);

  increase.addEventListener("click", () => {
    const result = addToCart(course.id, 1);

    if (!result.ok) {
      showToast("Máximo de 5 plazas por curso en esta demo.", {
        title: "No se pudo añadir",
        type: "error",
      });
      return;
    }

    const item = toGa4Item(course, {
      quantity: 1,
      coupon: details.coupon?.code,
      unitDiscount: line.unitDiscount / Math.max(1, line.quantity),
    });

    trackEcommerce(EVENTS.ADD_TO_CART, {
      currency: SITE.currency,
      value: course.price,
      items: [item],
    });

    render();
  });

  decrease.addEventListener("click", () => {
    if (quantity > 1) {
      updateQuantity(course.id, quantity - 1);

      const item = toGa4Item(course, {
        quantity: 1,
        coupon: details.coupon?.code,
        unitDiscount: line.unitDiscount / Math.max(1, line.quantity),
      });

      trackEcommerce(EVENTS.REMOVE_FROM_CART, {
        currency: SITE.currency,
        value: course.price,
        items: [item],
      });
    } else {
      removeFromCart(course.id);

      const item = toGa4Item(course, {
        quantity: 1,
        coupon: details.coupon?.code,
        unitDiscount: line.unitDiscount,
      });

      trackEcommerce(EVENTS.REMOVE_FROM_CART, {
        currency: SITE.currency,
        value: course.price,
        items: [item],
      });
    }

    render();
  });

  removeButton.addEventListener("click", () => {
    const result = removeFromCart(course.id);
    const removedQuantity = result.removedQuantity || quantity;

    const item = toGa4Item(course, {
      quantity: removedQuantity,
      coupon: details.coupon?.code,
      unitDiscount: line.unitDiscount / Math.max(1, line.quantity),
    });

    trackEcommerce(EVENTS.REMOVE_FROM_CART, {
      currency: SITE.currency,
      value: course.price * removedQuantity,
      items: [item],
    });

    showToast(`${course.name} se quitó del carrito.`, {
      title: "Curso eliminado",
      type: "info",
    });

    render();
  });

  return article;
}

/**
 * @param {Record<string, any>} details
 */
function renderItems(details) {
  if (!itemsContainer) return;
  clear(itemsContainer);

  details.items.forEach((line) => {
    itemsContainer.append(renderCartItem(details, line));
  });

  if (emptyState) emptyState.hidden = !details.isEmpty;
}

/**
 * Vuelve a pintar el carrito.
 * @param {{ trackView?: boolean }} [options]
 */
function render(options = {}) {
  const details = getCartDetails(COURSES);

  renderItems(details);
  renderSummary(details);

  if (options.trackView && !details.isEmpty) {
    trackEcommerce(EVENTS.VIEW_CART, ecommerceForCart(details));
  }

  return details;
}

clearButton?.addEventListener("click", () => {
  const details = getCartDetails(COURSES);
  if (details.isEmpty) return;

  openModal({
    title: "¿Vaciar el carrito?",
    body: "Se quitarán todos los cursos y el cupón aplicado. Esta acción solo afecta a la demo.",
    confirmText: "Vaciar carrito",
    cancelText: "Cancelar",
    tone: "danger",
    iconName: "trash",
    onConfirm: () => {
      trackEcommerce(EVENTS.REMOVE_FROM_CART, {
        ...cartEcommerce(details),
        items: cartItemsToGa4(details.items, {
          coupon: details.coupon?.code || null,
        }),
      });

      clearCart();
      render();
      showToast("El carrito se ha vaciado.", {
        title: "Carrito vacío",
        type: "info",
      });
    },
  });
});

render({ trackView: true });
