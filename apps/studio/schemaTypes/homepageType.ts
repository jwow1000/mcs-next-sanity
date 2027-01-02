import {defineField, defineType} from 'sanity'

/** A single document: registered under `document.singletons` in sanity.config.ts. */
export const homepageType = defineType({
  name: 'homepage',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      initialValue: 'Mumbai Climate Stories',
      validation: (rule) => rule.required(),
    }),
    defineField({name: 'description', type: 'text', rows: 5}),
  ],
  preview: {prepare: () => ({title: 'Homepage'})},
})
