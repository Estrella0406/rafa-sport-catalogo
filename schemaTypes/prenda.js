import { defineField, defineType } from 'sanity';

export const CATEGORIAS_PRENDA = [
  { title: 'Camisetas', value: 'Camisetas' },
  { title: 'Shorts', value: 'Shorts' },
  { title: 'Conjuntos', value: 'Conjuntos' },
  { title: 'Accesorios', value: 'Accesorios' },
];

export const prenda = defineType({
  name: 'prenda',
  title: 'Prenda',
  type: 'document',
  fields: [
    defineField({
      name: 'nombre',
      title: 'Nombre de la prenda',
      type: 'string',
      description: 'Ejemplo: Camiseta Dry-Fit Pro Negra',
      validation: (Rule) =>
        Rule.required()
          .min(3)
          .max(80)
          .error('El nombre de la prenda es obligatorio (entre 3 y 80 caracteres).'),
    }),
    defineField({
      name: 'precio',
      title: 'Precio ($)',
      type: 'number',
      description: 'Precio en dólares americanos. Ejemplo: 18 o 24.5',
      validation: (Rule) =>
        Rule.required()
          .positive()
          .precision(2)
          .error('Ingresa un precio válido mayor a 0.'),
    }),
    defineField({
      name: 'descripcion',
      title: 'Breve descripción (tela, tallas)',
      type: 'string',
      description:
        'Detalle corto: tipo de tela, corte o tallas disponibles (máximo 2 líneas visibles en la tarjeta).',
      validation: (Rule) =>
        Rule.max(150).warning(
          'Procura mantenerla por debajo de 150 caracteres para que se lea completa en la tarjeta.'
        ),
    }),
    defineField({
      name: 'categoria',
      title: 'Categoría',
      type: 'string',
      options: {
        list: CATEGORIAS_PRENDA,
        layout: 'dropdown',
      },
      initialValue: 'Camisetas',
      validation: (Rule) =>
        Rule.required().error('Selecciona la categoría de la prenda.'),
    }),
    defineField({
      name: 'imagen',
      title: 'Foto de la prenda',
      type: 'image',
      description:
        'Se recomienda foto vertical (3:4). Usa el punto de enfoque (hotspot) para encuadrar la prenda.',
      options: {
        hotspot: true,
      },
      validation: (Rule) =>
        Rule.required().error('La foto de la prenda es obligatoria.'),
    }),
    defineField({
      name: 'disponible',
      title: '¿Disponible en stock?',
      type: 'boolean',
      description:
        'Actívalo si hay unidades disponibles. Si lo desactivas, se mostrará con la etiqueta "Agotado".',
      initialValue: true,
    }),
    defineField({
      name: 'orden',
      title: 'Orden de aparición',
      type: 'number',
      description:
        'Opcional. Número más bajo aparece primero en el catálogo (ej: 1, 2, 3).',
      validation: (Rule) =>
        Rule.integer()
          .min(1)
          .warning('Usa números enteros positivos a partir de 1.'),
    }),
  ],
  orderings: [
    {
      title: 'Orden de aparición (1 → N)',
      name: 'ordenAsc',
      by: [
        { field: 'orden', direction: 'asc' },
        { field: '_createdAt', direction: 'desc' },
      ],
    },
    {
      title: 'Precio: menor a mayor',
      name: 'precioAsc',
      by: [{ field: 'precio', direction: 'asc' }],
    },
    {
      title: 'Precio: mayor a menor',
      name: 'precioDesc',
      by: [{ field: 'precio', direction: 'desc' }],
    },
  ],
  preview: {
    select: {
      title: 'nombre',
      precio: 'precio',
      categoria: 'categoria',
      disponible: 'disponible',
      orden: 'orden',
      media: 'imagen',
    },
    prepare({ title, precio, categoria, disponible, orden, media }) {
      const estado = disponible === false ? 'AGOTADO' : 'En stock';
      const precioFmt =
        typeof precio === 'number'
          ? `$${Number.isInteger(precio) ? precio : precio.toFixed(2)}`
          : 'Sin precio';
      const ordenTag = orden ? ` · #${orden}` : '';
      return {
        title: title || 'Prenda sin nombre',
        subtitle: `${precioFmt} · ${categoria || 'Sin categoría'} · ${estado}${ordenTag}`,
        media,
      };
    },
  },
});
