/**
 * Footer renderizado desde JS. Incluye el aviso de demo y el reset local.
 */
import { SITE } from "../config/site.config.js";
import { clearDemoStorage } from "../services/storage.js";
import { el } from "../utils/dom.js";
import { icon } from "./icons.js";

/**
 * @param {string} label
 * @param {string} href
 * @returns {HTMLElement}
 */
function footerLink(label, href) {
  return el("a", {
    class: "footer__link",
    text: label,
    attrs: { href },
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
      title: "Borra carrito, sesión y datos de la demo",
    },
  });

  resetButton.addEventListener("click", () => {
    clearDemoStorage();
    window.location.reload();
  });

  const demoColumn = el("div", {}, [
    el("h2", { class: "footer__heading", text: "Entorno de práctica" }),
    el("div", { class: "footer__links" }, [
      footerLink("Cómo funciona", "index.html#como-funciona"),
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
      footerLink("Todos los cursos", "cursos.html"),
      footerLink("Marketing Digital", "cursos.html?area=marketing-digital"),
      footerLink("Datos & Analítica", "cursos.html?area=datos-analitica"),
      footerLink("Diseño & UX", "cursos.html?area=diseno-ux"),
      footerLink("Desarrollo", "cursos.html?area=desarrollo"),
    ]),
    footerColumn("Plataforma", [
      footerLink("Solicitar información", "solicitar-informacion.html"),
      footerLink("Crear cuenta", "registro.html"),
      footerLink("Iniciar sesión", "login.html"),
      footerLink("Carrito", "carrito.html"),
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
