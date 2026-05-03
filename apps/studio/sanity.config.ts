import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from '@cms/schemas'

const projectId = process.env.SANITY_STUDIO_PROJECT_ID
const dataset = process.env.SANITY_STUDIO_DATASET ?? 'production'

if (!projectId) {
  throw new Error(
    'SANITY_STUDIO_PROJECT_ID is missing. Set it in apps/studio/.env.local',
  )
}

const SINGLETON_TYPES = new Set(['siteSettings'])
const SINGLETON_ACTIONS = new Set(['publish', 'discardChanges', 'restore'])

export default defineConfig({
  name: 'default',
  title: 'CMS SaaS',

  projectId,
  dataset,

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Inhalte')
          .items([
            S.listItem()
              .title('Website-Einstellungen')
              .id('siteSettings')
              .child(
                S.document()
                  .schemaType('siteSettings')
                  .documentId('siteSettings')
                  .title('Website-Einstellungen'),
              ),
            S.divider(),
            S.listItem()
              .title('Seiten')
              .schemaType('page')
              .child(S.documentTypeList('page').title('Seiten')),
            S.listItem()
              .title('Blog-Posts')
              .schemaType('post')
              .child(S.documentTypeList('post').title('Blog-Posts')),
            S.listItem()
              .title('Autoren')
              .schemaType('author')
              .child(S.documentTypeList('author').title('Autoren')),
          ]),
    }),
    visionTool({ defaultApiVersion: '2024-12-01' }),
  ],

  schema: {
    types: schemaTypes,
    templates: (templates) =>
      templates.filter(({ schemaType }) => !SINGLETON_TYPES.has(schemaType)),
  },

  document: {
    actions: (input, context) => {
      if (SINGLETON_TYPES.has(context.schemaType)) {
        return input.filter(({ action }) =>
          action ? SINGLETON_ACTIONS.has(action) : false,
        )
      }
      return input
    },
    newDocumentOptions: (prev, { creationContext }) => {
      if (creationContext.type === 'global') {
        return prev.filter(
          (template) => !SINGLETON_TYPES.has(template.templateId),
        )
      }
      return prev
    },
  },
})
