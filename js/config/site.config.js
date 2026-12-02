/**
 * Configuración global del sitio.
 */
export const SITE = Object.freeze({
  locale: "es-ES",
  currency: "EUR",
  taxRate: 0.21,
  couponCode: "TCK10",
  couponDiscount: 0.1,
  themeStorageKey: "tck:theme",
  cartStorageKey: "tck:cart",
  userStorageKey: "tck:user",
  demoStoragePrefix: "tck:",
  externalAgencyUrl: "https://www.thecocktail.com",
  externalAgencyName: "The Cocktail",
});

export const CONTACT = Object.freeze({
  phoneLabel: "+34 600 000 000",
  phoneHref: "tel:+34600000000",
  whatsappHref: "https://wa.me/34600000000?text=Hola%2C%20quiero%20informaci%C3%B3n%20sobre%20los%20cursos%20de%20TCK",
  emailLabel: "hola@cursostck.example",
  emailHref: "mailto:hola@cursostck.example?subject=Informaci%C3%B3n%20sobre%20cursos%20TCK",
});

export const STORAGE_KEYS = Object.freeze({
  cart: SITE.cartStorageKey,
  user: SITE.userStorageKey,
  theme: SITE.themeStorageKey,
  leadPrefix: "tck:lead:",
  signupPrefix: "tck:signup:",
  orderPrefix: "tck:order:",
});
