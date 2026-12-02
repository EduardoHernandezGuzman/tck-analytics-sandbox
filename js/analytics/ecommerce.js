/**
 * Construcción de objetos ecommerce compatibles con GA4.
 */
import { SITE } from "../config/site.config.js";
import { roundMoney } from "../utils/format.js";

/**
 * Convierte un curso del catálogo en un item GA4.
 * @param {Record<string, any>} course
 * @param {{
 *   index?: number,
 *   quantity?: number,
 *   listId?: string,
 *   listName?: string,
 *   coupon?: string|null,
 *   unitDiscount?: number
 * }} [options]
 * @returns {Record<string, any>}
 */
export function toGa4Item(course, options = {}) {
  const {
    index = 0,
    quantity = 1,
    listId = "",
    listName = "",
    coupon = null,
    unitDiscount = 0,
  } = options;

  const safeQuantity = Math.max(1, Number.parseInt(quantity, 10) || 1);

  const item = {
    item_id: course.id,
    item_name: course.name,
    item_category: course.area,
    item_category2: course.modalityLabel || course.modality,
    item_category3: course.levelLabel || course.level,
    item_brand: SITE.name,
    item_variant: course.edition,
    price: roundMoney(course.price),
    quantity: safeQuantity,
    index,
    discount: roundMoney(unitDiscount * safeQuantity),
  };

  if (listId) item.item_list_id = listId;
  if (listName) item.item_list_name = listName;
  if (coupon) item.coupon = coupon;

  return item;
}

/**
 * Construye items a partir de las líneas del carrito ya hidratadas.
 * @param {Array<Record<string, any>>} cartItems
 * @param {{ coupon?: string|null, listId?: string, listName?: string }} [options]
 * @returns {Record<string, any>[]}
 */
export function cartItemsToGa4(cartItems, options = {}) {
  const { coupon = null } = options;

  return cartItems.map((line, index) =>
    toGa4Item(line.course, {
      index,
      quantity: line.quantity,
      coupon,
      unitDiscount: line.unitDiscount,
      listId: options.listId,
      listName: options.listName,
    }),
  );
}

/**
 * Ecommerce de listado (home, catálogo, relacionados).
 * @param {Record<string, any>[]} ga4Items
 * @param {string} listId
 * @param {string} listName
 * @returns {Record<string, any>}
 */
export function listEcommerce(ga4Items, listId, listName) {
  return {
    item_list_id: listId,
    item_list_name: listName,
    items: ga4Items,
  };
}

/**
 * Ecommerce de una línea para select_item.
 * @param {Record<string, any>} item
 * @param {string} listId
 * @param {string} listName
 * @returns {Record<string, any>}
 */
export function selectItemEcommerce(item, listId, listName) {
  return {
    item_list_id: listId,
    item_list_name: listName,
    items: [item],
  };
}

/**
 * Ecommerce de ficha de producto.
 * @param {Record<string, any>} course
 * @returns {Record<string, any>}
 */
export function viewItemEcommerce(course) {
  return {
    currency: SITE.currency,
    value: roundMoney(course.price),
    items: [toGa4Item(course)],
  };
}

/**
 * Ecommerce a partir de los totales del carrito.
 * @param {Record<string, any>} details resultado de getCartDetails
 * @param {{ paymentType?: string, includeTax?: boolean }} [options]
 * @returns {Record<string, any>}
 */
export function cartEcommerce(details, options = {}) {
  const ecommerce = {
    currency: details.currency || SITE.currency,
    value: roundMoney(details.total),
    items: cartItemsToGa4(details.items, {
      coupon: details.coupon?.code || null,
    }),
  };

  if (details.coupon?.code) {
    ecommerce.coupon = details.coupon.code;
  }

  if (options.paymentType) {
    ecommerce.payment_type = options.paymentType;
  }

  if (options.includeTax) {
    ecommerce.tax = roundMoney(details.tax);
  }

  return ecommerce;
}
