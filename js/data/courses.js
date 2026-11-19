/**
 * Catálogo único de cursos ficticios de Cursos TCK.
 * Todas las vistas reutilizan estos datos.
 */

export const AREAS = Object.freeze([
  { slug: "marketing-digital", name: "Marketing Digital", icon: "trending-up" },
  { slug: "datos-analitica", name: "Datos & Analítica", icon: "chart" },
  { slug: "diseno-ux", name: "Diseño & UX", icon: "palette" },
  { slug: "desarrollo", name: "Desarrollo", icon: "code" },
  { slug: "producto-negocio", name: "Producto & Negocio", icon: "briefcase" },
]);

export const MODALITIES = Object.freeze({
  online: "Online",
  presencial: "Presencial",
  hibrido: "Híbrido",
});

export const LEVELS = Object.freeze({
  iniciacion: "Iniciación",
  intermedio: "Intermedio",
  avanzado: "Avanzado",
});

const RAW_COURSES = [
  {
    id: "TCK-MKT-101",
    slug: "marketing-digital-360",
    name: "Marketing Digital 360",
    areaSlug: "marketing-digital",
    modality: "online",
    level: "iniciacion",
    price: 790,
    durationHours: 60,
    edition: "Enero 2027",
    startDate: "2027-01-12",
    location: "Online en directo",
    instructor: "Lucía Ferrer",
    instructorRole: "Head of Growth en Nébula Studio",
    instructorBio:
      "Lucía ha liderado estrategias de captación para marcas de consumo y B2B durante más de diez años. Especialista en combinar contenido, paid media y analítica para construir embudos sostenibles.",
    rating: 4.8,
    reviews: 312,
    summary:
      "Domina estrategia, contenidos, paid media y medición para lanzar campañas digitales que funcionan.",
    description:
      "Un programa práctico para pasar de las tácticas aisladas a un plan de marketing completo. Trabajarás con casos reales, construirás tu propio embudo y aprenderás a medir cada decisión con datos.",
    outcomes: [
      "Diseñar un plan de marketing alineado con objetivos de negocio.",
      "Crear contenidos y campañas para cada fase del embudo.",
      "Configurar y optimizar campañas de pago en buscadores y social.",
      "Medir resultados con GA4 y traducirlos en decisiones.",
    ],
    syllabus: [
      {
        title: "Estrategia, audiencias y propuesta de valor",
        topics: ["Investigación de mercado", "Buyer personas y jobs to be done", "Embudo y objetivos SMART"],
      },
      {
        title: "Contenidos, SEO y social media",
        topics: ["Plan editorial", "SEO on-page", "Distribución orgánica y comunidad"],
      },
      {
        title: "Paid media y performance",
        topics: ["Estructura de campañas", "Creatividades y mensajes", "Optimización y presupuestos"],
      },
      {
        title: "Medición y optimización",
        topics: ["Eventos y conversiones", "Informes de GA4", "Experimentación y próximos pasos"],
      },
    ],
    tags: ["marketing", "growth", "paid media", "contenidos", "analítica"],
    featured: true,
    badge: "Más vendido",
    accent: "violet",
    icon: "trending-up",
    seats: 18,
  },
  {
    id: "TCK-ANA-201",
    slug: "analitica-web-ga4",
    name: "Analítica Web con GA4",
    areaSlug: "datos-analitica",
    modality: "online",
    level: "intermedio",
    price: 890,
    durationHours: 50,
    edition: "Febrero 2027",
    startDate: "2027-02-09",
    location: "Online en directo",
    instructor: "Diego Salas",
    instructorRole: "Analytics Lead en Northwind",
    instructorBio:
      "Diego diseña sistemas de medición para productos digitales y equipos de marketing. Le obsesiona que los datos sirvan para tomar decisiones y no solo para rellenar dashboards.",
    rating: 4.9,
    reviews: 268,
    summary:
      "Mide, interpreta y activa datos con GA4, Tag Manager y modelos de atribución.",
    description:
      "Aprenderás a construir una medición fiable desde cero: plan de tagging, implementación, validación y análisis. El curso combina laboratorios con GA4 y una guía práctica de eventos.",
    outcomes: [
      "Diseñar un plan de medición orientado a preguntas de negocio.",
      "Implementar y validar eventos y parámetros en GA4.",
      "Construir informes y exploraciones útiles para marketing y producto.",
      "Entender atribución, audiencias y activación de datos.",
    ],
    syllabus: [
      {
        title: "El sistema de medición",
        topics: ["KPIs y preguntas de negocio", "Arquitectura de datos", "Privacidad y consentimiento"],
      },
      {
        title: "Eventos, parámetros y conversiones",
        topics: ["Modelo de eventos GA4", "Ecommerce y dataLayer", "Validación y depuración"],
      },
      {
        title: "Análisis y exploraciones",
        topics: ["Informes estándar", "Exploraciones y cohortes", "Audiencias y segmentos"],
      },
      {
        title: "Activación y gobierno",
        topics: ["Atribución", "Integraciones con Ads", "Documentación y control de calidad"],
      },
    ],
    tags: ["ga4", "analytics", "gtm", "datalayer", "datos"],
    featured: true,
    badge: "Top valorado",
    accent: "indigo",
    icon: "chart",
    seats: 14,
  },
  {
    id: "TCK-ANA-105",
    slug: "sql-para-analistas",
    name: "SQL para Analistas de Datos",
    areaSlug: "datos-analitica",
    modality: "hibrido",
    level: "intermedio",
    price: 690,
    durationHours: 40,
    edition: "Enero 2027",
    startDate: "2027-01-26",
    location: "Madrid + Online",
    instructor: "Marta Ibáñez",
    instructorRole: "Data Analyst en Lumen Retail",
    instructorBio:
      "Marta trabaja con equipos de negocio traduciendo preguntas complejas en consultas claras. Enseña SQL desde el primer día con datasets reales anonimizados.",
    rating: 4.7,
    reviews: 190,
    summary:
      "Consulta, cruza y analiza datos con SQL para responder preguntas de negocio con autonomía.",
    description:
      "Un curso intensivo para perder el miedo a las bases de datos. Practicarás con consultas progresivas, joins, funciones de ventana y optimización sobre un entorno preparado para el aula.",
    outcomes: [
      "Escribir consultas SELECT con filtros y ordenaciones.",
      "Combinar tablas con joins y subconsultas.",
      "Usar agregaciones y funciones de ventana para análisis.",
      "Optimizar consultas y documentar análisis reproducibles.",
    ],
    syllabus: [
      {
        title: "Fundamentos de SQL",
        topics: ["SELECT, WHERE y ORDER BY", "Tipos de datos", "Buenas prácticas de lectura"],
      },
      {
        title: "Relaciones y cruces",
        topics: ["INNER y LEFT JOIN", "Subconsultas", "CTEs"],
      },
      {
        title: "Análisis avanzado",
        topics: ["GROUP BY y HAVING", "Funciones de ventana", "Series temporales"],
      },
      {
        title: "Rendimiento y calidad",
        topics: ["Índices", "Explicación de planes", "Validación de resultados"],
      },
    ],
    tags: ["sql", "datos", "analítica", "bases de datos", "business intelligence"],
    featured: true,
    badge: "",
    accent: "teal",
    icon: "database",
    seats: 16,
  },
  {
    id: "TCK-UX-210",
    slug: "diseno-ux-ui-producto",
    name: "Diseño UX/UI de Producto",
    areaSlug: "diseno-ux",
    modality: "presencial",
    level: "intermedio",
    price: 1490,
    durationHours: 120,
    edition: "Marzo 2027",
    startDate: "2027-03-02",
    location: "Madrid",
    instructor: "Álvaro Nieto",
    instructorRole: "Product Designer en Atlas",
    instructorBio:
      "Álvaro ha diseñado productos para banca, salud y educación. Defiende un diseño basado en evidencia, con prototipos rápidos y sistemas que escalan.",
    rating: 4.9,
    reviews: 154,
    summary:
      "Investiga, diseña y prototipa experiencias digitales centradas en las personas.",
    description:
      "Un programa presencial de 120 horas para recorrer el ciclo completo de diseño de producto: descubrimiento, arquitectura, interfaz, prototipado y validación con usuarios.",
    outcomes: [
      "Planificar y ejecutar investigación con usuarios.",
      "Convertir hallazgos en arquitectura y flujos claros.",
      "Crear interfaces y prototipos interactivos.",
      "Construir un design system básico y documentado.",
    ],
    syllabus: [
      {
        title: "Descubrimiento e investigación",
        topics: ["Entrevistas", "Mapas de empatía", "Definición del problema"],
      },
      {
        title: "Arquitectura y flujos",
        topics: ["Card sorting", "User flows", "Wireframes"],
      },
      {
        title: "Interfaz y prototipado",
        topics: ["Jerarquía visual", "Componentes", "Prototipos interactivos"],
      },
      {
        title: "Validación y sistema",
        topics: ["Tests con usuarios", "Iteración", "Design tokens y documentación"],
      },
    ],
    tags: ["ux", "ui", "diseño", "research", "prototipado"],
    featured: true,
    badge: "Plazas limitadas",
    accent: "pink",
    icon: "palette",
    seats: 8,
  },
  {
    id: "TCK-MKT-305",
    slug: "growth-marketing-experimentacion",
    name: "Growth Marketing y Experimentación",
    areaSlug: "marketing-digital",
    modality: "online",
    level: "avanzado",
    price: 1190,
    durationHours: 70,
    edition: "Abril 2027",
    startDate: "2027-04-06",
    location: "Online en directo",
    instructor: "Nerea Campos",
    instructorRole: "Growth Lead en Orbit",
    instructorBio:
      "Nerea lidera equipos de growth en productos SaaS. Su enfoque combina hipótesis bien formuladas, experimentos rigurosos y una obsesión sana por la retención.",
    rating: 4.8,
    reviews: 121,
    summary:
      "Diseña y ejecuta experimentos que muevan las métricas que importan, sin generar deuda analítica.",
    description:
      "Un curso avanzado para equipos de marketing y producto que quieren pasar de la intuición al método. Aprenderás a priorizar hipótesis, diseñar tests y leer resultados con honestidad.",
    outcomes: [
      "Construir un modelo de growth y priorizar palancas.",
      "Formular hipótesis y diseñar experimentos válidos.",
      "Analizar resultados con significación y sesgos.",
      "Conectar adquisición, activación y retención.",
    ],
    syllabus: [
      {
        title: "Modelos de crecimiento",
        topics: ["Growth loops", "Métricas por etapa", "Diagnóstico de embudo"],
      },
      {
        title: "Experimentación",
        topics: ["Hipótesis y variables", "Diseño de tests", "Cálculo de muestra"],
      },
      {
        title: "Adquisición y activación",
        topics: ["Canales emergentes", "Onboarding", "Mensajes y ofertas"],
      },
      {
        title: "Retención y lectura de datos",
        topics: ["Cohortes", "Significación y errores", "Cultura de experimentación"],
      },
    ],
    tags: ["growth", "experimentación", "producto", "retention", "analytics"],
    featured: false,
    badge: "Nuevo",
    accent: "amber",
    icon: "zap",
    seats: 12,
  },
  {
    id: "TCK-ANA-110",
    slug: "visualizacion-datos-power-bi",
    name: "Visualización de Datos con Power BI",
    areaSlug: "datos-analitica",
    modality: "online",
    level: "iniciacion",
    price: 590,
    durationHours: 36,
    edition: "Febrero 2027",
    startDate: "2027-02-16",
    location: "Online en directo",
    instructor: "Iván Robles",
    instructorRole: "BI Consultant en Dataform",
    instructorBio:
      "Iván ayuda a equipos de operaciones y finanzas a convertir hojas de cálculo interminables en informes claros y mantenibles.",
    rating: 4.6,
    reviews: 204,
    summary:
      "Transforma datos dispersos en cuadros de mando claros, interactivos y fáciles de mantener.",
    description:
      "Curso introductorio para crear informes profesionales con Power BI. Partiremos de datos reales, modelaremos la información y publicaremos un dashboard listo para compartir.",
    outcomes: [
      "Conectar y limpiar fuentes de datos.",
      "Construir un modelo relacional sencillo.",
      "Crear medidas y visualizaciones efectivas.",
      "Publicar y compartir informes con seguridad básica.",
    ],
    syllabus: [
      {
        title: "Preparación de datos",
        topics: ["Conectores", "Power Query", "Limpieza de datos"],
      },
      {
        title: "Modelado",
        topics: ["Relaciones", "Tablas de fechas", "Introducción a DAX"],
      },
      {
        title: "Visualización",
        topics: ["Tipos de gráfico", "Jerarquías", "Interactividad"],
      },
      {
        title: "Publicación y buenas prácticas",
        topics: ["Workspaces", "Actualización de datos", "Accesibilidad de informes"],
      },
    ],
    tags: ["power bi", "dashboard", "datos", "bi", "visualización"],
    featured: false,
    badge: "",
    accent: "sky",
    icon: "chart",
    seats: 20,
  },
  {
    id: "TCK-DEV-201",
    slug: "desarrollo-front-end-moderno",
    name: "Desarrollo Front-end Moderno",
    areaSlug: "desarrollo",
    modality: "hibrido",
    level: "intermedio",
    price: 1290,
    durationHours: 100,
    edition: "Marzo 2027",
    startDate: "2027-03-09",
    location: "Madrid + Online",
    instructor: "Clara Vidal",
    instructorRole: "Staff Front-end Engineer en Studio 21",
    instructorBio:
      "Clara construye interfaces accesibles y rápidas desde hace más de una década. Disfruta enseñando cómo tomar decisiones técnicas sostenibles.",
    rating: 4.8,
    reviews: 176,
    summary:
      "Construye interfaces rápidas, accesibles y mantenibles con HTML, CSS y JavaScript moderno.",
    description:
      "Un recorrido práctico por el front-end actual sin atajos: fundamentos sólidos, componentes, estado, consumo de APIs y rendimiento. Cada módulo incluye un proyecto pequeño.",
    outcomes: [
      "Dominar HTML semántico y CSS moderno.",
      "Escribir JavaScript mantenible con módulos.",
      "Consumir APIs y gestionar estados simples.",
      "Auditar accesibilidad y rendimiento.",
    ],
    syllabus: [
      {
        title: "HTML y CSS moderno",
        topics: ["Semántica", "Grid y Flexbox", "Tokens y diseño responsive"],
      },
      {
        title: "JavaScript esencial",
        topics: ["Módulos", "DOM y eventos", "Asincronía"],
      },
      {
        title: "Datos y estado",
        topics: ["Fetch y manejo de errores", "Estado local", "Patrones de componentes"],
      },
      {
        title: "Calidad y rendimiento",
        topics: ["Accesibilidad", "Core Web Vitals", "Testing manual"],
      },
    ],
    tags: ["frontend", "javascript", "css", "accesibilidad", "desarrollo"],
    featured: true,
    badge: "Más vendido",
    accent: "indigo",
    icon: "code",
    seats: 14,
  },
  {
    id: "TCK-PRD-101",
    slug: "product-management-esencial",
    name: "Product Management Esencial",
    areaSlug: "producto-negocio",
    modality: "online",
    level: "iniciacion",
    price: 690,
    durationHours: 40,
    edition: "Enero 2027",
    startDate: "2027-01-19",
    location: "Online en directo",
    instructor: "Sergio Cano",
    instructorRole: "Product Lead en Higo",
    instructorBio:
      "Sergio ha llevado productos desde la idea hasta la escala en entornos B2B y B2C. Su enfoque prioriza problemas reales, decisiones explícitas y equipos alineados.",
    rating: 4.7,
    reviews: 143,
    summary:
      "Aprende a descubrir problemas, priorizar y llevar un producto digital de la idea al lanzamiento.",
    description:
      "Curso base para futuros product managers o perfiles que colaboran con producto. Trabajarás con marcos de descubrimiento, roadmaps y métricas sin perder de vista la ejecución.",
    outcomes: [
      "Entender el rol y sus límites dentro del equipo.",
      "Descubrir problemas con entrevistas y datos.",
      "Priorizar con criterios explícitos.",
      "Definir métricas y comunicar decisiones.",
    ],
    syllabus: [
      {
        title: "El oficio de producto",
        topics: ["Rol y responsabilidades", "Descubrimiento continuo", "Stakeholders"],
      },
      {
        title: "Del problema a la solución",
        topics: ["Entrevistas", "Oportunidades", "Definición de alcance"],
      },
      {
        title: "Priorización y roadmap",
        topics: ["RICE y otras matrices", "Roadmaps por resultados", "Comunicación"],
      },
      {
        title: "Métricas y delivery",
        topics: ["North star metric", "Métricas de producto", "Ciclos de entrega"],
      },
    ],
    tags: ["producto", "product management", "roadmap", "descubrimiento", "métricas"],
    featured: false,
    badge: "",
    accent: "violet",
    icon: "briefcase",
    seats: 18,
  },
  {
    id: "TCK-MKT-220",
    slug: "seo-tecnico-contenidos",
    name: "SEO Técnico y Contenidos",
    areaSlug: "marketing-digital",
    modality: "online",
    level: "avanzado",
    price: 790,
    durationHours: 45,
    edition: "Abril 2027",
    startDate: "2027-04-13",
    location: "Online en directo",
    instructor: "Paula Ríos",
    instructorRole: "SEO Lead en Brújula",
    instructorBio:
      "Paula combina SEO técnico y estrategia editorial para marcas con miles de URLs. Le gusta explicar el porqué antes que la herramienta.",
    rating: 4.8,
    reviews: 132,
    summary:
      "Audita, estructura y escala contenidos para conseguir visibilidad orgánica sostenible.",
    description:
      "Un programa avanzado para entender cómo rastrean e indexan los buscadores, cómo priorizar mejoras técnicas y cómo diseñar contenidos que respondan a intención real.",
    outcomes: [
      "Auditar rastreo, indexación y arquitectura.",
      "Priorizar incidencias técnicas por impacto.",
      "Diseñar clusters de contenido con intención.",
      "Medir resultados orgánicos con datos.",
    ],
    syllabus: [
      {
        title: "Rastreo e indexación",
        topics: ["Robots y sitemaps", "Canonicals", "Renderizado"],
      },
      {
        title: "Arquitectura y rendimiento",
        topics: ["Enlazado interno", "Core Web Vitals", "Migraciones"],
      },
      {
        title: "Contenido e intención",
        topics: ["Keyword research", "Clusters y briefs", "Actualización de contenidos"],
      },
      {
        title: "Medición y experimentos",
        topics: ["Search Console", "Analítica orgánica", "Priorización y reporting"],
      },
    ],
    tags: ["seo", "contenidos", "search", "técnico", "orgánico"],
    featured: false,
    badge: "Nuevo",
    accent: "amber",
    icon: "search",
    seats: 16,
  },
  {
    id: "TCK-UX-310",
    slug: "diseno-servicios-investigacion",
    name: "Diseño de Servicios e Investigación",
    areaSlug: "diseno-ux",
    modality: "presencial",
    level: "avanzado",
    price: 1690,
    durationHours: 80,
    edition: "Mayo 2027",
    startDate: "2027-05-04",
    location: "Barcelona",
    instructor: "Elena Prats",
    instructorRole: "Service Designer en Cobalto",
    instructorBio:
      "Elena diseña servicios públicos y privados con equipos multidisciplinares. Su trabajo combina investigación cualitativa, mapas de servicio y facilitación.",
    rating: 4.9,
    reviews: 88,
    summary:
      "Investiga sistemas complejos y diseña servicios que funcionan de punta a punta.",
    description:
      "Curso presencial para diseñadores, investigadores y equipos de innovación que necesitan trabajar más allá de la pantalla. Aprenderás a mapear actores, procesos y puntos de contacto.",
    outcomes: [
      "Diseñar un plan de investigación cualitativa.",
      "Mapear servicios, actores y momentos clave.",
      "Prototipar servicios con equipos diversos.",
      "Facilitar sesiones y comunicar hallazgos.",
    ],
    syllabus: [
      {
        title: "Investigación de servicios",
        topics: ["Entrevistas contextuales", "Observación", "Síntesis"],
      },
      {
        title: "Mapas y ecosistemas",
        topics: ["Service blueprint", "Stakeholder maps", "Journey maps"],
      },
      {
        title: "Prototipado de servicios",
        topics: ["Role play", "Pilotos", "Iteración"],
      },
      {
        title: "Facilitación e impacto",
        topics: ["Talleres", "Comunicación ejecutiva", "Medición de impacto"],
      },
    ],
    tags: ["service design", "investigación", "ux", "facilitación", "sistemas"],
    featured: false,
    badge: "Plazas limitadas",
    accent: "pink",
    icon: "users",
    seats: 8,
  },
  {
    id: "TCK-DEV-105",
    slug: "automatizacion-con-python",
    name: "Automatización con Python",
    areaSlug: "desarrollo",
    modality: "online",
    level: "iniciacion",
    price: 490,
    durationHours: 32,
    edition: "Febrero 2027",
    startDate: "2027-02-02",
    location: "Online en directo",
    instructor: "Raúl Mena",
    instructorRole: "Data Engineer en Rumbo",
    instructorBio:
      "Raúl automatiza procesos de datos y operaciones. Enseña Python desde la práctica, con scripts que resuelven problemas reales desde la primera sesión.",
    rating: 4.6,
    reviews: 221,
    summary:
      "Automatiza tareas repetitivas, procesa datos y conecta servicios con Python desde cero.",
    description:
      "Un curso práctico para quienes quieren dejar de copiar y pegar. Empezarás con lo básico y terminarás creando scripts que leen datos, generan informes y se ejecutan solos.",
    outcomes: [
      "Escribir scripts legibles y reutilizables.",
      "Leer y transformar datos con pandas.",
      "Consumir APIs y gestionar errores.",
      "Programar tareas automáticas con seguridad.",
    ],
    syllabus: [
      {
        title: "Fundamentos de Python",
        topics: ["Variables y tipos", "Control de flujo", "Funciones"],
      },
      {
        title: "Datos con pandas",
        topics: ["DataFrames", "Limpieza", "Exportación"],
      },
      {
        title: "Automatización",
        topics: ["Archivos y carpetas", "APIs", "Manejo de errores"],
      },
      {
        title: "Puesta en producción",
        topics: ["Entornos virtuales", "Programación de tareas", "Buenas prácticas"],
      },
    ],
    tags: ["python", "automatización", "datos", "scripts", "desarrollo"],
    featured: false,
    badge: "",
    accent: "teal",
    icon: "code",
    seats: 22,
  },
  {
    id: "TCK-PRD-305",
    slug: "ecommerce-retail-digital",
    name: "Ecommerce y Retail Digital",
    areaSlug: "producto-negocio",
    modality: "hibrido",
    level: "avanzado",
    price: 1890,
    durationHours: 90,
    edition: "Mayo 2027",
    startDate: "2027-05-11",
    location: "Barcelona + Online",
    instructor: "Carmen Solís",
    instructorRole: "Ecommerce Director en Faro",
    instructorBio:
      "Carmen ha escalado tiendas online en moda, hogar y alimentación. Trabaja en la intersección entre producto, operaciones y marketing.",
    rating: 4.9,
    reviews: 97,
    summary:
      "Diseña, opera y optimiza un negocio ecommerce completo, de la estrategia al margen.",
    description:
      "Programa avanzado para responsables de ecommerce y producto. Cubre modelo de negocio, experiencia de compra, operaciones, CRO y analítica con una visión de rentabilidad.",
    outcomes: [
      "Construir un modelo económico de ecommerce.",
      "Optimizar el embudo de compra con datos.",
      "Coordinar logística, catálogo y atención.",
      "Diseñar un plan de experimentación y crecimiento.",
    ],
    syllabus: [
      {
        title: "Estrategia y modelo de negocio",
        topics: ["Unit economics", "Surtido y pricing", "Propuesta de valor"],
      },
      {
        title: "Experiencia de compra",
        topics: ["Ficha de producto", "Checkout", "CRO"],
      },
      {
        title: "Operaciones y tecnología",
        topics: ["Logística", "Plataformas", "Atención al cliente"],
      },
      {
        title: "Analítica y crecimiento",
        topics: ["Medición de ecommerce", "Retención", "Experimentación"],
      },
    ],
    tags: ["ecommerce", "retail", "cro", "producto", "negocio"],
    featured: true,
    badge: "Top valorado",
    accent: "violet",
    icon: "cart",
    seats: 10,
  },
];

