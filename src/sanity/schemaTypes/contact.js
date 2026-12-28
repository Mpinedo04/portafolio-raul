const contactSchema = {
  name: 'contact',
  title: 'Página de Contacto',
  type: 'document',
  fieldsets: [
    { name: 'header', title: 'Cabecera' },
    { name: 'info', title: 'Información de contacto' },
    { name: 'advanced', title: 'Configuración avanzada del formulario', options: { collapsible: true, collapsed: true } },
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
      fieldset: 'header',
      title: 'Título Principal',
      type: 'string',
      initialValue: 'TRABAJEMOS JUNTOS',
    },
    {
      name: 'bannerImage',
      fieldset: 'header',
      title: 'Imagen de Fondo del Banner',
      type: 'image',
      options: { hotspot: true },
      description: 'Foto que aparecerá de fondo en la cabecera.',
    },
    {
      name: 'subtitle',
      fieldset: 'header',
      title: 'Subtítulo',
      type: 'string',
      initialValue: '¿Tienes un proyecto en mente? Cuéntame los detalles y hagámoslo realidad.',
    },
    {
      name: 'contactLocation',
      fieldset: 'info',
      title: 'Disponibilidad / Ubicación',
      description: 'El correo se edita en Contacto → Correo electrónico y pie de página.',
      type: 'string',
      initialValue: 'Proyectos nacionales e internacionales.',
    },
    {
      name: 'formspreeId',
      fieldset: 'advanced',
      title: 'ID de Formspree (Formulario)',
      type: 'string',
      description: 'El identificador de tu formulario en Formspree.io',
    },
  ],
};

export default contactSchema;
