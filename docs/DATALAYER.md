# Data Layer · Cursos TCK

Documento de referencia del entorno de práctica. Describe **qué se publica, cuándo, desde qué archivo y con qué parámetros**. No explica cómo configurar GTM, GA4 ni Google Ads.

Para inspeccionar los pushes en vivo:

- Activa `?debug=1` en cualquier URL.
- Abre la consola: cada push aparece en un `console.groupCollapsed`.
- El panel flotante permite copiar el `dataLayer` y vaciarlo.
- `?debug=0` desactiva el modo debug durante la sesión.

Todos los ejemplos incluyen el **envelope común** para que sean pushes completos. Los valores de identificadores y hashes son placeholders válidos.

## Convenciones

- Nombres de eventos y parámetros en `snake_case`.
- Valores monetarios como `number`, nunca string.
- Moneda fija de la demo: `EUR`.
- Antes de cada evento ecommerce se publica un push independiente:

```json
{ "ecommerce": null }
```

- Los eventos se validan contra `js/config/events.schema.js` cuando el modo debug está activo. Si falta un parámetro obligatorio, se avisa por consola y en el panel.
- Las conversiones no se duplican al recargar: `generate_lead`, `sign_up` y `purchase` se publican una sola vez por identificador dentro de la sesión.
- No se publica un `page_view` propio: ese evento queda para GA4 a través de GTM.

## Envelope común

`tracker.js` añade estos campos a todos los eventos.

| Campo | Tipo | Obligatorio | Descripción |
|---|---|---|---|
| `event_id` | string (UUID v4) | Sí | Identificador único del push |
| `event_timestamp` | string (ISO 8601) | Sí | Momento del push |
| `page_type` | string | Sí | Tipo de página (ver tabla) |
| `page_name` | string | Sí | Nombre legible de la página |
| `site_language` | string | Sí | `es` |
| `site_name` | string | Sí | `cursos_tck` |
| `user_logged_in` | boolean | Sí | Sesión simulada activa o no |
| `user_id` | string | No | Solo con sesión. ID interno `TCK-U-...`; nunca el email |

### Contexto de página

| `page_type` | Página | `page_category` |
|---|---|---|
| `home` | Home | `navegacion` |
| `category` | Catálogo | `ecommerce` |
| `product` | Detalle de curso | `ecommerce` |
| `lead_form` | Solicitar información | `captacion` |
| `signup` | Registro | `cuenta` |
| `login` | Login | `cuenta` |
| `cart` | Carrito | `ecommerce` |
| `checkout` | Checkout | `ecommerce` |
| `thank_you` | Gracias | `conversion` |
| `error_404` | 404 | `sistema` |

## Items de ecommerce

Cada `item` se construye en `js/analytics/ecommerce.js` a partir de `js/data/courses.js`.

| Campo | Tipo | Obligatorio | Origen |
|---|---|---|---|
| `item_id` | string | Sí | `course.id` (ej. `TCK-ANA-201`) |
| `item_name` | string | Sí | Nombre del curso |
| `item_category` | string | Sí | Área (`course.area`) |
| `item_category2` | string | Sí | Modalidad (`Online`, `Presencial`, `Híbrido`) |
| `item_category3` | string | Sí | Nivel (`Iniciación`, `Intermedio`, `Avanzado`) |
| `item_brand` | string | Sí | `Cursos TCK` |
| `item_variant` | string | Sí | Edición/convocatoria (`Enero 2027`, etc.) |
| `price` | number | Sí | Precio unitario con IVA incluido |
| `quantity` | number | Sí | Unidades de la línea |
| `index` | number | Sí | Posición en el listado o carrito |
| `discount` | number | Según contexto | Descuento de la línea (unitario × cantidad) |
| `coupon` | string | No | Código aplicado (`TCK10`) |
| `item_list_id` | string | No | ID del listado (home, catálogo, relacionados) |
| `item_list_name` | string | No | Nombre del listado |

Notas:

- Los precios se consideran **IVA incluido**.
- `value` es el importe total tras descuentos e impuestos incluidos.
- `purchase.tax` es la parte de IVA incluida en `value` (21 %).
- `discount` se reparte por línea; si hay cupón, cada item incluye `coupon`.

## Atribución

`js/analytics/attribution.js` captura la **primera** atribución de la sesión y la guarda en `sessionStorage` bajo `tck:attribution`.

Parámetros capturados:

| Campo | Tipo |
|---|---|
| `utm_source` | string |
| `utm_medium` | string |
| `utm_campaign` | string |
| `utm_term` | string |
| `utm_content` | string |
| `gclid` | string |
| `gbraid` | string |
| `wbraid` | string |
| `landing_page` | string |
| `referrer` | string |
| `captured_at` | string (ISO 8601) |

Se adjunta como objeto `attribution` en `generate_lead`, `sign_up` y `purchase`. El formulario de lead también vuelca los valores en campos ocultos.

