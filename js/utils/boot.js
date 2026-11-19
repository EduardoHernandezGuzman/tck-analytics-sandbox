/**
 * Coordinación entre el bootstrap común y los módulos de página.
 * Evita que una página publique eventos antes de page_data.
 */
let resolveReady;

const ready = new Promise((resolve) => {
  resolveReady = resolve;
});

export function markMainReady() {
  resolveReady();
}

export async function waitForMain() {
  await ready;
}