export const COURSES = Object.freeze(
  RAW_COURSES.map((course) => {
    const area = AREAS.find((item) => item.slug === course.areaSlug) || AREAS[0];

    return Object.freeze({
      ...course,
      area: area.name,
      areaIcon: area.icon,
      modalityLabel: MODALITIES[course.modality],
      levelLabel: LEVELS[course.level],
      language: "Español",
    });
  }),
);

/**
 * @param {string} slug
 * @returns {Record<string, any>|null}
 */
export function getCourseBySlug(slug) {
  if (!slug) return null;
  return COURSES.find((course) => course.slug === slug) || null;
}

/**
 * @param {string} id
 * @returns {Record<string, any>|null}
 */
export function getCourseById(id) {
  if (!id) return null;
  return COURSES.find((course) => course.id === id) || null;
}

/**
 * @param {number} [limit]
 * @returns {Record<string, any>[]}
 */
export function getFeaturedCourses(limit = 4) {
  return COURSES.filter((course) => course.featured)
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, limit);
}

/**
 * @param {Record<string, any>} course
 * @param {number} [limit]
 * @returns {Record<string, any>[]}
 */
export function getRelatedCourses(course, limit = 3) {
  if (!course) return [];

  const sameArea = COURSES.filter(
    (item) => item.id !== course.id && item.areaSlug === course.areaSlug,
  );

  if (sameArea.length >= limit) {
    return sameArea.slice(0, limit);
  }

  const others = COURSES.filter(
    (item) => item.id !== course.id && !sameArea.some((same) => same.id === item.id),
  ).sort((a, b) => b.reviews - a.reviews);

  return [...sameArea, ...others].slice(0, limit);
}