## user_data para Enhanced Conversions

`js/analytics/userData.js` normaliza y hashea con SHA-256:

- Email: minúsculas y sin espacios.
- Teléfono: dígitos en formato E.164 aproximado.
- Nombre y apellidos: sin acentos ni puntuación, minúsculas y espacios colapsados.

Objeto publicado:

```json
{
  "sha256_email_address": "<hash>",
  "sha256_phone_number": "<hash>",
  "sha256_first_name": "<hash>",
  "sha256_last_name": "<hash>"
}
```

- Solo se incluyen los campos disponibles.
- Nunca se publica el dato en claro.
- Si `crypto.subtle` falla, la conversión se publica sin `user_data` y el flujo continúa.

## Remarketing

`page_data` incluye campos de remarketing cuando aplica:

| Campo | Tipo | Páginas |
|---|---|---|
| `ecomm_prodid` | string[] | Home, catálogo, producto, carrito y checkout |
| `ecomm_pagetype` | string | `home`, `category`, `product`, `cart`, `purchase` |
| `ecomm_totalvalue` | number | Producto, catálogo, carrito y checkout |

- En producto: ID del curso y precio.
- En carrito/checkout: IDs de las líneas y total.
- En home/catálogo: todos los IDs del catálogo.

---

## Eventos de navegación y engagement

### `page_data`

- **Cuándo:** en cada carga, lo antes posible. Se publica antes de renderizar header/footer y antes de los eventos de página.
- **Emisor:** `js/main.js` → `tracker.trackPageData()`.
- **Uso previsto:** contexto de página, segmentación y remarketing dinámico. No sustituye a `page_view`.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `event` | string (`page_data`) | Sí |
| envelope | object | Sí |
| `page_category` | string | Sí |
| `page_language` | string | Sí |
| `ecomm_prodid` | string[] | No |
| `ecomm_pagetype` | string | No |
| `ecomm_totalvalue` | number | No |

```json
{
  "event": "page_data",
  "event_id": "9f2d6a8c-8f0b-4a71-9a1c-1f29c2d6e001",
  "event_timestamp": "2026-11-19T10:15:00.000Z",
  "page_type": "product",
  "page_name": "Analítica Web con GA4",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "page_category": "ecommerce",
  "page_language": "es",
  "ecomm_pagetype": "product",
  "ecomm_prodid": ["TCK-ANA-201"],
  "ecomm_totalvalue": 890
}
```

### `menu_click`

- **Cuándo:** clic en un enlace de navegación de header, footer o breadcrumbs marcado con `data-track="menu_click"`.
- **Emisor:** `js/analytics/declarative.js`.
- **Uso previsto:** analizar la navegación interna.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `link_text` | string | Sí |
| `link_url` | string | Sí |
| `menu_location` | string | Sí |

```json
{
  "event": "menu_click",
  "event_id": "a1b2c3d4-1111-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:16:00.000Z",
  "page_type": "home",
  "page_name": "Inicio",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "link_text": "Cursos",
  "link_url": "http://localhost:8080/cursos.html",
  "menu_location": "header_primary"
}
```

### `cta_click`

- **Cuándo:** clic en CTAs con `data-track="cta_click"` (hero, banners, estados vacíos, categorías, checkout…).
- **Emisor:** `js/analytics/declarative.js`.
- **Uso previsto:** rendimiento de llamadas a la acción.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `cta_text` | string | Sí |
| `cta_location` | string | Sí |
| `cta_type` | string | Sí |
| `link_url` | string | No |

```json
{
  "event": "cta_click",
  "event_id": "a1b2c3d4-2222-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:16:30.000Z",
  "page_type": "home",
  "page_name": "Inicio",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "cta_text": "Explorar cursos",
  "cta_location": "hero",
  "cta_type": "primary",
  "link_url": "http://localhost:8080/cursos.html"
}
```

### `view_promotion`

- **Cuándo:** un banner promocional de la home entra en viewport (50 % visible). Una vez por banner y carga.
- **Emisor:** `js/pages/home.js` → `tracker.trackPromotion()`.
- **Uso previsto:** rendimiento de promociones.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `promotion_id` | string | Sí |
| `promotion_name` | string | Sí |
| `creative_name` | string | Sí |
| `location_id` | string | Sí |
| `items` | object[] | No |

```json
{
  "event": "view_promotion",
  "event_id": "a1b2c3d4-3333-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:17:00.000Z",
  "page_type": "home",
  "page_name": "Inicio",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "promotion_id": "PROMO-GA4-2027",
  "promotion_name": "Analítica con GA4",
  "creative_name": "banner_home_ga4",
  "location_id": "home_promo_1"
}
```

### `select_promotion`

