/**
 * Currículums de ejemplo y oferta de muestra para probar el análisis de palabras clave.
 *
 * Todos los datos son ficticios y de contexto chileno: las personas y las empresas son
 * inventadas, los teléfonos (+56 9 0000 xxxx) y los correos (@ejemplo.cl) no existen.
 * Solo las instituciones de estudio son reales, como referencia de cómo escribirlas.
 */

import { blankItem, createResume } from '../config/modules.js';

const experience = (puesto, empresa, lugar, inicio, fin, logros) => ({
  puesto, empresa, lugar, inicio, fin, logros: logros.join('\n'),
});
const education = (titulo, institucion, lugar, inicio, fin, detalle = '') => ({
  titulo, institucion, lugar, inicio, fin, detalle,
});
const skill = (categoria, lista) => ({ categoria, lista });
const project = (nombre, enlace, descripcion) => ({
  nombre, enlace, descripcion: descripcion.join('\n'),
});
const cert = (nombre, emisor, anio) => ({ nombre, emisor, anio });
const language = (idioma, nivel) => ({ idioma, nivel });

export const EXAMPLES = {
  dev: {
    name: 'Desarrollo de software',
    build: () =>
      createResume(
        ['contact', 'summary', 'experience', 'skills', 'education', 'projects', 'certs', 'languages'],
        {
          contact: {
            nombre: 'Francisca Soto Muñoz',
            titular: 'Desarrolladora full stack',
            email: 'francisca.soto@ejemplo.cl',
            telefono: '+56 9 0000 0000',
            ciudad: 'Santiago, Chile',
            linkedin: 'linkedin.com/in/francisca-soto',
            web: 'github.com/fsoto-dev',
          },
          summary: {
            texto:
              'Desarrolladora full stack con 5 años de experiencia construyendo aplicaciones web con React, Node.js y PostgreSQL. Lideré la migración de una plataforma de comercio electrónico que atiende a 200 000 usuarios mensuales en todo Chile. Busco un rol de desarrollo backend en un equipo de producto.',
          },
          experience: [
            experience('Desarrolladora full stack sénior', 'Mercado Andino', 'Remoto desde Santiago', 'Mar 2022', 'Actual', [
              'Reduje un 40 % el tiempo de carga del catálogo al migrar la interfaz a renderizado en servidor con Next.js.',
              'Diseñé una API REST en Node.js y PostgreSQL que procesa 12 000 pedidos diarios.',
              'Automaticé las pruebas con Jest y GitHub Actions y bajé un 35 % los errores en producción.',
              'Mentoricé a 3 desarrolladores junior y lideré las revisiones de código del equipo.',
            ]),
            experience('Desarrolladora web', 'Soluciones Maule', 'Santiago', 'Ene 2020', 'Feb 2022', [
              'Desarrollé 14 módulos de un sistema de facturación electrónica en React y Express, integrado con el SII y usado por 80 empresas.',
              'Optimicé consultas SQL y reduje el tiempo de generación de reportes de 45 a 8 segundos.',
              'Integré Webpay Plus y Flow con una tasa de pagos exitosos del 99,2 %.',
            ]),
          ],
          skills: [
            skill('Lenguajes', 'JavaScript, TypeScript, Python, SQL'),
            skill('Frameworks', 'React, Next.js, Node.js, Express'),
            skill('Bases de datos', 'PostgreSQL, MongoDB, Redis'),
            skill('Herramientas', 'Git, Docker, GitHub Actions, AWS, Jest'),
          ],
          education: [
            education('Ingeniería Civil en Informática', 'Universidad Técnica Federico Santa María', 'Valparaíso', '2014', '2019'),
          ],
          projects: [
            project('Panel de métricas open source', 'github.com/fsoto-dev/panel', [
              'Panel de métricas en React con más de 600 estrellas en GitHub.',
              'Creado con TypeScript y D3; adoptado por 25 equipos.',
            ]),
          ],
          certs: [cert('AWS Certified Developer – Associate', 'Amazon Web Services', '2023')],
          languages: [language('Español', 'Nativo'), language('Inglés', 'Avanzado (C1)')],
        },
      ),
  },

  mkt: {
    name: 'Marketing digital',
    build: () =>
      createResume(
        ['contact', 'summary', 'experience', 'skills', 'education', 'certs', 'achievements', 'languages'],
        {
          contact: {
            nombre: 'Matías Contreras Vidal',
            titular: 'Especialista en marketing digital y SEO',
            email: 'matias.contreras@ejemplo.cl',
            telefono: '+56 9 0000 1111',
            ciudad: 'Santiago, Chile',
            linkedin: 'linkedin.com/in/matias-contreras',
            web: '',
          },
          summary: {
            texto:
              'Especialista en marketing digital con 6 años de experiencia en SEO, campañas de pago y analítica para empresas de comercio electrónico en Chile. He gestionado presupuestos de hasta 60 millones de pesos anuales. Orientado a resultados medibles y al trabajo con equipos de producto y ventas.',
          },
          experience: [
            experience('Líder de marketing digital', 'Tienda Pehuén', 'Santiago', 'Abr 2021', 'Actual', [
              'Aumenté un 85 % el tráfico orgánico en 12 meses con una estrategia de contenidos y SEO técnico.',
              'Gestioné campañas en Google Ads y Meta Ads con un retorno de inversión publicitaria (ROAS) de 4,6.',
              'Planifiqué la estrategia del CyberDay y del Black Friday, con ventas 2,3 veces mayores que el año anterior.',
              'Reduje un 28 % el costo por adquisición mediante pruebas A/B en páginas de destino.',
              'Coordiné un equipo de 4 personas y un presupuesto anual de 60 millones de pesos.',
            ]),
            experience('Analista de marketing', 'Grupo Nuevo Sur', 'Santiago', 'Jun 2018', 'Mar 2021', [
              'Construí paneles en Looker Studio que eliminaron 10 horas semanales de reportes manuales.',
              'Envié campañas de correo a 150 000 suscriptores con una tasa de apertura del 32 %.',
              'Posicioné 40 palabras clave en la primera página de Google.',
            ]),
          ],
          skills: [
            skill('Marketing', 'SEO, SEM, marketing de contenidos, email marketing, embudos de conversión'),
            skill('Herramientas', 'Google Analytics 4, Google Ads, Meta Ads, Semrush, HubSpot'),
            skill('Analítica', 'Looker Studio, Excel, SQL básico, pruebas A/B'),
          ],
          education: [education('Ingeniería Comercial', 'Universidad de Concepción', 'Concepción', '2014', '2018')],
          certs: [
            cert('Google Analytics Certification', 'Google', '2023'),
            cert('Inbound Marketing', 'HubSpot Academy', '2022'),
          ],
          achievements: {
            texto: 'Premio a la Mejor Campaña Digital del Año, Círculo de Marketing Digital de Chile, 2023',
          },
          languages: [language('Español', 'Nativo'), language('Inglés', 'Intermedio alto (B2)')],
        },
      ),
  },

  fin: {
    name: 'Finanzas y administración',
    build: () =>
      createResume(
        ['contact', 'summary', 'experience', 'education', 'skills', 'certs', 'languages'],
        {
          contact: {
            nombre: 'Constanza Araya Pizarro',
            titular: 'Analista financiera',
            email: 'constanza.araya@ejemplo.cl',
            telefono: '+56 9 0000 2222',
            ciudad: 'Santiago, Chile',
            linkedin: 'linkedin.com/in/constanza-araya',
            web: '',
          },
          summary: {
            texto:
              'Analista financiera con 7 años de experiencia en planificación presupuestaria, control de gestión y análisis de costos en empresas industriales chilenas. Experta en Excel avanzado y SAP. He reducido desviaciones presupuestarias y automatizado el cierre mensual en dos empresas.',
          },
          experience: [
            experience('Analista financiera sénior', 'Industrias Biobío', 'Santiago', 'Sep 2020', 'Actual', [
              'Elaboré el presupuesto anual de 18 000 millones de pesos y reduje la desviación media del 9 % al 3 %.',
              'Automaticé el cierre mensual con Excel y Power Query y ahorré 3 días hábiles al mes.',
              'Identifiqué ahorros de costos por 450 millones de pesos al analizar contratos con proveedores.',
              'Presento el informe mensual de resultados al directorio.',
            ]),
            experience('Analista de control de gestión', 'Grupo Austral', 'Concepción', 'Oct 2017', 'Ago 2020', [
              'Preparé informes de rentabilidad para 6 líneas de negocio con SAP y Power BI.',
              'Concilié cuentas entre empresas del grupo por 3 000 millones de pesos sin observaciones en auditoría.',
              'Preparé la declaración mensual de IVA (Formulario 29) y su conciliación con el SII.',
              'Participé en la implantación de SAP S/4HANA en el módulo de finanzas.',
            ]),
          ],
          education: [
            education('Magíster en Control de Gestión', 'Universidad de Chile', 'Santiago', '', '2019'),
            education('Ingeniería Comercial', 'Pontificia Universidad Católica de Chile', 'Santiago', '2013', '2017'),
          ],
          skills: [
            skill('Finanzas', 'Presupuestos, proyecciones, análisis de costos, control de gestión, conciliaciones'),
            skill('Software', 'Excel avanzado, Power Query, Power BI, SAP S/4HANA, Oracle'),
            skill('Normativa', 'NIIF, IFRS, IVA, Formulario 29, Código Tributario'),
          ],
          certs: [cert('Financial Modeling & Valuation Analyst (FMVA)', 'Corporate Finance Institute', '2022')],
          languages: [language('Español', 'Nativo'), language('Inglés', 'Avanzado (C1)'), language('Portugués', 'Básico (A2)')],
        },
      ),
  },

  jr: {
    name: 'Primer empleo (recién titulado)',
    build: () =>
      createResume(
        ['contact', 'summary', 'education', 'experience', 'projects', 'skills', 'certs', 'languages'],
        {
          contact: {
            nombre: 'Benjamín Tapia Cárcamo',
            titular: 'Ingeniero civil industrial recién titulado',
            email: 'benjamin.tapia@ejemplo.cl',
            telefono: '+56 9 0000 3333',
            ciudad: 'Valparaíso, Chile',
            linkedin: 'linkedin.com/in/benjamin-tapia',
            web: '',
          },
          summary: {
            texto:
              'Ingeniero civil industrial recién titulado con práctica profesional en logística y mejora de procesos. Manejo de Excel, Power BI y metodología Lean. Busco mi primer empleo como analista de operaciones o de cadena de suministro en el sector portuario o de retail.',
          },
          education: [
            education('Ingeniería Civil Industrial', 'Pontificia Universidad Católica de Valparaíso', 'Valparaíso', '2018', '2024',
              'Titulado con distinción. Memoria de título: reducción de mermas en una planta de alimentos.'),
          ],
          experience: [
            experience('Práctica profesional en logística', 'Distribuidora Costa Norte', 'San Antonio', 'Ene 2025', 'Jul 2025', [
              'Reduje un 18 % el tiempo de despacho al reorganizar el flujo de picking del almacén.',
              'Construí un tablero en Power BI para dar seguimiento a 30 indicadores de inventario.',
              'Levanté el mapa de procesos de 3 áreas y propuse 5 mejoras, 3 de ellas implementadas.',
            ]),
            experience('Voluntario de educación financiera', 'Fundación Educa Futuro', 'Valparaíso', 'Mar 2023', 'Dic 2023', [
              'Capacité a 60 jóvenes de liceos públicos en finanzas personales.',
              'Organicé 4 talleres con una asistencia promedio del 92 %.',
            ]),
          ],
          projects: [
            project('Memoria de título: reducción de mermas', '', [
              'Reduje las mermas de una línea de producción del 6 % al 3,5 % con análisis de causa raíz.',
              'Propuse un plan de control validado por el jefe de planta.',
            ]),
          ],
          skills: [
            skill('Técnicas', 'Lean Manufacturing, 5S, mapeo de procesos (VSM), gestión de inventarios'),
            skill('Herramientas', 'Excel avanzado, Power BI, SQL básico, Minitab, AutoCAD'),
            skill('Habilidades blandas', 'Trabajo en equipo, comunicación, resolución de problemas'),
          ],
          certs: [cert('Lean Six Sigma Yellow Belt', 'Instituto de Calidad Austral', '2024')],
          languages: [language('Español', 'Nativo'), language('Inglés', 'Intermedio (B1)')],
        },
      ),
  },

  blank: {
    name: 'Plantilla en blanco',
    build: () =>
      createResume(['contact', 'summary', 'experience', 'education', 'skills'], {
        experience: [blankItem('experience')],
        education: [blankItem('education')],
        skills: [blankItem('skills')],
      }),
  },
};

export const SAMPLE_JOB =
  'Buscamos desarrollador/a full stack para unirse a nuestro equipo de producto. Requisitos: 4 años de experiencia con React, TypeScript y Node.js; diseño de APIs REST; bases de datos PostgreSQL; Docker y despliegue en AWS; pruebas automatizadas y CI/CD; Git y metodologías ágiles (Scrum). Se valorará experiencia con Next.js, GraphQL y Kubernetes. Trabajarás con diseño y producto, harás revisiones de código y mentorizarás a perfiles junior. Inglés avanzado.';
