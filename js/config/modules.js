/**
 * Definición de los módulos del currículum.
 *
 * Cada módulo describe su título, su ayuda para el usuario y los campos del formulario.
 *  - kind "single": un solo bloque de campos (contacto, resumen, logros).
 *  - kind "list":   lista de elementos repetibles (experiencia, estudios, etc.).
 *
 * Campos: k = clave, l = etiqueta, ph = ejemplo, full = ancho completo,
 *         ta = filas si es área de texto, inp = tipo de input (email, tel).
 */

export const MODULES = {
  contact: {
    title: 'Datos de contacto',
    kind: 'single',
    fixed: true,
    tip: 'Escríbelos como texto normal dentro del documento. Muchos ATS ignoran lo que va en encabezados, pies de página o imágenes.',
    good: 'Francisca Soto | Santiago, Chile | +56 9 1234 5678 | francisca@correo.cl',
    bad: 'Íconos de teléfono y sobre, o un código QR en lugar del número y el correo.',
    fields: [
      { k: 'nombre', l: 'Nombre completo', ph: 'Ej: Francisca Soto', full: true },
      { k: 'titular', l: 'Titular profesional', ph: 'Ej: Desarrolladora full stack', full: true },
      { k: 'email', l: 'Correo', ph: 'Ej: nombre@correo.cl', inp: 'email' },
      { k: 'telefono', l: 'Teléfono', ph: 'Ej: +56 9 1234 5678', inp: 'tel' },
      { k: 'ciudad', l: 'Ciudad y país', ph: 'Ej: Santiago, Chile' },
      { k: 'linkedin', l: 'LinkedIn', ph: 'Ej: linkedin.com/in/tu-perfil' },
      { k: 'web', l: 'Portafolio o GitHub', ph: 'Ej: github.com/usuario', full: true },
    ],
  },

  summary: {
    title: 'Resumen profesional',
    heading: 'Resumen profesional',
    kind: 'single',
    tip: 'Dos a cuatro líneas: tu perfil, años de experiencia y herramientas clave. Usa las mismas palabras que la oferta.',
    good: 'Desarrolladora full stack con 5 años de experiencia en React y Node.js. Reduje un 40 % el tiempo de carga de una plataforma con 200 000 usuarios.',
    bad: 'Persona proactiva, responsable y apasionada, en busca de nuevos retos.',
    fields: [
      { k: 'texto', l: 'Resumen', ta: 5, full: true, ph: 'Ej: Desarrolladora full stack con 5 años de experiencia en React y Node.js. Reduje un 40 % el tiempo de carga de una plataforma con 200 000 usuarios.' },
    ],
  },

  experience: {
    title: 'Experiencia profesional',
    heading: 'Experiencia profesional',
    kind: 'list',
    label: 'puesto',
    add: 'Añadir experiencia',
    tip: 'Orden cronológico inverso. Cada logro en una línea: verbo de acción, qué hiciste y con qué resultado.',
    good: 'Reduje un 40 % el tiempo de carga al migrar el catálogo a renderizado en servidor.',
    bad: 'Responsable de tareas de desarrollo y apoyo al equipo.',
    fields: [
      { k: 'puesto', l: 'Puesto', ph: 'Ej: Desarrolladora full stack', full: true },
      { k: 'empresa', l: 'Empresa', ph: 'Ej: Nombre de la empresa' },
      { k: 'lugar', l: 'Ciudad o modalidad', ph: 'Ej: Remoto' },
      { k: 'inicio', l: 'Inicio', ph: 'Ej: Ene 2021' },
      { k: 'fin', l: 'Fin', ph: 'Ej: Actual' },
      { k: 'logros', l: 'Logros (uno por línea)', ta: 5, full: true, ph: 'Ej: Reduje el tiempo de entrega un 25 % al...' },
    ],
  },

  education: {
    title: 'Educación',
    heading: 'Educación',
    kind: 'list',
    label: 'titulo',
    add: 'Añadir estudio',
    tip: 'Título, institución y año. Escribe el nombre completo del título, sin siglas sueltas.',
    good: 'Ingeniería Civil en Informática | Universidad Técnica Federico Santa María | 2019',
    bad: 'Una imagen escaneada del diploma.',
    fields: [
      { k: 'titulo', l: 'Título', ph: 'Ej: Ingeniería Civil en Informática', full: true },
      { k: 'institucion', l: 'Institución', ph: 'Ej: Universidad de Chile' },
      { k: 'lugar', l: 'Ciudad', ph: 'Ej: Santiago' },
      { k: 'inicio', l: 'Inicio', ph: 'Ej: 2014' },
      { k: 'fin', l: 'Fin', ph: 'Ej: 2019' },
      { k: 'detalle', l: 'Detalle (opcional)', ph: 'Ej: Mención, tesis, promedio', full: true },
    ],
  },

  skills: {
    title: 'Habilidades',
    heading: 'Habilidades',
    kind: 'list',
    label: 'categoria',
    add: 'Añadir categoría',
    tip: 'Agrupa por categoría y separa con comas. Usa el nombre exacto de la herramienta, tal como aparece en las ofertas.',
    good: 'Lenguajes: JavaScript, TypeScript, Python, SQL',
    bad: 'JavaScript ★★★★☆. El ATS no interpreta barras ni estrellas de nivel.',
    fields: [
      { k: 'categoria', l: 'Categoría', ph: 'Ej: Lenguajes', full: true },
      { k: 'lista', l: 'Habilidades (separadas por comas)', ph: 'Ej: JavaScript, TypeScript, Python', ta: 2, full: true },
    ],
  },

  projects: {
    title: 'Proyectos',
    heading: 'Proyectos',
    kind: 'list',
    label: 'nombre',
    add: 'Añadir proyecto',
    tip: 'Ideal si tienes poca experiencia laboral. Di qué construiste, con qué y qué resultado tuvo.',
    good: 'Panel de métricas open source | github.com/usuario/panel. Adoptado por 25 equipos.',
    bad: 'Proyecto personal de programación.',
    fields: [
      { k: 'nombre', l: 'Nombre del proyecto', ph: 'Ej: Panel de métricas', full: true },
      { k: 'enlace', l: 'Enlace (opcional)', ph: 'Ej: github.com/usuario/proyecto', full: true },
      { k: 'descripcion', l: 'Descripción (una línea por punto)', ta: 3, full: true },
    ],
  },

  certs: {
    title: 'Certificaciones',
    heading: 'Certificaciones',
    kind: 'list',
    label: 'nombre',
    add: 'Añadir certificación',
    tip: 'Nombre completo de la certificación, entidad que la emite y año.',
    good: 'AWS Certified Developer – Associate, Amazon Web Services (2023)',
    bad: 'Certificado AWS.',
    fields: [
      { k: 'nombre', l: 'Certificación', ph: 'Ej: Google Analytics Certification', full: true },
      { k: 'emisor', l: 'Entidad', ph: 'Ej: Google' },
      { k: 'anio', l: 'Año', ph: 'Ej: 2023' },
    ],
  },

  languages: {
    title: 'Idiomas',
    heading: 'Idiomas',
    kind: 'list',
    label: 'idioma',
    add: 'Añadir idioma',
    tip: 'Idioma y nivel escrito en texto. Si puedes, añade el nivel del marco europeo (A1 a C2).',
    good: 'Inglés: avanzado (C1)',
    bad: 'Inglés con cinco círculos rellenos.',
    fields: [
      { k: 'idioma', l: 'Idioma', ph: 'Ej: Inglés' },
      { k: 'nivel', l: 'Nivel', ph: 'Ej: Avanzado (C1)' },
    ],
  },

  achievements: {
    title: 'Logros y reconocimientos',
    heading: 'Logros y reconocimientos',
    kind: 'single',
    tip: 'Premios, publicaciones o reconocimientos. Uno por línea, con año y entidad.',
    good: 'Premio a la Mejor Campaña Digital, Asociación de Marketing Digital, 2023',
    bad: 'Empleado destacado.',
    fields: [{ k: 'texto', l: 'Uno por línea', ta: 4, full: true }],
  },
};

export const MODULE_IDS = Object.keys(MODULES);

/** Registro vacío para un módulo: todos sus campos en texto vacío. */
export const blankItem = (id) =>
  Object.fromEntries(MODULES[id].fields.map((field) => [field.k, '']));

/** Datos vacíos para todos los módulos. */
export const blankData = () =>
  Object.fromEntries(
    MODULE_IDS.map((id) => [id, MODULES[id].kind === 'single' ? blankItem(id) : []]),
  );

/** Crea un currículum con el orden de módulos dado y los datos que se quieran precargar. */
export const createResume = (order, partial = {}) => ({
  order,
  data: { ...blankData(), ...partial },
});