- **Cuándo:** clic en el CTA de un banner promocional.
- **Emisor:** `js/pages/home.js` → `tracker.trackPromotion()`.
- **Uso previsto:** interés generado por una promoción.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `promotion_id` | string | Sí |
| `promotion_name` | string | Sí |
| `creative_name` | string | Sí |
| `location_id` | string | Sí |
| `items` | object[] | No |

```json
{
  "event": "select_promotion",
  "event_id": "a1b2c3d4-4444-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:17:30.000Z",
  "page_type": "home",
  "page_name": "Inicio",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "promotion_id": "PROMO-TCK10-2027",
  "promotion_name": "Cupón TCK10",
  "creative_name": "banner_home_cupon",
  "location_id": "home_promo_2"
}
```

### `search`

- **Cuándo:** búsqueda no vacía en el catálogo (submit o input con debounce de 350 ms; se evita repetir el mismo término en menos de 1,5 s).
- **Emisor:** `js/pages/catalog.js` → `tracker.trackSearch()`.
- **Uso previsto:** intención de búsqueda y calidad del catálogo.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `search_term` | string | Sí |
| `results_count` | number | Sí |

```json
{
  "event": "search",
  "event_id": "a1b2c3d4-5555-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:18:00.000Z",
  "page_type": "category",
  "page_name": "Catálogo de cursos",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "search_term": "sql",
  "results_count": 1
}
```

### `filter_apply`

- **Cuándo:** cambio de filtro u ordenación, eliminación de un chip, limpieza de filtros o eliminación del término de búsqueda.
- **Emisor:** `js/pages/catalog.js` → `tracker.trackFilter()`.
- **Uso previsto:** entender qué filtros usa el usuario y con qué resultado.

| Parámetro | Tipo | Obligatorio | Valores |
|---|---|---|---|
| `filter_type` | string | Sí | `area`, `modality`, `level`, `price`, `sort`, `query`, `clear_all` |
| `filter_value` | string | Sí | Valor aplicado o `all` |
| `results_count` | number | Sí | Resultados tras aplicar |

```json
{
  "event": "filter_apply",
  "event_id": "a1b2c3d4-6666-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:18:30.000Z",
  "page_type": "category",
  "page_name": "Catálogo de cursos",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "filter_type": "modality",
  "filter_value": "presencial",
  "results_count": 2
}
```

### `file_download`

- **Cuándo:** clic en «Plan de estudios (PDF)» en la ficha de curso.
- **Emisor:** `js/pages/course.js` → `tracker.trackFileDownload()`.
- **Uso previsto:** interés en materiales del curso.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `file_name` | string | Sí |
| `file_extension` | string | Sí |
| `link_text` | string | Sí |
| `course_id` | string | No |

```json
{
  "event": "file_download",
  "event_id": "a1b2c3d4-7777-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:19:00.000Z",
  "page_type": "product",
  "page_name": "Analítica Web con GA4",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "file_name": "plan-de-estudios.pdf",
  "file_extension": "pdf",
  "link_text": "Plan de estudios (PDF)",
  "course_id": "TCK-ANA-201"
}
```

### `contact_click`

- **Cuándo:** clic en enlaces de WhatsApp, teléfono o email marcados con `data-track="contact_click"`.
- **Emisor:** `js/analytics/declarative.js`.
- **Uso previsto:** intención de contacto directo.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `contact_method` | string (`whatsapp`, `telefono`, `email`) | Sí |
| `link_text` | string | Sí |

```json
{
  "event": "contact_click",
  "event_id": "a1b2c3d4-8888-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:19:30.000Z",
  "page_type": "product",
  "page_name": "Analítica Web con GA4",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "contact_method": "telefono",
  "link_text": "Teléfono"
}
```

### `scroll_depth`

- **Cuándo:** al alcanzar 25, 50, 75 y 90 % de scroll. Una vez por umbral y carga.
- **Emisor:** `js/main.js` → `tracker.trackScrollDepth()`.
- **Uso previsto:** engagement y profundidad de lectura.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `percent_scrolled` | number | Sí |

```json
{
  "event": "scroll_depth",
  "event_id": "a1b2c3d4-9999-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:20:00.000Z",
  "page_type": "home",
  "page_name": "Inicio",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "percent_scrolled": 50
}
```

### `outbound_click`

- **Cuándo:** clic en un enlace http(s) a otro dominio que no tenga `data-track`.
- **Emisor:** `js/analytics/declarative.js` → `tracker.trackOutbound()`.
- **Uso previsto:** salidas hacia dominios externos.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `link_url` | string | Sí |
| `link_domain` | string | Sí |
| `link_text` | string | No |

```json
{
  "event": "outbound_click",
  "event_id": "a1b2c3d4-aaaa-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:20:30.000Z",
  "page_type": "home",
  "page_name": "Inicio",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "link_url": "https://www.thecocktail.com/",
  "link_domain": "www.thecocktail.com",
  "link_text": "The Cocktail"
}
```

---

