/**
 * Helpers de DOM sin dependencias.
 */

/**
 * @param {string} selector
 * @param {ParentNode} [root]
 * @returns {HTMLElement|null}
 */
export function $(selector, root = document) {
  return root.querySelector(selector);
}


/**
 * Crea un elemento con clases, atributos, dataset, texto e hijos.
 * @param {string} tag
 * @param {{
 *   class?: string,
 *   text?: string,
 *   html?: string,
 *   dataset?: Record<string, string>,
 *   attrs?: Record<string, string|number|boolean>,
 *   [key: string]: unknown
 * }} [options]
 * @param {(Node|string|null|undefined)[]} [children]
 * @returns {HTMLElement}
 */
export function el(tag, options = {}, children = []) {
  const {
    class: className,
    text,
    html,
    dataset,
    attrs,
    ...rest
  } = options;

  const node = document.createElement(tag);

  if (className) node.className = className;

  if (dataset) {
    Object.entries(dataset).forEach(([key, value]) => {
      node.dataset[key] = value;
    });
  }

  if (attrs) {
    Object.entries(attrs).forEach(([key, value]) => {
      if (value === false || value === null || value === undefined) return;
      node.setAttribute(key, String(value));
    });
  }

  if (text !== undefined && text !== null) {
    node.textContent = text;
  }

  if (html !== undefined && html !== null) {
    node.innerHTML = html;
  }

  Object.entries(rest).forEach(([key, value]) => {
    if (value === undefined) return;
    if (key in node) {
      node[key] = value;
    } else {
      node.setAttribute(key, String(value));
    }
  });

  children.forEach((child) => {
    if (child === null || child === undefined) return;
    node.append(child instanceof Node ? child : document.createTextNode(String(child)));
  });

  return node;
}

/**
 * Vacía un nodo.
 * @param {Element} node
 */
export function clear(node) {
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
}


/**
 * Debounce sencillo.
 * @template {(...args: unknown[]) => void} T
 * @param {T} callback
 * @param {number} wait
 * @returns {(...args: Parameters<T>) => void}
 */
export function debounce(callback, wait) {
  let timer = null;

  return (...args) => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => callback(...args), wait);
  };
}

/**
 * Throttle con requestAnimationFrame.
 * @template {(...args: unknown[]) => void} T
 * @param {T} callback
 * @returns {(...args: Parameters<T>) => void}
 */
export function rafThrottle(callback) {
  let scheduled = false;
  let lastArgs = [];

  return (...args) => {
    lastArgs = args;
    if (scheduled) return;
    scheduled = true;

    window.requestAnimationFrame(() => {
      scheduled = false;
      callback(...lastArgs);
    });
  };
}

/**
 * @returns {boolean}
 */
export function prefersReducedMotion() {
  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    return false;
  }
}

