/**
 * Footer renderizado desde JS. Incluye el aviso de demo y el reset local.
 */
import { SITE } from "../config/site.config.js";
import { EVENTS } from "../config/events.schema.js";
import { clearDemoStorage } from "../services/storage.js";
import { el } from "../utils/dom.js";
import { icon } from "./icons.js";

/**
 * @param {string} label
 * @param {string} href
 * @param {string} location
 * @returns {HTMLElement}
 */
function footerLink(label, href, location) {
  return el("a", {
    class: "footer__link",
    text: label,
    attrs: {
      href,
      "data-track": EVENTS.MENU_CLICK,
      "data-track-link-text": label,
      "data-track-menu-location": location,
    },
  });
}

/**
 * @param {string} title
 * @param {HTMLElement[]} links
 * @returns {HTMLElement}
 */
function footerColumn(title, links) {
  return el("div", {}, [
    el("h2", { class: "footer__heading", text: title }),
    el("nav", { class: "footer__links", attrs: { "aria-label": title } }, links),
  ]);
}

/**
 * @returns {HTMLElement}
 */
function buildFooter() {
  const brand = el("div", { class: "footer__brand" }, [
    el(
      "a",
      {
        class: "brand",
        attrs: {
          href: "index.html",
          "aria-label": "Cursos TCK, inicio",
          "data-track": EVENTS.MENU_CLICK,
          "data-track-link-text": "Cursos TCK",
          "data-track-menu-location": "footer_brand",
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
            loading: "lazy",
          },
        }),
        el("span", { class: "brand__name", html: 'Cursos <strong>TCK</strong>' }),
      ],
    ),
    el("p", {
      text: "Formación práctica en marketing, datos, diseño y producto para impulsar tu carrera digital.",
    }),
  ]);

  const resetButton = el("button", {
    class: "footer__reset",
    text: "Reiniciar demo",
    attrs: {
      type: "button",
      "data-reset-demo": "true",
      title: "Borra carrito, sesión y flags de la demo",
    },
  });

  resetButton.addEventListener("click", () => {
    clearDemoStorage();
    window.location.reload();
  });

  const demoColumn = el("div", {}, [
    el("h2", { class: "footer__heading", text: "Entorno de práctica" }),
    el("div", { class: "footer__links" }, [
      footerLink("Cómo funciona", "index.html#como-funciona", "footer_practice"),
      footerLink("Abrir panel de debug", "index.html?debug=1#practica", "footer_practice"),
      el(
        "a",
        {
          class: "footer__link",
          attrs: {
            href: SITE.externalAgencyUrl,
            target: "_blank",
            rel: "noopener noreferrer",
          },
        },
        [SITE.externalAgencyName, el("span", { class: "footer__external-icon", html: icon("external-link", { size: 12 }) })],
      ),
      resetButton,
    ]),
  ]);

  const grid = el("div", { class: "footer__grid" }, [
    brand,
    footerColumn("Explora", [
      footerLink("Todos los cursos", "cursos.html", "footer_explore"),
      footerLink("Marketing Digital", "cursos.html?area=marketing-digital", "footer_explore"),
      footerLink("Datos & Analítica", "cursos.html?area=datos-analitica", "footer_explore"),
      footerLink("Diseño & UX", "cursos.html?area=diseno-ux", "footer_explore"),
      footerLink("Desarrollo", "cursos.html?area=desarrollo", "footer_explore"),
    ]),
    footerColumn("Plataforma", [
      footerLink("Solicitar información", "solicitar-informacion.html", "footer_platform"),
      footerLink("Crear cuenta", "registro.html", "footer_platform"),
      footerLink("Iniciar sesión", "login.html", "footer_platform"),
      footerLink("Carrito", "carrito.html", "footer_platform"),
    ]),
    demoColumn,
  ]);

  const bottom = el("div", { class: "footer__bottom" }, [
    el("p", { class: "footer__demo" }, [
      el("span", { class: "footer__demo-dot", attrs: { "aria-hidden": "true" } }),
      `Sitio ficticio con fines de demostración técnica · ${new Date().getFullYear()} Cursos TCK`,
    ]),
    el("div", { class: "footer__actions" }, [
      el("span", { text: "Datos de práctica · sin backend real" }),
    ]),
  ]);

  return el("footer", { class: "site-footer", attrs: { "data-site-footer": "true" } }, [
    el("div", { class: "container" }, [grid, bottom]),
  ]);
}

/**
 * Añade el footer al final del documento una sola vez.
 */
export function renderFooter() {
  if (document.querySelector("[data-site-footer]")) return;
  document.body.append(buildFooter());
}
