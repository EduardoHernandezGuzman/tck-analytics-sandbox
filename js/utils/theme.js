/**
 * Tema claro/oscuro con preferencia del sistema y override manual persistido.
 */
import { STORAGE_KEYS } from "../config/site.config.js";
import { getLocal, setLocal } from "../services/storage.js";

const media = window.matchMedia("(prefers-color-scheme: dark)");
let initialized = false;

/**
 * @returns {"light"|"dark"}
 */
export function getResolvedTheme() {
  const explicit = document.documentElement.dataset.theme;
  if (explicit === "light" || explicit === "dark") return explicit;
  return media.matches ? "dark" : "light";
}

/**
 * Aplica el tema guardado. Se llama también desde el script inline del head
 * para evitar el flash de tema incorrecto.
 */
export function applyStoredTheme() {
  const stored = getLocal(STORAGE_KEYS.theme, null);
  if (stored === "light" || stored === "dark") {
    document.documentElement.dataset.theme = stored;
  }
}

/**
 * @param {"light"|"dark"} theme
 */
export function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  setLocal(STORAGE_KEYS.theme, theme);
  updateToggles();
}

/**
 * Actualiza los botones de tema visibles.
 */
function updateToggles() {
  const theme = getResolvedTheme();
  const isDark = theme === "dark";

  document.querySelectorAll("[data-theme-toggle]").forEach((button) => {
    button.setAttribute("aria-pressed", String(isDark));
    button.setAttribute("aria-label", isDark ? "Activar modo claro" : "Activar modo oscuro");
    button.setAttribute("title", isDark ? "Activar modo claro" : "Activar modo oscuro");
  });
}

/**
 * Inicializa el toggle de tema una sola vez.
 */
export function initTheme() {
  applyStoredTheme();
  if (initialized) {
    updateToggles();
    return;
  }

  initialized = true;

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;

    const button = target.closest("[data-theme-toggle]");
    if (!button) return;

    const next = getResolvedTheme() === "dark" ? "light" : "dark";
    setTheme(next);
  });

  media.addEventListener?.("change", () => {
    if (!document.documentElement.dataset.theme) {
      updateToggles();
    }
  });

  updateToggles();
}