## Eventos ecommerce

### `view_item_list`

- **Cuándo:** home destacados, catálogo (inicial y tras cambios) y cursos relacionados.
- **Emisor:** `js/pages/home.js`, `js/pages/catalog.js`, `js/pages/course.js` → `tracker.trackEcommerce()`.
- **Uso previsto:** rendimiento de listados.
- **Nota:** en el catálogo no se publica si el filtro o la búsqueda dejan 0 resultados.

| Parámetro (dentro de `ecommerce`) | Tipo | Obligatorio |
|---|---|---|
| `item_list_id` | string | Sí |
| `item_list_name` | string | Sí |
| `items` | object[] | Sí |
| `currency` | string | No |

```json
{
  "event": "view_item_list",
  "event_id": "b1b2c3d4-1111-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:21:00.000Z",
  "page_type": "category",
  "page_name": "Catálogo de cursos",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "ecommerce": {
    "item_list_id": "catalog_results",
    "item_list_name": "Catálogo de cursos",
    "items": [
      {
        "item_id": "TCK-ANA-201",
        "item_name": "Analítica Web con GA4",
        "item_category": "Datos & Analítica",
        "item_category2": "Online",
        "item_category3": "Intermedio",
        "item_brand": "Cursos TCK",
        "item_variant": "Febrero 2027",
        "price": 890,
        "quantity": 1,
        "index": 0,
        "discount": 0,
        "item_list_id": "catalog_results",
        "item_list_name": "Catálogo de cursos"
      }
    ]
  }
}
```

### `select_item`

- **Cuándo:** clic en un enlace de una tarjeta de curso (título, portada o «Ver curso»).
- **Emisor:** `js/components/courseCard.js` → `tracker.trackEcommerce()`.
- **Uso previsto:** interés por un curso dentro de un listado.

| Parámetro (dentro de `ecommerce`) | Tipo | Obligatorio |
|---|---|---|
| `item_list_id` | string | Sí |
| `item_list_name` | string | Sí |
| `items` | object[] (un item) | Sí |

```json
{
  "event": "select_item",
  "event_id": "b1b2c3d4-2222-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:21:30.000Z",
  "page_type": "category",
  "page_name": "Catálogo de cursos",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "ecommerce": {
    "item_list_id": "catalog_results",
    "item_list_name": "Catálogo de cursos",
    "items": [
      {
        "item_id": "TCK-ANA-201",
        "item_name": "Analítica Web con GA4",
        "item_category": "Datos & Analítica",
        "item_category2": "Online",
        "item_category3": "Intermedio",
        "item_brand": "Cursos TCK",
        "item_variant": "Febrero 2027",
        "price": 890,
        "quantity": 1,
        "index": 0,
        "discount": 0,
        "item_list_id": "catalog_results",
        "item_list_name": "Catálogo de cursos"
      }
    ]
  }
}
```

### `view_item`

- **Cuándo:** al renderizar una ficha de curso válida.
- **Emisor:** `js/pages/course.js` → `tracker.trackEcommerce()`.
- **Uso previsto:** interés en un curso concreto.

| Parámetro (dentro de `ecommerce`) | Tipo | Obligatorio |
|---|---|---|
| `currency` | string | Sí |
| `value` | number | Sí |
| `items` | object[] | Sí |

```json
{
  "event": "view_item",
  "event_id": "b1b2c3d4-3333-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:22:00.000Z",
  "page_type": "product",
  "page_name": "Analítica Web con GA4",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "ecommerce": {
    "currency": "EUR",
    "value": 890,
    "items": [
      {
        "item_id": "TCK-ANA-201",
        "item_name": "Analítica Web con GA4",
        "item_category": "Datos & Analítica",
        "item_category2": "Online",
        "item_category3": "Intermedio",
        "item_brand": "Cursos TCK",
        "item_variant": "Febrero 2027",
        "price": 890,
        "quantity": 1,
        "index": 0,
        "discount": 0
      }
    ]
  }
}
```

### `add_to_cart`

- **Cuándo:** añadir desde una tarjeta, desde la ficha o incrementar cantidad en el carrito.
- **Emisor:** `js/components/courseCard.js`, `js/pages/course.js`, `js/pages/cart.js` → `tracker.trackEcommerce()`.
- **Uso previsto:** intención de compra.

| Parámetro (dentro de `ecommerce`) | Tipo | Obligatorio |
|---|---|---|
| `currency` | string | Sí |
| `value` | number | Sí |
| `items` | object[] | Sí |
| `coupon` | string | No |

