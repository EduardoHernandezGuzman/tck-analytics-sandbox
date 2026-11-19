/**
 * Accordion accesible basado en botones + regiones.
 */

/**
 * @param {HTMLElement} root
 * @param {{ allowMultiple?: boolean, defaultOpen?: number }} [options]
 */
export function initAccordion(root, options = {}) {
  const { allowMultiple = false, defaultOpen = -1 } = options;
  const triggers = Array.from(root.querySelectorAll("[data-accordion-trigger]"));

  if (triggers.length === 0) return;

  /**
   * @param {HTMLElement} trigger
   * @param {boolean} open
   */
  function setExpanded(trigger, open) {
    const panelId = trigger.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;

    trigger.setAttribute("aria-expanded", String(open));
    if (panel) panel.hidden = !open;

    const item = trigger.closest(".accordion__item");
    item?.classList.toggle("accordion__item--open", open);
  }

  triggers.forEach((trigger, index) => {
    const panelId = trigger.getAttribute("aria-controls");
    const panel = panelId ? document.getElementById(panelId) : null;

    if (!panelId || !panel) return;

    if (!panel.id) panel.id = panelId;
    trigger.setAttribute("aria-expanded", "false");
    panel.hidden = true;

    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";

      if (!allowMultiple) {
        triggers.forEach((other) => {
          if (other !== trigger) setExpanded(other, false);
        });
      }

      setExpanded(trigger, !isOpen);
    });

    if (index === defaultOpen) {
      setExpanded(trigger, true);
    }
  });
}
