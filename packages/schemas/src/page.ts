import { defineType, defineField } from 'sanity'

export const page = defineType({
  name: 'page',
  title: 'Seite',
  type: 'document',
  groups: [
    { name: 'content', title: 'Inhalt', default: true },
    { name: 'seo', title: 'SEO' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Titel',
      type: 'string',
      group: 'content',
      validation: (R) => R.required().max(120),
    }),
    defineField({
      name: 'slug',
      title: 'URL-Pfad',
      type: 'slug',
      group: 'content',
      options: { source: 'title', maxLength: 96 },
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'content',
      title: 'Inhalt',
      type: 'array',
      group: 'content',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [{ name: 'alt', title: 'Alt-Text', type: 'string' }],
        },
      ],
    }),
    defineField({
      name: 'seoTitle',
      title: 'Meta Titel',
      type: 'string',
      group: 'seo',
      validation: (R) => R.max(60),
    }),
    defineField({
      name: 'seoDescription',
      title: 'Meta Beschreibung',
      type: 'text',
      group: 'seo',
      rows: 3,
      validation: (R) => R.max(160),
    }),
    defineField({
      name: 'noIndex',
      title: 'Nicht indexieren',
      type: 'boolean',
      group: 'seo',
      initialValue: false,
    }),
  ],
  preview: {
    select: { title: 'title', slug: 'slug.current' },
    prepare: ({ title, slug }) => ({ title, subtitle: `/${slug ?? ''}` }),
  },
})
