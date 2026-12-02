/**
 * Punto único de carga de Google Tag Manager.
 *
 * Rellena GTM_ID cuando llegue el momento. Mientras esté vacío no se hace
 * ninguna petición a googletagmanager.com y el resto de la analítica sigue
 * funcionando igual.
 */
(() => {
  const GTM_ID = ""; // Ejemplo: "GTM-XXXXXXX"

  window.dataLayer = window.dataLayer || [];

  if (!GTM_ID.trim()) return;
  if (document.querySelector("script[data-tck-gtm]")) return;

  window.dataLayer.push({
    "gtm.start": new Date().getTime(),
    event: "gtm.js",
  });

  const script = document.createElement("script");
  script.async = true;
  script.dataset.tckGtm = "true";
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(GTM_ID.trim())}`;
  document.head.appendChild(script);
})();