```json
{
  "event": "add_to_cart",
  "event_id": "b1b2c3d4-4444-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:22:30.000Z",
  "page_type": "product",
  "page_name": "Analítica Web con GA4",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "ecommerce": {
    "currency": "EUR",
    "value": 890,
    "items": [
      {
        "item_id": "TCK-ANA-201",
        "item_name": "Analítica Web con GA4",
        "item_category": "Datos & Analítica",
        "item_category2": "Online",
        "item_category3": "Intermedio",
        "item_brand": "Cursos TCK",
        "item_variant": "Febrero 2027",
        "price": 890,
        "quantity": 1,
        "index": 0,
        "discount": 0
      }
    ]
  }
}
```

### `remove_from_cart`

- **Cuándo:** reducir cantidad, quitar una línea o vaciar el carrito.
- **Emisor:** `js/pages/cart.js` → `tracker.trackEcommerce()`.
- **Uso previsto:** abandono de líneas del carrito.

| Parámetro (dentro de `ecommerce`) | Tipo | Obligatorio |
|---|---|---|
| `currency` | string | Sí |
| `value` | number | Sí |
| `items` | object[] | Sí |
| `coupon` | string | No |

```json
{
  "event": "remove_from_cart",
  "event_id": "b1b2c3d4-5555-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:23:00.000Z",
  "page_type": "cart",
  "page_name": "Carrito",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "ecommerce": {
    "currency": "EUR",
    "value": 890,
    "items": [
      {
        "item_id": "TCK-ANA-201",
        "item_name": "Analítica Web con GA4",
        "item_category": "Datos & Analítica",
        "item_category2": "Online",
        "item_category3": "Intermedio",
        "item_brand": "Cursos TCK",
        "item_variant": "Febrero 2027",
        "price": 890,
        "quantity": 1,
        "index": 0,
        "discount": 0
      }
    ]
  }
}
```

### `view_cart`

- **Cuándo:** carga del carrito con al menos una línea.
- **Emisor:** `js/pages/cart.js` → `tracker.trackEcommerce()`.
- **Uso previsto:** revisión del carrito.

| Parámetro (dentro de `ecommerce`) | Tipo | Obligatorio |
|---|---|---|
| `currency` | string | Sí |
| `value` | number | Sí |
| `items` | object[] | Sí |
| `coupon` | string | No |

```json
{
  "event": "view_cart",
  "event_id": "b1b2c3d4-6666-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:23:30.000Z",
  "page_type": "cart",
  "page_name": "Carrito",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "ecommerce": {
    "currency": "EUR",
    "value": 801,
    "coupon": "TCK10",
    "items": [
      {
        "item_id": "TCK-ANA-201",
        "item_name": "Analítica Web con GA4",
        "item_category": "Datos & Analítica",
        "item_category2": "Online",
        "item_category3": "Intermedio",
        "item_brand": "Cursos TCK",
        "item_variant": "Febrero 2027",
        "price": 890,
        "quantity": 1,
        "index": 0,
        "discount": 89,
        "coupon": "TCK10"
      }
    ]
  }
}
```

### `begin_checkout`

- **Cuándo:** carga del checkout con carrito no vacío. Se emite en cada carga.
- **Emisor:** `js/pages/checkout.js` → `tracker.trackEcommerce()`.
- **Uso previsto:** inicio del proceso de compra.

| Parámetro (dentro de `ecommerce`) | Tipo | Obligatorio |
|---|---|---|
| `currency` | string | Sí |
| `value` | number | Sí |
| `items` | object[] | Sí |
| `coupon` | string | No |

```json
{
  "event": "begin_checkout",
  "event_id": "b1b2c3d4-7777-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:24:00.000Z",
  "page_type": "checkout",
  "page_name": "Checkout",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "ecommerce": {
    "currency": "EUR",
    "value": 801,
    "coupon": "TCK10",
    "items": [
      {
        "item_id": "TCK-ANA-201",
        "item_name": "Analítica Web con GA4",
        "item_category": "Datos & Analítica",
        "item_category2": "Online",
        "item_category3": "Intermedio",
        "item_brand": "Cursos TCK",
        "item_variant": "Febrero 2027",
        "price": 890,
        "quantity": 1,
        "index": 0,
        "discount": 89,
        "coupon": "TCK10"
      }
    ]
  }
}
```

### `add_payment_info`

- **Cuándo:** al validar el paso de pago y avanzar a la revisión final.
- **Emisor:** `js/pages/checkout.js` → `tracker.trackEcommerce()`.
- **Uso previsto:** método de pago elegido y paso previo a la compra.

| Parámetro (dentro de `ecommerce`) | Tipo | Obligatorio | Valores |
|---|---|---|---|
| `currency` | string | Sí | `EUR` |
| `value` | number | Sí | Total |
| `items` | object[] | Sí | Líneas |
| `payment_type` | string | Sí | `card`, `transfer`, `paypal` |
| `coupon` | string | No | Código |

