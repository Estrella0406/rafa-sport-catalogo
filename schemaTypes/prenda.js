import { defineField, defineType } from 'sanity';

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
      type: 'reference',
      to: [{ type: 'categoria' }],
      description:
        'Elige una categoría existente o crea una nueva en la sección "Categorías" (ej. Faldas, Leggings, Tops).',
      validation: (Rule) =>
        Rule.required().error('Selecciona una categoría para la prenda.'),
    }),
    defineField({
      name: 'imagen',
      title: 'Foto principal de la prenda',
      type: 'image',
      description:
        'Portada de la prenda en el catálogo y miniatura de WhatsApp. Usa el punto de enfoque (hotspot) para encuadrarla.',
      options: {
        hotspot: true,
      },
      validation: (Rule) =>
        Rule.required().error('La foto principal de la prenda es obligatoria.'),
    }),
    defineField({
      name: 'galeria',
      title: 'Fotos adicionales (máximo 4 · 5 en total con la principal)',
      type: 'array',
      description:
        'Opcional. Sube hasta 4 fotos extra de otros colores o ángulos (máximo 5 fotos en total por prenda).',
      validation: (Rule) =>
        Rule.max(4).error(
          'Puedes subir máximo 4 fotos adicionales (5 fotos en total contando la foto principal).'
        ),
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [
            defineField({
              name: 'etiqueta',
              title: 'Color o detalle (opcional)',
              type: 'string',
              description: 'Ejemplo: Color beige, Vista trasera, Detalle tela',
            }),
          ],
        },
      ],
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
      categoriaRef: 'categoria.nombre',
      categoriaLegacy: 'categoria',
      disponible: 'disponible',
      orden: 'orden',
      media: 'imagen',
    },
    prepare({ title, precio, categoriaRef, categoriaLegacy, disponible, orden, media }) {
      const estado = disponible === false ? 'AGOTADO' : 'En stock';
      const precioFmt =
        typeof precio === 'number'
          ? `$${Number.isInteger(precio) ? precio : precio.toFixed(2)}`
          : 'Sin precio';
      const cat =
        categoriaRef ||
        (typeof categoriaLegacy === 'string' ? categoriaLegacy : 'Sin categoría');
      const ordenTag = orden ? ` · #${orden}` : '';
      return {
        title: title || 'Prenda sin nombre',
        subtitle: `${precioFmt} · ${cat} · ${estado}${ordenTag}`,
        media,
      };
    },
  },
});
