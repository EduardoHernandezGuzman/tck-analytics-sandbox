# Cursos TCK — web base

Sitio ficticio de una plataforma de cursos online. Esta rama contiene la versión base del proyecto: una demo estática completa, sin capa de analítica. La rama `GTM-dataLayer` añade `dataLayer`, panel de debug, atribución y loader de GTM.

> Sitio ficticio con fines de demostración técnica. No hay backend, pagos reales ni datos reales.

## Ramas

- **`main`**: esta rama, la web base sin `dataLayer`, sin GTM y sin capa de analítica.
- **`GTM-dataLayer`**: rama de práctica que añade la capa de analítica, el panel de debug, la atribución y el loader preparado para GTM. Cuelga de `main`.

Para cambiar de versión:

```bash
git switch main            # web limpia
git switch GTM-dataLayer   # web con dataLayer y GTM preparado
```

## Stack y restricciones

- HTML, CSS y JavaScript vanilla.
- **ES Modules nativos**, sin bundler, sin npm y sin paso de build.
- Sin frameworks ni librerías de runtime.
- Una única fuente externa: **Open Sans** de Google Fonts, con `preconnect`.
- Sitio multipágina estático, pensado para **GitHub Pages** como sitio de proyecto (`/<repo>/`).
- Rutas relativas en todos los enlaces y recursos.
- Ilustraciones SVG propias y gradientes CSS. Sin imágenes con copyright.
- `meta robots noindex, nofollow` en todas las páginas.

## Páginas

| Página | Archivo | Propósito |
|---|---|---|
| Home | `index.html` | Hero, categorías, cursos destacados, promociones y testimonios |
| Catálogo | `cursos.html` | Búsqueda, filtros y ordenación |
| Detalle | `curso.html?slug=...` | Ficha, temario, mentor, descarga y contacto |
| Solicitar información | `solicitar-informacion.html` | Formulario de lead con validación en cliente |
| Registro | `registro.html` | Alta simulada de usuario |
| Login | `login.html` | Sesión simulada y logout |
| Carrito | `carrito.html` | Líneas, cantidades, cupón y totales |
| Checkout | `checkout.html` | Datos → pago simulado → confirmación |
| Gracias | `gracias.html?type=...` | Resumen de lead, registro o compra |
| 404 | `404.html` | Página de error |

La página de gracias lee los datos guardados en `sessionStorage` y muestra el resumen correspondiente. No se envía nada a ningún servidor.

## Flujos funcionales

1. **Lead**: home o ficha → solicitar información → gracias.
2. **Registro**: crear cuenta → gracias.
3. **Compra**: añadir al carrito → cupón `TCK10` → checkout → gracias.

Todo el estado de la demo se guarda en `localStorage`/`sessionStorage`:

- Carrito.
- Usuario simulado.
- Tema claro/oscuro.
- Lead, registro y pedido pendientes para la página de gracias.

El botón **Reiniciar demo** del footer borra ese estado y conserva la preferencia de tema.

## Estructura

La raíz del repositorio es la raíz del sitio.

```
.
├── index.html · cursos.html · curso.html · solicitar-informacion.html
├── registro.html · login.html · carrito.html · checkout.html · gracias.html · 404.html
├── .nojekyll · .editorconfig · .gitignore · README.md
├── .github/workflows/pages.yml
├── assets/
│   ├── img/                       # logo, favicon y hero SVG
│   └── docs/plan-de-estudios.pdf  # PDF ficticio de demostración
├── css/
│   ├── main.css                   # solo @import de capas
│   ├── base/                      # tokens, reset y tipografía
│   ├── layout/                    # container, grid, header y footer
│   ├── components/                # botones, cards, formularios, modal, toast…
│   └── pages/                     # estilos por vista
└── js/
    ├── main.js                    # bootstrap: header, footer y tema
    ├── config/site.config.js
    ├── data/courses.js            # única fuente de datos del catálogo
    ├── services/                  # storage, cart, session y conversions
    ├── components/                # header, footer, tarjetas, modal, toast, iconos…
    ├── pages/                     # un módulo por vista
    └── utils/                     # dom, format, validators, url, id y theme
```

## Ejecución en local

Los módulos ES no funcionan con `file://`. Sirve el repositorio por HTTP:

```bash
python3 -m http.server 8080
# Abre http://localhost:8080/
```

Alternativas: Live Server en VS Code o cualquier servidor estático. La página 404 puede abrirse en `http://localhost:8080/404.html`.

## Diseño

- Sistema de diseño basado en la skill local [`professional`](.opencode/skills/professional/SKILL.md).
- Tokens semánticos en `css/base/tokens.css`.
- Tipografía Open Sans con escala fluida `clamp()`.
- Componentes: botones, cards, formularios, badges, accordion, modal, toast, avatares.
- Paleta TCK: violeta/índigo como primario y ámbar como acento.
- Modo claro/oscuro automático con override manual persistido.
- Mobile-first, BEM, foco visible y `prefers-reduced-motion`.
- Header sticky con menú móvil accesible.
- Placeholder de altura del header para evitar saltos de layout.

## Despliegue en GitHub Pages

1. Sube el repositorio a GitHub con la rama `main`.
2. En **Settings → Pages**, elige **Source: GitHub Actions**.
3. El workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) se ejecuta en cada push a `main` y también manualmente.
4. La URL será `https://<usuario>.github.io/<repo>/`.

Consideraciones:

- El workflow copia el sitio a `_site/` y excluye `.git`, `.github`, `.opencode`, `.DS_Store` y `_site`.
- `.nojekyll` evita el procesamiento de Jekyll.
- Las rutas del HTML son relativas.
- `404.html` calcula en tiempo de ejecución la base del proyecto (`/<repo>/`) para funcionar en rutas profundas.
- El workflow despliega `main`. La rama `GTM-dataLayer` no se despliega salvo que cambies la fuente en Pages o añadas un workflow específico.

## Convenciones de código

- HTML estructura, CSS presentación, JS comportamiento. Sin estilos ni handlers inline.
- BEM para CSS (`bloque__elemento--modificador`).
- Un módulo por responsabilidad en `js/`.
- JSDoc en funciones públicas.
- Acceso a storage siempre mediante `js/services/storage.js` y con `try/catch`.
- Sin `console.log` sueltos.
- Sin dependencias de runtime ni build.

### Commits

Convención tipo Conventional Commits:

```
feat: add course catalog and checkout flow
fix(cart): keep coupon after quantity change
docs: update local setup
chore: update Pages workflow
```

## Verificación

- Navegación por las diez páginas sin errores de consola.
- Flujos de lead, registro, carrito y compra completados en local.
- Página de gracias renderizando el resumen desde `sessionStorage`.
- Cupón `TCK10`, cantidades y totales.
- Responsive sin overflow horizontal en móvil, tablet y escritorio.
- Modo oscuro persistente y reset de demo.
- Sin peticiones a servicios de analítica.

## Limitaciones

- No hay backend, autenticación real, pagos ni envíos de email.
- Los datos viven en el navegador y se pierden al borrar el almacenamiento.
- El sitio está marcado `noindex, nofollow` y no debe usarse como web real.
- La versión con analítica y GTM preparado está en la rama `GTM-dataLayer`.

## Créditos

Contenido y marcas ficticias. Sistema de diseño basado en la skill local `professional` (TypeUI). Tipografía Open Sans de Google Fonts.
