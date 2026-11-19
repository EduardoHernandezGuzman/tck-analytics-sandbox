/**
 * Header sticky renderizado desde JS para no duplicar HTML.
 */
import { EVENTS } from "../config/events.schema.js";
import { getCartCount, refreshCart } from "../services/cart.js";
import { getCurrentUser, logout } from "../services/session.js";
import { trackLogout } from "../analytics/tracker.js";
import { el, clear } from "../utils/dom.js";
import { icon } from "./icons.js";
import { showToast } from "./toast.js";

/**
 * @returns {string}
 */
function currentFile() {
  return window.location.pathname.split("/").pop() || "index.html";
}

/**
 * @param {string} file
 * @returns {Record<string, string>}
 */
function navAttrs(file) {
  return currentFile() === file ? { "aria-current": "page" } : {};
}

/**
 * @param {string} label
 * @param {string} href
 * @param {string} location
 * @param {string} [extraClass]
 * @returns {HTMLElement}
 */
function navLink(label, href, location, extraClass = "") {
  const attrs = {
    href,
    "data-track": EVENTS.MENU_CLICK,
    "data-track-link-text": label,
    "data-track-menu-location": location,
    ...navAttrs(href.split("?")[0]),
  };

  return el("a", {
    class: `header__nav-link ${extraClass}`.trim(),
    text: label,
    attrs,
  });
}

/**
 * @returns {HTMLElement}
 */
function buildNav() {
  return el(
    "nav",
    {
      class: "header__nav",
      attrs: {
        id: "primary-nav",
        "aria-label": "Navegación principal",
      },
    },
    [
      navLink("Inicio", "index.html", "header_primary"),
      navLink("Cursos", "cursos.html", "header_primary"),
      navLink("Cómo funciona", "index.html#como-funciona", "header_primary"),
      navLink("Contacto", "solicitar-informacion.html", "header_primary"),
      el("div", { class: "header__nav-divider header__nav-mobile" }),
      navLink("Solicitar información", "solicitar-informacion.html", "header_mobile", "header__nav-mobile"),
    ],
  );
}

/**
 * @returns {HTMLElement}
 */
function buildThemeToggle() {
  return el("button", {
    class: "header__icon-btn theme-toggle",
    attrs: {
      type: "button",
      "data-theme-toggle": "true",
      "aria-label": "Cambiar tema",
      title: "Cambiar tema",
    },
    html: `<span class="theme-toggle__icon theme-toggle__icon--sun">${icon("sun", { size: 20 })}</span><span class="theme-toggle__icon theme-toggle__icon--moon">${icon("moon", { size: 20 })}</span>`,
  });
}

/**
 * @returns {HTMLElement}
 */
function buildCartLink() {
  const link = el("a", {
    class: "header__icon-btn header__cart",
    attrs: {
      href: "carrito.html",
      "aria-label": "Ver carrito",
      "data-track": EVENTS.MENU_CLICK,
      "data-track-link-text": "Carrito",
      "data-track-menu-location": "header_actions",
    },
    html: `${icon("cart", { size: 20 })}<span class="header__cart-count" data-cart-count hidden></span>`,
  });

  return link;
}

/**
 * @returns {HTMLElement}
 */
function buildAccountArea() {
  const container = el("div", { class: "header__account" });
  renderAccount(container);
  return container;
}

/**
 * @param {Element} container
 */
function renderAccount(container) {
  clear(container);
  const user = getCurrentUser();

  if (!user) {
    container.append(
      el("a", {
        class: "header__account-link",
        text: "Entrar",
        attrs: {
          href: "login.html",
          "data-track": EVENTS.MENU_CLICK,
          "data-track-link-text": "Entrar",
          "data-track-menu-location": "header_account",
        },
      }),
      el("a", {
        class: "header__account-link",
        text: "Crear cuenta",
        attrs: {
          href: "registro.html",
          "data-track": EVENTS.MENU_CLICK,
          "data-track-link-text": "Crear cuenta",
          "data-track-menu-location": "header_account",
        },
      }),
    );
    return;
  }

  const logoutButton = el("button", {
    class: "btn btn--ghost btn--sm",
    text: "Salir",
    attrs: { type: "button" },
  });

  logoutButton.addEventListener("click", () => {
    logout();
    trackLogout();
    showToast("Has cerrado la sesión de demostración.", {
      title: "Sesión cerrada",
      type: "info",
    });
  });

  container.append(
    el("span", {
      class: "header__account-name",
      text: `Hola, ${user.firstName || "alumno"}`,
    }),
    logoutButton,
  );
}

/**
 * Actualiza el badge del carrito.
 */
function updateCartCount() {
  const count = getCartCount();
  const badge = document.querySelector("[data-cart-count]");
  const link = document.querySelector(".header__cart");

  if (badge) {
    badge.textContent = String(count);
    badge.hidden = count === 0;
  }

  if (link) {
    link.setAttribute(
      "aria-label",
      count === 0 ? "Ver carrito, vacío" : `Ver carrito, ${count} curso${count === 1 ? "" : "s"}`,
    );
  }
}

