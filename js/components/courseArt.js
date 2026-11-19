/**
 * Ilustraciones SVG generadas para cada curso.
 * Sin imágenes externas ni estilos inline.
 */
import { iconBody } from "./icons.js";

const PALETTES = {
  violet: ["#A5B4FC", "#4F46E5", "#312E81"],
  indigo: ["#818CF8", "#4338CA", "#1E1B4B"],
  amber: ["#FCD34D", "#F59E0B", "#B45309"],
  teal: ["#5EEAD4", "#14B8A6", "#0F766E"],
  sky: ["#7DD3FC", "#0EA5E9", "#075985"],
  pink: ["#F9A8D4", "#EC4899", "#9D174D"],
};

let artCounter = 0;

/**
 * @param {Record<string, any>} course
 * @returns {string}
 */
export function courseArt(course) {
  const palette = PALETTES[course.accent] || PALETTES.violet;
  const [light, mid, dark] = palette;
  const gradientId = `courseArt-${++artCounter}`;
  const iconMarkup = iconBody(course.icon || "graduation");
  const safeArea = String(course.area || "Cursos TCK").replace(/[<>&"]/g, "");

  return `
    <svg viewBox="0 0 640 400" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id="${gradientId}" x1="40" y1="20" x2="600" y2="380" gradientUnits="userSpaceOnUse">
          <stop offset="0" stop-color="${light}"/>
          <stop offset="0.55" stop-color="${mid}"/>
          <stop offset="1" stop-color="${dark}"/>
        </linearGradient>
        <pattern id="${gradientId}-dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.4" fill="#FFFFFF" opacity="0.18"/>
        </pattern>
      </defs>
      <rect width="640" height="400" fill="url(#${gradientId})"/>
      <rect width="640" height="400" fill="url(#${gradientId}-dots)"/>
      <circle cx="554" cy="70" r="150" fill="#FFFFFF" opacity="0.07"/>
      <circle cx="86" cy="340" r="120" fill="#FFFFFF" opacity="0.06"/>
      <path d="M-20 318C96 268 150 360 258 312s178-6 294-52 122-18 122-18" fill="none" stroke="#FFFFFF" stroke-opacity="0.14" stroke-width="2"/>
      <circle cx="320" cy="196" r="104" fill="#FFFFFF" opacity="0.12"/>
      <circle cx="320" cy="196" r="88" fill="none" stroke="#FFFFFF" stroke-opacity="0.45" stroke-width="2" stroke-dasharray="4 8"/>
      <g transform="translate(272 148) scale(4)" fill="none" stroke="#FFFFFF" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" opacity="0.96">
        ${iconMarkup}
      </g>
      <g opacity="0.9">
        <rect x="54" y="48" width="104" height="12" rx="6" fill="#FFFFFF" opacity="0.5"/>
        <rect x="54" y="70" width="64" height="12" rx="6" fill="#FFFFFF" opacity="0.3"/>
      </g>
      <g opacity="0.85">
        <rect x="510" y="318" width="76" height="10" rx="5" fill="#FFFFFF" opacity="0.4"/>
        <rect x="510" y="338" width="48" height="10" rx="5" fill="#FFFFFF" opacity="0.26"/>
      </g>
      <text x="54" y="360" font-family="Open Sans, system-ui, sans-serif" font-size="13" font-weight="600" letter-spacing="2.4" fill="#FFFFFF" opacity="0.82">CURSOS TCK · ${safeArea.toUpperCase()}</text>
    </svg>
  `;
}
