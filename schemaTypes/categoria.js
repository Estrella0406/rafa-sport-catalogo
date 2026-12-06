import { defineField, defineType } from 'sanity';

export const categoria = defineType({
  name: 'categoria',
  title: 'Categoría',
  type: 'document',
  fields: [
    defineField({
      name: 'nombre',
      title: 'Nombre de la categoría',
      type: 'string',
      description: 'Ejemplo: Camisetas, Shorts, Faldas, Conjuntos, Leggings, Accesorios',
      validation: (Rule) =>
        Rule.required()
          .min(2)
          .max(40)
          .error('El nombre de la categoría es obligatorio (entre 2 y 40 caracteres).'),
    }),
    defineField({
      name: 'orden',
      title: 'Orden en los filtros (Opcional)',
      type: 'number',
      description: 'Número más bajo aparece primero en las pestañas del catálogo (ej: 1, 2, 3).',
      validation: (Rule) =>
        Rule.integer()
          .min(1)
          .warning('Usa números enteros positivos a partir de 1.'),
    }),
  ],
  orderings: [
    {
      title: 'Orden en filtros (1 → N)',
      name: 'ordenAsc',
      by: [
        { field: 'orden', direction: 'asc' },
        { field: 'nombre', direction: 'asc' },
      ],
    },
  ],
  preview: {
    select: {
      title: 'nombre',
      orden: 'orden',
    },
    prepare({ title, orden }) {
      return {
        title: title || 'Categoría sin nombre',
        subtitle: orden ? `Orden #${orden}` : 'Orden alfabético',
      };
    },
  },
});

