/**
 * Configuración global del sitio.
 * No contiene identificadores de GTM, GA4 ni Google Ads a propósito.
 */
export const SITE = Object.freeze({
  name: "Cursos TCK",
  siteName: "cursos_tck",
  language: "es",
  locale: "es-ES",
  currency: "EUR",
  taxRate: 0.21,
  couponCode: "TCK10",
  couponDiscount: 0.1,
  leadValueRate: 0.1,
  leadValueMin: 25,
  signupValue: 5,
  debugParam: "debug",
  debugStorageKey: "tck:debug",
  themeStorageKey: "tck:theme",
  cartStorageKey: "tck:cart",
  userStorageKey: "tck:user",
  attributionStorageKey: "tck:attribution",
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
  attribution: SITE.attributionStorageKey,
  debug: SITE.debugStorageKey,
  theme: SITE.themeStorageKey,
  leadPrefix: "tck:lead:",
  signupPrefix: "tck:signup:",
  orderPrefix: "tck:order:",
  conversionPrefix: "tck:conversion-fired:",
});
