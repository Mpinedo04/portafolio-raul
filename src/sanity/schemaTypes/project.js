const projectSchema = {
  name: 'project',
  title: 'Catálogo de Proyectos',
  type: 'document',
  icon: () => '🎬',
  groups: [
    { name: 'general', title: '📌 General', default: true },
    { name: 'media', title: '🖼️ Medios' },
    { name: 'details', title: '📝 Detalles' },
  ],
  orderings: [
    {
      title: 'Orden Manual',
      name: 'orderRankAsc',
      by: [{ field: 'orderRank', direction: 'asc' }],
    },
  ],
  preview: {
    select: { title: 'title', media: 'mainImage', featured: 'featured', featuredOrder: 'featuredOrder', orderRank: 'orderRank' },
    prepare({ title, media, featured, featuredOrder, orderRank }) {
      const catalog = `Catálogo · ${orderRank ?? 'sin número'}`;
      const subtitle = featured ? `${catalog}   |   Inicio · ${featuredOrder ?? 'orden del catálogo'}` : catalog;
      return { title, media, subtitle };
    },
  },
  fields: [
    {
      name: 'orderRank',
      title: 'Orden en el catálogo',
      type: 'number',
      group: 'general',
      description: 'Número más bajo = aparece primero. Usa 10, 20, 30... para poder intercalar después.',
      validation: (Rule) => Rule.min(0),
    },
    {
      name: 'title',
      title: 'Título del Proyecto',
      type: 'string',
      group: 'general',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'slug',
      hidden: true,
      title: 'Slug',
      type: 'slug',
    },
    {
      name: 'subtitle',
      title: 'Subtítulo / Frase Corta',
      type: 'string',
      group: 'general',
      description: 'Ej: "Parodia musical de Espresso", "Documental urbano"',
    },
    {
      name: 'category',
      title: 'Categoría',
      type: 'string',
      group: 'general',
      options: {
        list: [
          { title: 'Proyecto Propio', value: 'propio' },
          { title: 'Proyecto Externo', value: 'externo' },
        ],
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'customLabel',
      title: 'Etiqueta Visible (Badge)',
      type: 'string',
      group: 'general',
      description: 'Texto libre para el recuadrito. Ej: "YouTube", "Estudios", "Cliente", "Empresa"',
    },
    {
      name: 'mainImage',
      title: 'Imagen Principal / Miniatura',
      type: 'image',
      group: 'media',
      options: {
        hotspot: true,
      },
    },
    {
      name: 'videoUrl',
      title: 'URL del Vídeo (YouTube/Vimeo)',
      type: 'url',
      group: 'media',
      description: 'Enlace al vídeo para incrustar',
    },
    {
      name: 'behindTheScenes',
      title: 'Making Of / BTS (Fotos y Vídeos)',
      type: 'array',
      group: 'media',
      of: [
        { type: 'image', options: { hotspot: true }, title: 'Imagen directa' },
        {
          type: 'object',
          name: 'youtubeVideo',
          title: 'Vídeo de YouTube / Vimeo',
          fields: [
            { name: 'url', title: 'Enlace del Video', type: 'url', validation: (Rule) => Rule.required() }
          ],
          preview: {
            select: { subtitle: 'url' },
            prepare(selection) {
              return { title: '🎥 Vídeo BTS', subtitle: selection.subtitle }
            }
          }
        }
      ],
      description: 'Añade fotos o pega la URL a vídeos de tomas falsas u otros momentos.',
    },
    {
      name: 'audioUrl',
      hidden: true,
      title: 'Enlace de Audio',
      type: 'url',
      group: 'media',
    },
    {
      name: 'description',
      title: 'Descripción del Proyecto',
      type: 'text',
      group: 'details',
      rows: 5,
    },
    {
      name: 'role',
      title: 'Mi Rol / Tareas',
      type: 'string',
      group: 'details',
      description: 'Ej: Director de Fotografía, Montador, etc.',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'year',
      title: 'Año de Producción',
      type: 'number',
      group: 'details',
    },
    {
      name: 'tags',
      hidden: true,
      title: 'Etiquetas',
      type: 'array',
      group: 'details',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    },
    {
      name: 'featured',
      title: '🎥 Destacar en Página de Inicio',
      type: 'boolean',
      group: 'general',
      initialValue: false,
    },
    {
      name: 'featuredOrder',
      title: 'Orden en destacados de Inicio (opcional)',
      type: 'number',
      group: 'general',
      hidden: ({ document }) => !document?.featured,
      description: 'Los destacados con número aparecen primero, de menor a mayor. El resto sigue el orden del catálogo.',
      validation: (Rule) => Rule.integer().min(0),
    },
    {
      name: 'seo',
      hidden: true,
      title: 'SEO Personalizado para este Proyecto',
      type: 'object',
      description: 'Reservado para futuras páginas individuales de proyecto (actualmente sin efecto en la web).',
      fields: [
        { name: 'metaTitle', title: 'Título SEO', type: 'string' },
        { name: 'metaDescription', title: 'Descripción SEO', type: 'text', rows: 3 },
      ],
    },
  ],
};

export default projectSchema;
