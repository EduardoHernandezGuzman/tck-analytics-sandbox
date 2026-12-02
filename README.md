# Cursos TCK — entorno de práctica de analítica

Rama de práctica construida sobre `main` para implementar desde cero Google Tag Manager, GA4 y Google Ads sobre una web estática real.

> Sitio ficticio con fines de demostración técnica. No hay backend, pagos reales ni datos reales.

La web base (páginas, flujos funcionales, diseño, estructura general y despliegue) está documentada en el **README de la rama `main`**. Este documento se centra en lo que añade `GTM-dataLayer`.

## Ramas

- **`main`**: web base limpia, sin `dataLayer`, sin GTM y sin capa de analítica.
- **`GTM-dataLayer`**: esta rama, con `dataLayer`, panel de debug, atribución, loader de GTM y documentación de eventos.

```bash
git switch main            # web limpia
git switch GTM-dataLayer   # esta versión con analítica
```

## Qué añade esta rama

| Área | `main` | `GTM-dataLayer` |
|---|---|---|
| Páginas y flujos funcionales | Sí | Sí, heredados |
| `dataLayer` y catálogo de eventos | No | Sí |
| Panel de debug | No | `?debug=1` |
| Atribución UTM / click IDs | No | Sí, first-touch |
| `user_data` hasheado | No | Sí, SHA-256 |
| Conversiones y deduplicación | Solo resumen local | Resumen + eventos + dedupe |
| Loader de GTM | No | Preparado, sin ID |
| Documentación de eventos | No | `docs/DATALAYER.md` |

## Cómo practicar

### Panel de debug

Añade `?debug=1` a cualquier URL:

- Se activa durante la sesión en `sessionStorage`.
- Muestra cada push con nombre, hora, JSON expandible y avisos de validación.
- Permite copiar el `dataLayer` y vaciarlo.
- Repite el detalle en `console.groupCollapsed`.
- `?debug=0` lo desactiva.

El panel intercepta `dataLayer.push` y funciona sin GTM instalado. En móvil arranca colapsado.

### Flujos con eventos

1. **Lead**: formulario → gracias (`type=lead`) → `generate_lead`.
2. **Registro**: crear cuenta → gracias (`type=signup`) → `sign_up`.
3. **Compra**: ficha → carrito → checkout → gracias (`type=purchase`) → `purchase`, además de los eventos ecommerce intermedios.
4. **Deduplicación**: recarga `gracias.html` y comprueba que la conversión no se vuelve a publicar.

### Atribución

Prueba una entrada con UTMs y click IDs:

```text
index.html?utm_source=newsletter&utm_medium=email&utm_campaign=lanzamiento&gclid=demo-gclid
```

La primera atribución se guarda en `sessionStorage` y viaja con `generate_lead`, `sign_up` y `purchase`. El formulario de lead también la vuelca en campos ocultos.

### Reiniciar demo

El botón **Reiniciar demo** del footer borra carrito, usuario, atribución, leads, registros, pedidos y flags anti-duplicado. Conserva las preferencias de tema y debug.

## Integración con GTM

GTM **no está activo**, pero el punto de carga está preparado en un único archivo: `js/gtm.js`.

- `window.dataLayer = window.dataLayer || []` se inicializa inline en el `<head>` antes de cualquier otro script.
- Cada página incluye una única referencia local, justo después de esa inicialización:
  ```html
  <script src="js/gtm.js"></script>
  ```
- Todo el futuro snippet/ID de GTM vive solo en `js/gtm.js`. Mientras `GTM_ID` esté vacío no se hace ninguna petición a `googletagmanager.com`.
- Para activar GTM más adelante: rellena `GTM_ID` en `js/gtm.js`. No hay que volver a tocar los HTML.
- El fallback `<noscript>` oficial no se puede centralizar desde un archivo externo. Se omite intencionadamente porque esta demo necesita JavaScript; si se quisiera, habría que repetirlo en cada página o pasar a un build con plantillas.
- No hay tags, triggers, variables, banner de cookies ni Consent Mode.

## Arquitectura de analítica

### Módulos propios de esta rama

```text
js/
├── gtm.js                     # loader único de GTM (ID vacío)
├── analytics/
│   ├── dataLayer.js           # push seguro, clear de ecommerce y validación
│   ├── tracker.js             # API pública y envelope común
│   ├── declarative.js         # data-track-* por delegación
│   ├── ecommerce.js           # items GA4 y payloads ecommerce
│   ├── attribution.js         # UTMs / gclid / gbraid / wbraid
│   ├── userData.js            # normalización y SHA-256
│   └── debugPanel.js          # panel visual ?debug=1
├── config/events.schema.js    # catálogo y validación de eventos
└── utils/boot.js              # asegura page_data antes que los eventos de página
docs/
└── DATALAYER.md               # especificación completa de eventos
```

### Reglas

- **Envelope común** en todos los eventos: `event_id`, `event_timestamp`, `page_type`, `page_name`, `site_language`, `site_name`, `user_logged_in` y `user_id` solo con sesión.
- **Ecommerce limpio** antes de cada push ecommerce: `dataLayer.push({ ecommerce: null })`.
- **Conversiones en `gracias.html`**, una sola vez por identificador, con flag en `sessionStorage`.
- **`user_data` hasheado** con Web Crypto; si falla el hash, el flujo continúa.
- **Atribución first-touch** en `sessionStorage`.
- **Tracking declarativo** para clics simples y programático para lógica con estado.
- **`page_data`** se publica antes que los eventos de página.
- **Validación** contra `events.schema.js` en modo debug.

### Valores de práctica

- Cupón `TCK10`: 10 % de descuento.
- IVA incluido: 21 %.
- Valor de lead: 10 % del curso, mínimo 25 EUR.
- Valor de registro: 5 EUR.
- Precios y pagos son ficticios.

### Catálogo de eventos

La referencia completa, con parámetros, tipos, obligatoriedad y ejemplos JSON, está en [`docs/DATALAYER.md`](docs/DATALAYER.md). Incluye navegación, engagement, ecommerce, formularios, usuario y sistema.

## Ejecución local

```bash
python3 -m http.server 8080
# http://localhost:8080/?debug=1
```

Los módulos ES no funcionan con `file://`. El resto de instrucciones de la web base están en el README de `main`.

## Verificación realizada

- Las diez páginas cargan sin errores de consola.
- `page_data` se publica antes que los eventos de página.
- Flujos de lead, registro y compra probados con `?debug=1`.
- Conversiones deduplicadas al recargar `gracias.html`.
- Ecommerce con `ecommerce: null` previo.
- Panel de debug: copiar, limpiar, validación y reactivación sin GTM.
- Sin avisos de validación del esquema en los flujos principales.
- Con `GTM_ID` vacío no hay peticiones a `googletagmanager.com`; con un ID de prueba se inyecta `gtm.js`.

## Despliegue

El workflow de GitHub Pages escucha `main`, por lo que publica la web limpia. Esta rama no se despliega por defecto: para previsualizarla, cambia la fuente de Pages o añade un workflow específico. También puedes servirla en local.

## Limitaciones y siguientes pasos

- No hay contenedor de GTM configurado todavía: rellena `GTM_ID` en `js/gtm.js`.
- No hay tags, triggers ni variables de GTM/GA4/Ads.
- No hay backend, autenticación real, pagos ni envíos de email.
- Los datos de usuario y pedidos viven en el navegador.
- La versión sin analítica está en `main`.

## Créditos

Contenido y marcas ficticias. Sistema de diseño basado en la skill local `professional` (TypeUI) incluida en `.opencode/skills/professional/`. Tipografía Open Sans de Google Fonts.
