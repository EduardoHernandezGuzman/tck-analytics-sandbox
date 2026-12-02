# Cursos TCK

Sitio ficticio de una plataforma de cursos online, creado como **entorno de práctica** para implementar desde cero Google Tag Manager, GA4 y Google Ads.

> Sitio ficticio con fines de demostración técnica. No hay backend, pagos reales ni datos reales.

- **12 cursos** ficticios repartidos en cinco áreas.
- Flujos completos de **exploración, lead, registro, carrito y compra simulada**.
- `dataLayer` con eventos y parámetros documentados en [`docs/DATALAYER.md`](docs/DATALAYER.md).
- Panel de debug propio que funciona **sin GTM**: `?debug=1`.
- GTM preparado con un loader único en `js/gtm.js`; sin ID configurado y sin peticiones a Google. Sin GA4/Ads, banner de cookies ni Consent Mode.

## Ramas

- **`main`**: la versión limpia, sin `dataLayer`, sin GTM y sin capa de analítica.
- **`GTM-dataLayer`**: esta rama, con `dataLayer`, panel de debug, atribución, loader de GTM y documentación de eventos.

Para cambiar de versión:

```bash
git switch main            # web limpia
git switch GTM-dataLayer   # esta versión con analítica
```

## Stack y restricciones

- HTML, CSS y JavaScript vanilla.
- **ES Modules nativos**, sin bundler, sin npm y sin paso de build.
- Sin frameworks ni librerías de runtime.
- Una única fuente externa: **Open Sans** desde Google Fonts (con `preconnect`).
- Sitio multipágina estático, pensado para **GitHub Pages** como sitio de proyecto (`/<repo>/`).
- Rutas relativas en todos los enlaces y recursos.
- Ilustraciones SVG propias y gradientes CSS. Sin imágenes con copyright.
- `meta robots noindex, nofollow` en todas las páginas.

## Páginas

| Página | Archivo | Propósito |
|---|---|---|
| Home | `index.html` | Hero, categorías, destacados, promociones, testimonios y práctica |
| Catálogo | `cursos.html` | Búsqueda, filtros, ordenación y tarjetas |
| Detalle | `curso.html?slug=...` | Ficha, temario, mentor, descarga y contacto |
| Lead | `solicitar-informacion.html` | Formulario con atribución y validación |
| Registro | `registro.html` | Alta simulada de usuario |
| Login | `login.html` | Sesión simulada y logout |
| Carrito | `carrito.html` | Líneas, cantidades, cupón y totales |
| Checkout | `checkout.html` | Datos → pago simulado → confirmación |
| Gracias | `gracias.html?type=...` | Conversiones y deduplicación |
| 404 | `404.html` | Página de error con navegación |

La página de gracias publica `generate_lead`, `sign_up` o `purchase` una sola vez por identificador dentro de la sesión.

## Estructura

La raíz del repositorio **es la raíz del sitio**. Se ha evitado una carpeta `cursos-tck/` intermedia para que GitHub Pages publique directamente el contenido del repo y para que las rutas relativas funcionen sin configuración extra.

```
.
├── index.html · cursos.html · curso.html · solicitar-informacion.html
├── registro.html · login.html · carrito.html · checkout.html · gracias.html · 404.html
├── .nojekyll · .editorconfig · .gitignore · README.md
├── docs/
│   └── DATALAYER.md
├── .github/workflows/pages.yml
├── assets/
│   ├── img/                       # logo, favicon y hero SVG
│   └── docs/plan-de-estudios.pdf  # PDF ficticio para file_download
├── css/
│   ├── main.css                   # solo @import de capas
│   ├── base/                      # tokens, reset y tipografía
│   ├── layout/                    # container, grid, header y footer
│   ├── components/                # botones, cards, formularios, modal, toast…
│   └── pages/                     # estilos por vista
└── js/
    ├── main.js                    # bootstrap: debug, page_data, header/footer
    ├── gtm.js                     # punto único de carga futura de GTM
    ├── config/                    # site.config.js y events.schema.js
    ├── analytics/                 # dataLayer, tracker, declarativa, atribución, userData, debug
    ├── data/courses.js            # única fuente de datos del catálogo
    ├── services/                  # storage, cart, session, conversions y filtros
    ├── components/                # header, footer, tarjetas, modal, toast, iconos…
    ├── pages/                     # un módulo por vista
    └── utils/                     # dom, format, validators, url, id, theme, boot
```

### Archivos añadidos respecto a la estructura propuesta

Todos tienen una responsabilidad concreta:

