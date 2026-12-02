/**
 * Bootstrap común a todas las páginas.
 * Renderiza la estructura compartida y aplica el tema.
 */
import { renderHeader } from "./components/header.js";
import { renderFooter } from "./components/footer.js";
import { initTheme } from "./utils/theme.js";

renderHeader();
renderFooter();
initTheme();
