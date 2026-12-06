import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { schemaTypes } from './schemaTypes';

const metaEnv = typeof import.meta !== 'undefined' ? import.meta.env : undefined;
const procEnv = typeof process !== 'undefined' ? process.env : undefined;

const projectId =
  metaEnv?.PUBLIC_SANITY_PROJECT_ID ||
  procEnv?.SANITY_STUDIO_PROJECT_ID ||
  procEnv?.PUBLIC_SANITY_PROJECT_ID ||
  'tu_project_id_aqui';

const dataset =
  metaEnv?.PUBLIC_SANITY_DATASET ||
  procEnv?.SANITY_STUDIO_DATASET ||
  procEnv?.PUBLIC_SANITY_DATASET ||
  'production';

export default defineConfig({
  name: 'rafa-sport-studio',
  title: 'RAFA | SPORT · Panel Admin',
  projectId,
  dataset,
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Catálogo RAFA | SPORT')
          .items([
            S.listItem()
              .title('Todas las Prendas')
              .child(
                S.documentTypeList('prenda')
                  .title('Prendas del Catálogo')
                  .defaultOrdering([
                    { field: 'orden', direction: 'asc' },
                    { field: '_createdAt', direction: 'desc' },
                  ])
              ),
            S.listItem()
              .title('En Stock (Disponibles)')
              .child(
                S.documentList()
                  .title('Prendas Disponibles')
                  .filter('_type == "prenda" && disponible == true')
              ),
            S.listItem()
              .title('Agotadas')
              .child(
                S.documentList()
                  .title('Prendas Agotadas')
                  .filter('_type == "prenda" && disponible == false')
              ),
            S.divider(),
            S.listItem()
              .title('Categorías')
              .child(
                S.documentTypeList('categoria')
                  .title('Categorías del Catálogo')
                  .defaultOrdering([
                    { field: 'orden', direction: 'asc' },
                    { field: 'nombre', direction: 'asc' },
                  ])
              ),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
  },
});