/**
 * @returns {HTMLElement}
 */
function buildHeader() {
  const user = getCurrentUser();

  const brand = el(
    "a",
    {
      class: "brand",
      attrs: {
        href: "index.html",
        "aria-label": "Cursos TCK, inicio",
        "data-track": EVENTS.MENU_CLICK,
        "data-track-link-text": "Inicio",
        "data-track-menu-location": "header_brand",
      },
    },
    [
      el("img", {
        class: "brand__logo",
        attrs: {
          src: "assets/img/logo.svg",
          alt: "",
          width: "36",
          height: "36",
        },
      }),
      el("span", { class: "brand__name", html: 'Cursos <strong>TCK</strong>' }),
    ],
  );

  const userLink = el("a", {
    class: "header__icon-btn header__account-icon",
    attrs: {
      href: "login.html",
      "aria-label": user ? "Mi cuenta" : "Iniciar sesión",
      "data-track": EVENTS.MENU_CLICK,
      "data-track-link-text": user ? "Mi cuenta" : "Iniciar sesión",
      "data-track-menu-location": "header_actions",
    },
    html: icon("user", { size: 20 }),
  });

  const menuButton = el("button", {
    class: "header__icon-btn header__menu-btn",
    attrs: {
      type: "button",
      "aria-controls": "primary-nav",
      "aria-expanded": "false",
      "aria-label": "Abrir menú",
    },
    html: `<span class="menu-icon--open">${icon("menu", { size: 20 })}</span><span class="menu-icon--close">${icon("close", { size: 20 })}</span>`,
  });

  const actions = el("div", { class: "header__actions" }, [
    buildThemeToggle(),
    buildCartLink(),
    userLink,
    buildAccountArea(),
    menuButton,
  ]);

  const header = el(
    "header",
    {
      class: "site-header",
      attrs: { "data-site-header": "true" },
    },
    [el("div", { class: "container header__inner" }, [brand, buildNav(), actions])],
  );

  setupMenu(header, menuButton);

  return header;
}

/**
 * @param {HTMLElement} header
 * @param {HTMLButtonElement} menuButton
 * @returns {{ close: (focus?: boolean) => void }}
 */
function setupMenu(header, menuButton) {
  const nav = header.querySelector("#primary-nav");
  const desktop = window.matchMedia("(min-width: 900px)");

  if (!nav) {
    return { close: () => {} };
  }

  const setOpen = (open, focusButton = false) => {
    if (desktop.matches) {
      nav.hidden = false;
      menuButton.setAttribute("aria-expanded", "false");
      document.body.classList.remove("nav-open");
      return;
    }

    nav.hidden = !open;
    menuButton.setAttribute("aria-expanded", String(open));
    menuButton.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    document.body.classList.toggle("nav-open", open);

    if (open) {
      const firstLink = nav.querySelector("a");
      firstLink?.focus({ preventScroll: true });
    } else if (focusButton) {
      menuButton.focus({ preventScroll: true });
    }
  };

  const sync = () => {
    if (desktop.matches) {
      setOpen(false);
    } else if (menuButton.getAttribute("aria-expanded") !== "true") {
      nav.hidden = true;
    }
  };

  menuButton.addEventListener("click", () => {
    setOpen(menuButton.getAttribute("aria-expanded") !== "true");
  });

  nav.addEventListener("click", (event) => {
    const target = event.target;
    if (target instanceof Element && target.closest("a") && !desktop.matches) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
      setOpen(false, true);
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    if (menuButton.getAttribute("aria-expanded") !== "true") return;
    if (!header.contains(target)) {
      setOpen(false);
    }
  });

  desktop.addEventListener?.("change", sync);

  sync();

  return {
    close: (focusButton = false) => setOpen(false, focusButton),
  };
}

/**
 * Renderiza el header una sola vez.
 */
export function renderHeader() {
  if (document.querySelector("[data-site-header]")) {
    updateCartCount();
    return;
  }

  const skipLink = el("a", {
    class: "skip-link",
    text: "Saltar al contenido",
    attrs: { href: "#main" },
  });

  const header = buildHeader();
  const placeholder = document.querySelector(".header-placeholder");

  if (placeholder) {
    placeholder.replaceWith(skipLink, header);
  } else {
    document.body.prepend(skipLink, header);
  }

  updateCartCount();

  document.addEventListener("tck:cart-change", updateCartCount);
  document.addEventListener("tck:auth-change", () => {
    const account = document.querySelector(".header__account");
    if (account) renderAccount(account);
    updateCartCount();
  });

  window.addEventListener("storage", () => {
    refreshCart();
    updateCartCount();
  });
}