```json
{
  "event": "add_payment_info",
  "event_id": "b1b2c3d4-8888-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:24:30.000Z",
  "page_type": "checkout",
  "page_name": "Checkout",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "ecommerce": {
    "currency": "EUR",
    "value": 801,
    "coupon": "TCK10",
    "payment_type": "card",
    "items": [
      {
        "item_id": "TCK-ANA-201",
        "item_name": "Analítica Web con GA4",
        "item_category": "Datos & Analítica",
        "item_category2": "Online",
        "item_category3": "Intermedio",
        "item_brand": "Cursos TCK",
        "item_variant": "Febrero 2027",
        "price": 890,
        "quantity": 1,
        "index": 0,
        "discount": 89,
        "coupon": "TCK10"
      }
    ]
  }
}
```

### `purchase`

- **Cuándo:** en `gracias.html?type=purchase`, una sola vez por `transaction_id`.
- **Emisor:** `js/pages/thankYou.js` → `tracker.trackPurchase()`.
- **Uso previsto:** conversión de compra; candidata para Google Ads.
- **Deduplicación:** flag `tck:conversion-fired:purchase:<transaction_id>` en `sessionStorage`. Al recargar no se vuelve a publicar.

| Parámetro | Tipo | Obligatorio | Ubicación |
|---|---|---|---|
| `transaction_id` | string (`ORD-...`) | Sí | raíz y `ecommerce` |
| `value` | number | Sí | raíz y `ecommerce` |
| `tax` | number | Sí | raíz y `ecommerce` |
| `currency` | string | Sí | raíz y `ecommerce` |
| `items` | object[] | Sí | `ecommerce` |
| `coupon` | string | No | raíz y `ecommerce` |
| `payment_type` | string | No | raíz y `ecommerce` |
| `user_data` | object | No | raíz |
| `attribution` | object | No | raíz |

`value` es el total tras descuento e IVA incluido. `tax` es la parte de IVA incluida.

```json
{
  "event": "purchase",
  "event_id": "c1b2c3d4-1111-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:25:30.000Z",
  "page_type": "thank_you",
  "page_name": "Gracias",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "transaction_id": "ORD-20261119-447F32",
  "value": 801,
  "tax": 139.02,
  "currency": "EUR",
  "coupon": "TCK10",
  "payment_type": "card",
  "user_data": {
    "sha256_email_address": "<hash>",
    "sha256_phone_number": "<hash>",
    "sha256_first_name": "<hash>",
    "sha256_last_name": "<hash>"
  },
  "attribution": {
    "utm_source": "newsletter",
    "utm_medium": "email",
    "utm_campaign": "lanzamiento",
    "utm_term": "ga4",
    "utm_content": "cta",
    "gclid": "demo-gclid",
    "gbraid": "",
    "wbraid": "",
    "landing_page": "/index.html?utm_source=newsletter&utm_medium=email&utm_campaign=lanzamiento",
    "referrer": "direct",
    "captured_at": "2026-11-19T10:14:50.000Z"
  },
  "ecommerce": {
    "transaction_id": "ORD-20261119-447F32",
    "currency": "EUR",
    "value": 801,
    "tax": 139.02,
    "coupon": "TCK10",
    "payment_type": "card",
    "items": [
      {
        "item_id": "TCK-ANA-201",
        "item_name": "Analítica Web con GA4",
        "item_category": "Datos & Analítica",
        "item_category2": "Online",
        "item_category3": "Intermedio",
        "item_brand": "Cursos TCK",
        "item_variant": "Febrero 2027",
        "price": 890,
        "quantity": 1,
        "index": 0,
        "discount": 89,
        "coupon": "TCK10"
      }
    ]
  }
}
```

---

## Formularios y usuario

### `form_start`

- **Cuándo:** primer foco dentro de un formulario.
- **Emisor:** `js/pages/lead.js`, `js/pages/signup.js`, `js/pages/login.js`, `js/pages/checkout.js` → `tracker.trackFormStart()`.
- **Uso previsto:** analizar el inicio de formularios.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `form_id` | string | Sí |
| `form_name` | string | Sí |
| `form_type` | string (`lead`, `signup`, `login`, `checkout`) | Sí |

```json
{
  "event": "form_start",
  "event_id": "d1b2c3d4-1111-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:26:00.000Z",
  "page_type": "lead_form",
  "page_name": "Solicitar información",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "form_id": "lead_form",
  "form_name": "Solicitud de información",
  "form_type": "lead"
}
```

### `form_error`

- **Cuándo:** al enviar un formulario con uno o más campos inválidos. Se emite uno por campo.
- **Emisor:** `js/pages/lead.js`, `js/pages/signup.js`, `js/pages/login.js`, `js/pages/checkout.js` → `tracker.trackFormError()`.
- **Uso previsto:** detectar fricción en formularios.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `form_id` | string | Sí |
| `form_name` | string | Sí |
| `field_name` | string | Sí |
| `error_type` | string | Sí |

Valores de `error_type`: `required`, `email`, `phone`, `postal`, `card`, `expiry`, `cvc`, `minlength`, `maxlength`, `format`.

