import { defineType, defineField } from 'sanity'

export const post = defineType({
  name: 'post',
  title: 'Blog-Post',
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
      options: { source: 'title' },
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'publishedAt',
      title: 'Veröffentlicht am',
      type: 'datetime',
      group: 'content',
      initialValue: () => new Date().toISOString(),
      validation: (R) => R.required(),
    }),
    defineField({
      name: 'author',
      title: 'Autor',
      type: 'reference',
      to: [{ type: 'author' }],
      group: 'content',
    }),
    defineField({
      name: 'excerpt',
      title: 'Zusammenfassung',
      type: 'text',
      rows: 3,
      group: 'content',
    }),
    defineField({
      name: 'mainImage',
      title: 'Hauptbild',
      type: 'image',
      group: 'content',
      options: { hotspot: true },
      fields: [{ name: 'alt', title: 'Alt-Text', type: 'string' }],
    }),
    defineField({
      name: 'body',
      title: 'Inhalt',
      type: 'array',
      group: 'content',
      of: [
        { type: 'block' },
        {
          type: 'image',
          options: { hotspot: true },
          fields: [{ name: 'alt', type: 'string' }],
        },
      ],
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'string' }],
      group: 'content',
      options: { layout: 'tags' },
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
  ],
  orderings: [
    {
      title: 'Datum (neueste zuerst)',
      name: 'dateDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
  ],
  preview: {
    select: { title: 'title', media: 'mainImage', date: 'publishedAt' },
    prepare: ({ title, media, date }) => ({
      title,
      subtitle: date
        ? new Intl.DateTimeFormat('de-CH', {
            timeZone: 'Europe/Zurich',
            dateStyle: 'medium',
          }).format(new Date(date))
        : '—',
      media,
    }),
  },
})