- `js/gtm.js`: loader clásico y único para el futuro contenedor de GTM. Con `GTM_ID` vacío no hace nada ni genera peticiones.
- `js/analytics/ecommerce.js`: conversión de cursos y carrito a items GA4.
- `js/services/conversions.js`: persistencia temporal de leads, registros y pedidos + flags anti-duplicado.
- `js/services/catalog.js`: filtrado, ordenación y conteos puros del catálogo.
- `js/components/courseArt.js`: generación de portadas SVG únicas por curso.
- `js/utils/boot.js`: sincroniza el bootstrap común con los módulos de página para que `page_data` siempre se publique primero.
- `js/utils/theme.js`: tema claro/oscuro persistido.
- `assets/docs/`: PDF de demostración para el evento `file_download`.
- `.opencode/skills/professional/`: skill de sistema de diseño usada durante el desarrollo.

## Ejecución en local

Los módulos ES **no funcionan con `file://`**. Sirve el repo por HTTP:

```bash
python3 -m http.server 8080
# Abre http://localhost:8080/
```

Alternativas:

- Extensión **Live Server** de VS Code.
- Cualquier servidor estático (`npx serve`, `caddy file-server`, etc.).

La página 404 se puede abrir directamente en `http://localhost:8080/404.html`.

## Cómo practicar

### Panel de debug

Añade `?debug=1` a cualquier URL:

- Se activa durante la sesión en `sessionStorage`.
- Muestra cada push con nombre, hora, JSON expandible y avisos de validación.
- Incluye botones para copiar el `dataLayer` y vaciarlo.
- Repite el mismo detalle en `console.groupCollapsed`.
- `?debug=0` lo desactiva.

El panel intercepta `dataLayer.push` y funciona sin GTM instalado.

### Reiniciar demo

El botón **Reiniciar demo** del footer borra el estado de la demo en `localStorage` y `sessionStorage`: carrito, usuario, atribución, leads, registros, pedidos y flags de conversión. Se conservan las preferencias de tema y de debug.

### Atribución

Prueba una entrada con UTMs y click IDs:

```
index.html?utm_source=newsletter&utm_medium=email&utm_campaign=lanzamiento&gclid=demo-gclid
```

La primera atribución se guarda en `sessionStorage` y viaja con `generate_lead`, `sign_up` y `purchase`. El formulario de lead también la vuelca en campos ocultos.

### Flujos recomendados

1. **Lead**: home → detalle → solicitar información → gracias (`type=lead`).
2. **Registro**: registro → gracias (`type=signup`).
3. **Compra**: detalle → añadir al carrito → cupón `TCK10` → checkout → gracias (`type=purchase`).
4. **Deduplicación**: recarga `gracias.html` y comprueba que la conversión no se repite.
5. **Debug**: repite los flujos con `?debug=1` y revisa el orden de eventos.

## Integración con GTM

GTM **no está activo**, pero el punto de carga está preparado en un único archivo: `js/gtm.js`.

- `window.dataLayer = window.dataLayer || []` sigue inicializándose inline en el `<head>` antes de cualquier otro script.
- Cada página incluye una única referencia local, justo después de esa inicialización:
  ```html
  <script src="js/gtm.js"></script>
  ```
- Todo el futuro snippet/ID de GTM vive solo en `js/gtm.js`. Mientras `GTM_ID` esté vacío no se hace ninguna petición a `googletagmanager.com`.
- Para activar GTM más adelante: rellena `GTM_ID` en `js/gtm.js`. No hay que volver a tocar los HTML.
- El fallback `<noscript>` oficial no se puede centralizar desde un archivo externo. Se omite intencionadamente porque esta demo necesita JavaScript; si se quisiera, habría que repetirlo en cada página o pasar a un build con plantillas.
- No hay tags, triggers, variables, banner de cookies ni Consent Mode.

La especificación completa de eventos está en [`docs/DATALAYER.md`](docs/DATALAYER.md).

## Despliegue en GitHub Pages

1. Sube el repositorio a GitHub con la rama `main`.
2. En **Settings → Pages**, elige **Source: GitHub Actions**.
3. El workflow [`.github/workflows/pages.yml`](.github/workflows/pages.yml) se ejecuta en cada push a `main` (o `master`) y también manualmente.
4. La URL será `https://<usuario>.github.io/<repo>/`.

Consideraciones:

- El workflow copia el sitio a `_site/` y excluye `.git`, `.github` y `.opencode` del artefacto publicado.
- `.nojekyll` evita el procesamiento de Jekyll.
- Todas las rutas del HTML son relativas, así que funcionan en un sitio de proyecto.
- `404.html` calcula en tiempo de ejecución la base del proyecto (`/<repo>/`) para que sus recursos y enlaces funcionen también en rutas profundas. Es la única excepción de “ruta absoluta”, generada dinámicamente y pensada para GitHub Pages.
- Si algún día se usa un dominio propio en la raíz, revisa esa heurística del 404.

## Decisiones de arquitectura

