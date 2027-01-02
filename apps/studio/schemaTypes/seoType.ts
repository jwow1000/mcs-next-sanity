import {defineField, defineType} from 'sanity'

export const seoType = defineType({
  name: 'seo',
  title: 'SEO',
  type: 'object',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      description: 'Overrides the story title in search results and link previews',
    }),
    defineField({
      name: 'description',
      type: 'text',
      rows: 3,
      validation: (rule) => rule.max(160).warning('Search engines may cut this off'),
    }),
    defineField({
      name: 'image',
      type: 'image',
      description: 'Overrides the main image in link previews (1200x630 recommended)',
      options: {hotspot: true},
    }),
  ],
})
