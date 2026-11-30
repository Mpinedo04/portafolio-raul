const settingsSchema = {
  name: 'settings',
  title: 'Configuración Global y Banners de Proyectos',
  type: 'document',
  groups: [
    {
      name: 'global',
      title: '⚙️ CONFIGURACIÓN GLOBAL',
      default: true,
    },
    {
      name: 'projectBanners',
      title: '🎬 BANNERS DE PROYECTOS',
    },
  ],
  fieldsets: [
    {
      name: 'globalIdentity',
      title: 'Identidad y navegación',
      options: { collapsible: true, collapsed: false },
    },
    {
      name: 'globalFooter',
      title: 'Pie de página y contacto',
      options: { collapsible: true, collapsed: false },
    },
    {
      name: 'globalStyle',
      title: 'Tipografía y fondo',
      options: { collapsible: true, collapsed: false },
    },
    {
      name: 'globalSeo',
      title: 'SEO global',
      options: { collapsible: true, collapsed: false },
    },
    {
      name: 'projectBannerFields',
      title: 'Banners y textos de las páginas de Proyectos',
      options: { collapsible: false },
    },
  ],
  fields: [
    {
      name: 'locale',
      title: 'Idioma',
      type: 'string',
      group: 'global',
      initialValue: 'es',
      hidden: true,
    },
    {
      name: 'brandName',
      title: 'Nombre de la Marca (Logo)',
      type: 'string',
      group: 'global',
      fieldset: 'globalIdentity',
      initialValue: 'RAÚL GARCÍA',
    },
    {
      name: 'portfolioTitle',
      title: 'Título Página Hub Proyectos',
      type: 'string',
      group: 'projectBanners',
      fieldset: 'projectBannerFields',
      initialValue: 'PROYECTOS',
    },
    {
      name: 'portfolioSubtitle',
      title: 'Subtítulo Hub Proyectos',
      type: 'string',
      group: 'projectBanners',
      fieldset: 'projectBannerFields',
      initialValue: 'Selecciona una categoría para explorar mi trayectoria creativa.',
    },
    {
      name: 'portfolioBanner',
      title: 'Banner Hub Proyectos',
      type: 'image',
      group: 'projectBanners',
      fieldset: 'projectBannerFields',
      options: { hotspot: true },
      description: 'Imagen de cabecera para la página principal de /portfolio',
    },
    {
      name: 'propiosTitle',
      title: 'Título Página Proyectos Propios',
      type: 'string',
      group: 'projectBanners',
      fieldset: 'projectBannerFields',
      initialValue: 'PROYECTOS PROPIOS',
    },
    {
      name: 'propiosSubtitle',
      title: 'Subtítulo Proyectos Propios',
      type: 'string',
      group: 'projectBanners',
      fieldset: 'projectBannerFields',
      initialValue: 'Cortometrajes, estudios y experimentación personal.',
    },
    {
      name: 'propiosBanner',
      title: 'Banner Proyectos Propios',
      type: 'image',
      group: 'projectBanners',
      fieldset: 'projectBannerFields',
      options: { hotspot: true },
      description: 'Imagen de cabecera para la página de /portfolio/propios',
    },
    {
      name: 'externosTitle',
      title: 'Título Página Trabajos Externos',
      type: 'string',
      group: 'projectBanners',
      fieldset: 'projectBannerFields',
      initialValue: 'TRABAJOS EXTERNOS',
    },
    {
      name: 'externosSubtitle',
      title: 'Subtítulo Trabajos Externos',
      type: 'string',
      group: 'projectBanners',
      fieldset: 'projectBannerFields',
      initialValue: 'Clientes, empresas y proyectos producidos para terceros.',
    },
    {
      name: 'externosBanner',
      title: 'Banner Trabajos Externos',
      type: 'image',
      group: 'projectBanners',
      fieldset: 'projectBannerFields',
      options: { hotspot: true },
      description: 'Imagen de cabecera para la página de /portfolio/externos',
    },
    {
      name: 'contactEmail',
      title: 'Email Global (Footer / Contacto)',
      type: 'string',
      group: 'global',
      fieldset: 'globalFooter',
    },
    {
      name: 'contactPhone',
      title: 'Teléfono / WhatsApp',
      type: 'string',
      group: 'global',
      fieldset: 'globalFooter',
    },
    {
      name: 'contactLocation',
      title: 'Ubicación / Disponibilidad',
      type: 'string',
      group: 'global',
      fieldset: 'globalFooter',
    },
    {
      name: 'footerDescription',
      title: 'Descripción Corta para el Pie de Página',
      type: 'text',
      rows: 2,
      group: 'global',
      fieldset: 'globalFooter',
      initialValue: 'Filmmaker & Editor de Vídeo especializado en proyectos cinematográficos y documentales.',
    },
    {
      name: 'socialLinks',
      title: 'Redes Sociales Globales',
      type: 'array',
      group: 'global',
      fieldset: 'globalIdentity',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'platform',
              title: 'Plataforma',
              type: 'string',
              options: {
                list: [
                  { title: 'YouTube', value: 'Youtube' },
                  { title: 'Instagram', value: 'Instagram' },
                  { title: 'Vimeo', value: 'Video' },
                  { title: 'Gmail / Correo', value: 'Mail' },
                ]
              },
              validation: (Rule) => Rule.required(),
            },
            {
              name: 'url',
              title: 'URL Completa',
              type: 'url',
              validation: (Rule) =>
                Rule.required().uri({
                  scheme: ['http', 'https', 'mailto'],
                }),
            },
          ],
        },
      ],
    },
    {
      name: 'logoFont',
      title: '✏️ Tipografía del LOGO / Marca',
      type: 'string',
      group: 'global',
      fieldset: 'globalStyle',
      description: 'Fuente para "RAÚL GARCÍA" en la cabecera y el pie de página.',
      options: {
        list: [
          { title: 'Poppins (Llamativa y con cuerpo)', value: 'Poppins' },
          { title: 'Bebas Neue (Alta y cinematográfica)', value: 'Bebas+Neue' },
          { title: 'Oswald (Condensada e impactante)', value: 'Oswald' },
          { title: 'Playfair Display (Elegante, con serifa)', value: 'Playfair+Display' },
          { title: 'Raleway (Fina y sofisticada)', value: 'Raleway' },
          { title: 'Inter (Limpia y moderna)', value: 'Inter' },
        ]
      },
      initialValue: 'Poppins',
    },
    {
      name: 'headingFont',
      title: '🔠 Tipografía TÍTULOS Principales',
      type: 'string',
      group: 'global',
      fieldset: 'globalStyle',
      description: 'Para títulos grandes de sección: "EQUIPO TÉCNICO", "FORMACIÓN ACADÉMICA", banners...',
      options: {
        list: [
          { title: 'Poppins (Llamativa y con cuerpo)', value: 'Poppins' },
          { title: 'Oswald (Condensada e impactante)', value: 'Oswald' },
          { title: 'Raleway (Fina y sofisticada)', value: 'Raleway' },
          { title: 'Inter (Limpia y moderna)', value: 'Inter' },
          { title: 'Helvetica (Clásica y neutra)', value: 'Helvetica' },
        ]
      },
      initialValue: 'Poppins',
    },
    {
      name: 'subtitleFont',
      title: '🔡 Tipografía SUBTÍTULOS / Nombres',
      type: 'string',
      group: 'global',
      fieldset: 'globalStyle',
      description: 'Para nombres de proyecto, software, equipos, subtítulos de tarjetas...',
      options: {
        list: [
          { title: 'Poppins (Llamativa y con cuerpo)', value: 'Poppins' },
          { title: 'Inter (Limpia y moderna)', value: 'Inter' },
          { title: 'Montserrat (Moderna y limpia)', value: 'Montserrat' },
          { title: 'Raleway (Fina y sofisticada)', value: 'Raleway' },
          { title: 'Helvetica (Clásica y neutra)', value: 'Helvetica' },
        ]
      },
      initialValue: 'Poppins',
    },
    {
      name: 'bodyFont',
      title: '📝 Tipografía CUERPO de Texto',
      type: 'string',
      group: 'global',
      fieldset: 'globalStyle',
      description: 'Para descripciones, bio, párrafos, badges, navegación y textos generales.',
      options: {
        list: [
          { title: 'Montserrat (Moderna y limpia)', value: 'Montserrat' },
          { title: 'Lato (Amigable y redondeada)', value: 'Lato' },
          { title: 'Open Sans (Tradicional y neutra)', value: 'Open+Sans' },
          { title: 'Nunito (Fresca y actual)', value: 'Nunito' },
          { title: 'Inter (Limpia y moderna)', value: 'Inter' },
        ]
      },
      initialValue: 'Montserrat',
    },
    {
      name: 'backgroundGradient',
      title: 'Fondo de la Web (Degradado)',
      type: 'string',
      group: 'global',
      fieldset: 'globalStyle',
      options: {
        list: [
          { title: 'Gris Premium', value: 'gris-premium' },
          { title: 'Azul Oscuro', value: 'azul-oscuro' },
          { title: 'Negro Puro', value: 'negro-puro' },
          { title: 'Grafito', value: 'grafito' },
          { title: 'Carbón Profundo', value: 'carbon' },
          { title: 'Obsidiana', value: 'obsidiana' },
          { title: 'Humo Nocturno', value: 'humo' },
          { title: 'Medianoche', value: 'medianoche' },
        ]
      },
      initialValue: 'gris-premium',
      description: 'Elige el degradado de fondo para toda la web.',
    },
    {
      name: 'seo',
      title: 'SEO Global y Metadatos',
      type: 'object',
      group: 'global',
      fieldset: 'globalSeo',
      description: 'Actualmente la web usa metadatos curados en código; este bloque queda disponible para cuando se vuelva a enlazar.',
      fields: [
        { name: 'metaTitle', title: 'Título para Google', type: 'string', description: 'Ej: Raúl García | Filmmaker & Director' },
        { name: 'metaDescription', title: 'Descripción para Google', type: 'text', rows: 3 },
      ],
    },
  ],
};

export default settingsSchema;
