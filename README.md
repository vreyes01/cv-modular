# CV modular para ATS

Sitio web estático para armar un currículum por módulos y dejarlo listo para sistemas de seguimiento de candidatos (ATS). No necesita servidor, base de datos ni proceso de compilación.

## Qué hace

- **Módulos**: contacto, resumen, experiencia, educación, habilidades, proyectos, certificaciones, idiomas y logros. Se pueden añadir, quitar y reordenar.
- **Ejemplos**: cuatro currículums completos (desarrollo de software, marketing digital, finanzas y primer empleo) y una plantilla en blanco.
- **Guía por módulo**: cada bloque trae un consejo y un ejemplo de lo que sí y lo que no.
- **Análisis ATS**: puntaje y avisos sobre contacto, secciones clave, fechas, cifras en los logros, símbolos y extensión.
- **Comparación con una oferta**: extrae las palabras clave de una oferta y muestra cuáles faltan en el currículum.
- **Exportación**: PDF con texto real (Helvetica, una columna), copia como texto plano e impresión.
- Los datos se guardan solo en el navegador de cada persona (`localStorage`).

## Estructura

```
.
├── index.html              Página única; solo estructura y enlaces
├── css/
│   ├── tokens.css          Colores, tipografías y radios (incluye modo oscuro)
│   ├── base.css            Reinicio y estilos de elementos HTML
│   ├── layout.css          Cabecera, paneles y pestañas
│   ├── components.css      Botones, módulos del editor, panel ATS, aviso y diálogo
│   ├── resume.css          Hoja del currículum (vista previa)
│   └── print.css           Estilos de impresión
├── js/
│   ├── main.js             Punto de entrada: conecta todo
│   ├── utils.js            Funciones auxiliares
│   ├── config/
│   │   └── modules.js      Definición de módulos y campos
│   ├── data/
│   │   └── examples.js     Currículums de ejemplo y oferta de muestra
│   ├── core/
│   │   └── state.js        Estado y persistencia en localStorage
│   ├── features/
│   │   ├── editor.js       Editor de módulos
│   │   ├── preview.js      Vista previa del currículum
│   │   ├── resume-text.js  Conversión a texto plano
│   │   ├── ats-checks.js   Reglas de revisión ATS (función pura)
│   │   ├── ats-panel.js    Panel de análisis y comparación con oferta
│   │   ├── keywords.js     Palabras clave de la oferta
│   │   └── pdf.js          Exportación a PDF
│   └── ui/
│       ├── icons.js        Íconos SVG
│       ├── tabs.js         Pestañas
│       ├── toast.js        Avisos
│       └── dialog.js       Diálogo de texto
├── assets/
│   └── favicon.svg
└── vendor/
    ├── jspdf.umd.min.js    jsPDF 2.5.1 (licencia MIT, ver jspdf.LICENSE.txt)
    └── jspdf.LICENSE.txt
```

## Probar en local

El JavaScript usa módulos ES, que los navegadores no cargan al abrir el archivo directamente (`file://`). Sirve la carpeta con cualquier servidor estático:

```bash
python3 -m http.server 8000
```

Luego abre <http://localhost:8000>.

## Publicar en GitHub Pages

1. Sube el contenido del repositorio a la rama `main`.
2. En **Settings → Pages**, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. El sitio queda en `https://<usuario>.github.io/<repositorio>/`.

El archivo `.nojekyll` evita que GitHub procese el sitio con Jekyll.

## Cómo ampliarlo

- **Añadir un módulo**: define sus campos en `js/config/modules.js`, y añade cómo se escribe en `js/features/resume-text.js`, `preview.js` y `pdf.js`.
- **Añadir un ejemplo**: agrégalo a `js/data/examples.js`; aparece solo en el menú.
- **Cambiar colores o tipografías**: edita `css/tokens.css`.
- **Ajustar las reglas del análisis**: `js/features/ats-checks.js`.

## Dependencias externas

- [jsPDF](https://github.com/parallax/jsPDF) 2.5.1, incluida en `vendor/`.
- Tipografías Bricolage Grotesque y Public Sans desde Google Fonts. Si no cargan, el sitio usa la fuente del sistema. La hoja del currículum y el PDF no las usan: van en Arial y Helvetica.
