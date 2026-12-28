const contactSchema = {
  name: 'contact',
  title: 'Página de Contacto',
  type: 'document',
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
      title: 'Título Principal',
      type: 'string',
      initialValue: 'TRABAJEMOS JUNTOS',
    },
    {
      name: 'bannerImage',
      title: 'Imagen de Fondo del Banner',
      type: 'image',
      options: { hotspot: true },
      description: 'Foto que aparecerá de fondo en la cabecera.',
    },
    {
      name: 'subtitle',
      title: 'Subtítulo',
      type: 'string',
      initialValue: '¿Tienes un proyecto en mente? Cuéntame los detalles y hagámoslo realidad.',
    },
    {
      name: 'contactLocation',
      title: 'Disponibilidad / Ubicación',
      type: 'string',
      initialValue: 'Proyectos nacionales e internacionales.',
    },
    {
      name: 'formspreeId',
      title: 'ID de Formspree (Formulario)',
      type: 'string',
      description: 'El identificador de tu formulario en Formspree.io',
    },
  ],
};

export default contactSchema;