- **Raíz del repo = raíz del sitio**, para publicar sin build y sin mover archivos.
- **HTML estructura, CSS presentación, JS comportamiento.** Sin estilos ni handlers inline.
- **Analítica centralizada**: las páginas y componentes nunca llaman a `dataLayer.push` directamente; usan `js/analytics/tracker.js`.
- **Envelope común** inyectado por `tracker.js` en todos los eventos (`event_id`, `event_timestamp`, `page_type`, `page_name`, etc.).
- **Ecommerce** siempre precedido de `dataLayer.push({ ecommerce: null })`.
- **Conversiones en `gracias.html`**, con datos guardados en `sessionStorage` y flag anti-duplicado por `lead_id`, `signup_id` o `transaction_id`.
- **`user_data` hasheado** con Web Crypto (SHA-256) y normalización previa. Si el hash falla, el flujo continúa sin `user_data`.
- **Atribución first-touch** en `sessionStorage`.
- **Tracking declarativo** para clics simples (`data-track-*`) y programático para lógica con estado (carrito, ecommerce, validación).
- **`page_data`** se publica antes que los eventos de página mediante `js/utils/boot.js`; el panel de debug se inicializa antes de ese primer push.
- **CLS**: un placeholder de la altura del header reserva el espacio antes de que el header sticky se renderice; el catálogo y la ficha muestran skeletons.
- **Cupón y precios**: `TCK10` aplica un 10 %; los precios incluyen IVA (21 %). `purchase.tax` es la parte de IVA incluida en el total.
- **Valor de lead**: 10 % del precio del curso, con mínimo de 25 EUR. **Valor de registro**: 5 EUR. Son valores de práctica para conversiones.
- **Promociones**: `view_promotion` y `select_promotion` se publican con parámetros en la raíz (no dentro de `ecommerce`) para practicar el mapeo en GTM.
- **Cantidades**: aumentar cantidad emite `add_to_cart` de una unidad; reducir o quitar emite `remove_from_cart`. Vaciar el carrito emite un `remove_from_cart` con todas las líneas.
- **`begin_checkout`** se emite al cargar el checkout con carrito; **`add_payment_info`** al confirmar el método de pago.
- **`purchase`** incluye `payment_type`, `coupon`, `tax`, `items`, `user_data` y `attribution`.
- **Tema y debug** no se borran con “Reiniciar demo” porque son preferencias de la sesión, no estado del flujo.

### Sistema de diseño

Se ha usado la skill local [`professional`](.opencode/skills/professional/SKILL.md) como base:

- Tokens semánticos en `css/base/tokens.css` (colores, espaciado base 4 px, radios 2/4/8/full, sombras, z-index).
- Tipografía Open Sans con escala fluida `clamp()`.
- Componentes según los módulos de la skill: botones, cards, inputs, badges, accordion, modal, toast, avatar, alerts.
- Adaptación de marca: violeta/índigo como primario y ámbar como acento, manteniendo la estructura y reglas del sistema.
- Modo claro/oscuro automático con override manual persistido.
- BEM, mobile-first, focus visible y `prefers-reduced-motion`.

## Convenciones de código

- Nombres de archivos y funciones en inglés; contenido de interfaz en español.
- BEM para CSS (`bloque__elemento--modificador`).
- Variables y funciones con nombres descriptivos; constantes para eventos y claves.
- JSDoc en funciones públicas.
- Acceso a storage siempre a través de `js/services/storage.js` y con `try/catch`.
- Sin `console.log` sueltos: los avisos van por el logger del panel de debug y `console.warn/error` justificados.
- Sin dependencias de runtime ni build.

### Commits

Se sigue una variante de **Conventional Commits**:

```
feat(design): add TCK design tokens and components
feat(analytics): implement dataLayer tracker and debug panel
feat(pages): build catalog, course detail and cart flows
docs: document dataLayer events and GitHub Pages deployment
fix(cart): update header badge after cart changes
chore: add Pages workflow and project configuration
```

## Verificación realizada

- Navegación por las diez páginas sin errores de consola en Chromium.
- `page_data` primero y sin duplicados en cada carga.
- Flujos de lead, registro y compra completados con `?debug=1`.
- Conversiones deduplicadas al recargar `gracias.html`.
- Ecommerce con `ecommerce: null` previo en todos los eventos.
- Panel de debug: copiar, limpiar, validación y reactivación sin GTM.
- Mobile: menú accesible, filtros desplegables y panel colapsado.
- Tema oscuro persistente y reset de demo sin borrar preferencias.
- Sin avisos de validación del esquema en los flujos principales.
- Con `GTM_ID` vacío no se realiza ninguna petición a `googletagmanager.com`; el loader se carga localmente y no altera el dataLayer.

## Limitaciones

- No hay backend, autenticación real, pagos ni envíos de email.
- Los datos de usuario y pedidos viven en el navegador y se pierden al borrar el almacenamiento.
- El sitio está marcado `noindex, nofollow` y no debe usarse como web real.
- La configuración de tags/triggers de GTM, GA4 y Ads queda fuera del alcance de este repositorio; el loader está preparado en `js/gtm.js`.

## Créditos

Contenido y marcas ficticias. Sistema de diseño basado en la skill local `professional` (TypeUI) incluida en `.opencode/skills/professional/`. Tipografía Open Sans de Google Fonts.
