const aboutSchema = {
  name: 'about',
  title: 'Sobre Mí',
  type: 'document',
  groups: [
    { name: 'header', title: 'Cabecera' },
    { name: 'content', title: 'Biografía y CV', default: true },
    { name: 'timeline', title: 'Trayectoria' },
    { name: 'gallery', title: 'Galería en acción' },
  ],
  fields: [
    {
      name: 'seo',
      hidden: true,
      title: 'SEO de la Página',
      type: 'object',
      fields: [
        { name: 'metaTitle', title: 'Título para Google', type: 'string' },
        { name: 'metaDescription', title: 'Descripción para Google', type: 'text', rows: 3 },
      ],
    },
    {
      name: 'title',
      title: 'Título de la Sección',
      type: 'string',
      initialValue: 'BIO & TRAYECTORIA',
      group: 'header',
    },
    {
      name: 'subtitle',
      title: 'Subtítulo',
      type: 'string',
      initialValue: 'La evolución de un apasionado por el séptimo arte.',
      group: 'header',
    },
    {
      name: 'bannerImage',
      title: 'Imagen de Fondo del Banner',
      type: 'image',
      options: { hotspot: true },
      group: 'header',
      description: 'Foto que aparecerá de fondo en la cabecera de la página.',
    },
    {
      name: 'storyTitle',
      title: 'Título de la Historia',
      type: 'string',
      initialValue: 'CÓMO LLEGUÉ AQUÍ',
      group: 'content',
    },
    {
      name: 'bio',
      title: 'Biografía principal',
      description: 'Inicio usa los primeros 280 caracteres si dejas vacío el resumen de portada.',
      type: 'text',
      rows: 10,
      group: 'content',
    },
    {
      name: 'profileImage',
      title: 'Foto de Perfil Principal',
      type: 'image',
      options: { hotspot: true },
      group: 'content',
    },

    {
      name: 'cvFile',
      title: 'Archivo CV (PDF)',
      type: 'file',
      group: 'content',
      description: 'Sube tu currículum en formato PDF para descarga.',
      options: {
        accept: '.pdf',
      },
    },
    {
      name: 'stages',
      title: 'Etapas de Vida (Timeline)',
      type: 'array',
      group: 'timeline',
      description: 'Cada etapa se mostrará alternando imagen/texto en un timeline visual.',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'stageTitle', title: 'Título de la Etapa', type: 'string', description: 'Ej: "Los inicios", "La formación"' },
            { name: 'stageText', title: 'Descripción', type: 'text', rows: 4 },
            { name: 'stageImage', title: 'Foto de la Época', type: 'image', options: { hotspot: true } },
          ],
          preview: {
            select: { title: 'stageTitle' },
          },
        },
      ],
    },
    {
      name: 'galleryTitle',
      title: 'Título de Galería',
      type: 'string',
      initialValue: 'EN ACCIÓN',
      group: 'gallery',
    },
    {
      name: 'galleryEffect',
      title: 'Efecto de Transición de la Galería',
      type: 'string',
      group: 'gallery',
      description: 'Elige cómo se animan las páginas de fotos al cambiar.',
      options: {
        list: [
          { title: '🧊 Cubo 3D', value: 'cube' },
          { title: '🌊 Barrido Profundo', value: 'sweep' },
          { title: '🃏 Tarjetas Apiladas', value: 'cards' },
          { title: '✨ Desvanecer', value: 'fade' },
        ],
      },
      initialValue: 'cube',
    },
    {
      name: 'actionPhotos',
      title: 'Fotos en Acción / Rodaje',
      type: 'array',
      of: [{ type: 'image', options: { hotspot: true } }],
      group: 'gallery',
    },
  ],
};

export default aboutSchema;
