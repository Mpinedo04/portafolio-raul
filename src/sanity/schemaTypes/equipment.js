import { equipmentCategories } from '../../lib/categories.js';

const equipmentSchema = {
  name: 'equipment',
  title: 'Equipamiento Técnico',
  type: 'document',
  icon: () => '🎥',
  orderings: [
    {
      title: 'Orden Manual',
      name: 'orderRankAsc',
      by: [{ field: 'orderRank', direction: 'asc' }],
    },
  ],
  fields: [
    {
      name: 'orderRank',
      title: '📌 Orden de Aparición',
      type: 'number',
      description: 'Número más bajo = aparece primero. Usa 10, 20, 30... para poder intercalar después.',
      validation: (Rule) => Rule.min(0),
    },
    {
      name: 'name',
      title: 'Nombre del Equipo',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'category',
      title: 'Categoría',
      type: 'string',
      options: {
        list: equipmentCategories.map(({ title, value }) => ({ title, value })),
      },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'model',
      title: 'Modelo Específico',
      type: 'string',
    },
    {
      name: 'specs',
      title: 'Especificaciones Técnicas',
      type: 'text',
      rows: 3,
    },
    {
      name: 'image',
      title: 'Foto del Equipo',
      type: 'image',
      options: { hotspot: true },
    },
  ],
  preview: {
    select: { title: 'name', subtitle: 'model' },
  },
};

export default equipmentSchema;