```json
{
  "event": "form_error",
  "event_id": "d1b2c3d4-2222-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:26:10.000Z",
  "page_type": "lead_form",
  "page_name": "Solicitar información",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "form_id": "lead_form",
  "form_name": "Solicitud de información",
  "field_name": "email",
  "error_type": "required"
}
```

### `form_submit`

- **Cuándo:** envío válido de un formulario, antes de redirigir o avanzar de paso.
- **Emisor:** `js/pages/lead.js`, `js/pages/signup.js`, `js/pages/login.js`, `js/pages/checkout.js` → `tracker.trackFormSubmit()`.
- **Uso previsto:** finalización de formularios.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `form_id` | string | Sí |
| `form_name` | string | Sí |
| `form_type` | string | Sí |

```json
{
  "event": "form_submit",
  "event_id": "d1b2c3d4-3333-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:26:20.000Z",
  "page_type": "lead_form",
  "page_name": "Solicitar información",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "form_id": "lead_form",
  "form_name": "Solicitud de información",
  "form_type": "lead"
}
```

### `generate_lead`

- **Cuándo:** en `gracias.html?type=lead`, una sola vez por `lead_id`.
- **Emisor:** `js/pages/thankYou.js` → `tracker.trackLead()`.
- **Uso previsto:** conversión de captación; candidata para Google Ads.
- **Valor estimado:** 10 % del precio del curso, mínimo 25 EUR.
- **Deduplicación:** flag `tck:conversion-fired:lead:<lead_id>` en `sessionStorage`.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `lead_id` | string (`LEAD-...`) | Sí |
| `lead_type` | string (`information_request`) | Sí |
| `course_id` | string | Sí |
| `course_name` | string | Sí |
| `course_area` | string | Sí |
| `value` | number | Sí |
| `currency` | string | Sí |
| `marketing_consent` | boolean | No |
| `user_data` | object | No |
| `attribution` | object | No |

```json
{
  "event": "generate_lead",
  "event_id": "e1b2c3d4-1111-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:27:00.000Z",
  "page_type": "thank_you",
  "page_name": "Gracias",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "lead_id": "LEAD-20261119-1D3B22",
  "lead_type": "information_request",
  "course_id": "TCK-ANA-201",
  "course_name": "Analítica Web con GA4",
  "course_area": "Datos & Analítica",
  "value": 89,
  "currency": "EUR",
  "marketing_consent": true,
  "user_data": {
    "sha256_email_address": "<hash>",
    "sha256_phone_number": "<hash>",
    "sha256_first_name": "<hash>",
    "sha256_last_name": "<hash>"
  },
  "attribution": {
    "utm_source": "newsletter",
    "utm_medium": "email",
    "utm_campaign": "lanzamiento",
    "gclid": "demo-gclid",
    "landing_page": "/solicitar-informacion.html",
    "referrer": "http://localhost:8080/index.html",
    "captured_at": "2026-11-19T10:26:50.000Z"
  }
}
```

### `sign_up`

- **Cuándo:** en `gracias.html?type=signup`, una sola vez por `signup_id`.
- **Emisor:** `js/pages/thankYou.js` → `tracker.trackSignUp()`.
- **Uso previsto:** conversión de registro; candidata para Google Ads.
- **Valor de práctica:** 5 EUR.
- **Deduplicación:** flag `tck:conversion-fired:signup:<signup_id>` en `sessionStorage`.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `signup_id` | string (`SIGN-...`) | Sí |
| `method` | string (`email`) | Sí |
| `value` | number | Sí |
| `currency` | string | Sí |
| `marketing_consent` | boolean | No |
| `user_data` | object | No |
| `attribution` | object | No |

```json
{
  "event": "sign_up",
  "event_id": "e1b2c3d4-2222-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:27:30.000Z",
  "page_type": "thank_you",
  "page_name": "Gracias",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": true,
  "user_id": "TCK-U-20261119-58FA1E",
  "signup_id": "SIGN-20261119-90011B",
  "method": "email",
  "value": 5,
  "currency": "EUR",
  "marketing_consent": false,
  "user_data": {
    "sha256_email_address": "<hash>",
    "sha256_phone_number": "<hash>",
    "sha256_first_name": "<hash>",
    "sha256_last_name": "<hash>"
  },
  "attribution": {
    "utm_source": "",
    "utm_medium": "",
    "utm_campaign": "",
    "gclid": "",
    "landing_page": "/registro.html",
    "referrer": "direct",
    "captured_at": "2026-11-19T10:27:10.000Z"
  }
}
```

### `login`

- **Cuándo:** al completar un login simulado, después de crear la sesión.
- **Emisor:** `js/pages/login.js` → `tracker.trackLogin()`.
- **Uso previsto:** uso de la cuenta y recurrencia.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `method` | string (`email`) | Sí |

```json
{
  "event": "login",
  "event_id": "e1b2c3d4-3333-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:28:00.000Z",
  "page_type": "login",
  "page_name": "Iniciar sesión",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": true,
  "user_id": "TCK-U-20261119-58FA1E",
  "method": "email"
}
```

### `logout`

- **Cuándo:** al cerrar sesión desde el header o desde la página de login.
- **Emisor:** `js/components/header.js`, `js/pages/login.js` → `tracker.trackLogout()`.
- **Uso previsto:** fin de sesión.

```json
{
  "event": "logout",
  "event_id": "e1b2c3d4-4444-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:28:30.000Z",
  "page_type": "login",
  "page_name": "Iniciar sesión",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false
}
```

### `js_error`

- **Cuándo:** error JS no controlado o promesa rechazada sin manejar. Se deduplica por mensaje, fuente y línea dentro de la carga.
- **Emisor:** `js/main.js` → `tracker.trackJsError()`.
- **Uso previsto:** monitorización técnica.

| Parámetro | Tipo | Obligatorio |
|---|---|---|
| `error_message` | string | Sí |
| `error_source` | string | Sí |
| `error_line` | number | No |
| `error_column` | number | No |

```json
{
  "event": "js_error",
  "event_id": "e1b2c3d4-5555-4222-8333-444455556666",
  "event_timestamp": "2026-11-19T10:29:00.000Z",
  "page_type": "home",
  "page_name": "Inicio",
  "site_language": "es",
  "site_name": "cursos_tck",
  "user_logged_in": false,
  "error_message": "Uncaught TypeError: ejemplo",
  "error_source": "http://localhost:8080/js/pages/home.js",
  "error_line": 42,
  "error_column": 13
}
```

---

## Eventos por flujo

### Lead

1. `page_data`
2. `form_start`
3. `form_error` (si hay errores)
4. `form_submit`
5. Navegación a `gracias.html?type=lead&lead_id=...`
6. `page_data` de la página de gracias
7. `generate_lead` (una vez)

### Registro

1. `page_data`
2. `form_start`
3. `form_error` (si hay errores)
4. `form_submit`
5. Navegación a `gracias.html?type=signup&signup_id=...`
6. `page_data`
7. `sign_up` (una vez)

### Compra

1. `page_data` del catálogo o de la ficha
2. `view_item_list` / `select_item` / `view_item`
3. `add_to_cart`
4. `page_data` del carrito + `view_cart`
5. `add_to_cart` / `remove_from_cart` si se ajusta
6. `page_data` del checkout + `begin_checkout`
7. `form_start` / `form_error` / `form_submit` del paso de datos
8. `form_start` / `form_error` / `form_submit` del paso de pago
9. `add_payment_info`
10. `form_submit` de la revisión
11. Navegación a `gracias.html?type=purchase&transaction_id=...`
12. `page_data`
13. `purchase` (una vez)

## Persistencia y claves

| Clave | Storage | Contenido |
|---|---|---|
| `tck:cart` | localStorage | Líneas y cupón |
| `tck:user` | localStorage | Usuario simulado sin contraseña |
| `tck:theme` | localStorage | `light` o `dark` |
| `tck:debug` | sessionStorage | Panel activo |
| `tck:attribution` | sessionStorage | Primera atribución |
| `tck:lead:<id>` | sessionStorage | Datos del lead pendiente |
| `tck:signup:<id>` | sessionStorage | Datos del registro pendiente |
| `tck:order:<id>` | sessionStorage | Datos del pedido pendiente |
| `tck:conversion-fired:<tipo>:<id>` | sessionStorage | Flag anti-duplicado |

`Reiniciar demo` elimina todas las claves `tck:` salvo `tck:theme` y `tck:debug`.

## Ejercicios sugeridos

Sin resolver, para practicar después:

1. Crea una etiqueta GA4 para `generate_lead` y comprueba que el `lead_id` llega como parámetro.
2. Crea una conversión de Ads para `purchase` usando `transaction_id` como clave de deduplicación.
3. Configura un evento GA4 de ecommerce para `add_to_cart` con los items del dataLayer.
4. Crea una audiencia con usuarios que hayan disparado `view_item` pero no `purchase`.
5. Comprueba en GTM Preview que `page_data` llega antes que `view_item_list` en el catálogo.
6. Crea una etiqueta para `form_error` y segmenta por `field_name`.
7. Revisa la diferencia entre `view_promotion` y `select_promotion` en una campaña.
8. Diseña una conversión de Ads para `sign_up` y decide qué valor asignar.
9. Verifica que `ecommerce: null` se publica antes de cada evento ecommerce.
10. Recarga `gracias.html` después de una compra y confirma que la conversión no se duplica.
11. Añade un parámetro de prueba propio y actualiza `events.schema.js` para validarlo.
12. Prueba el flujo completo con `?debug=1` y sin GTM instalado.
