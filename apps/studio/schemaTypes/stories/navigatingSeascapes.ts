import {defineArrayMember, defineField, defineType} from 'sanity'

const altField = defineField({
  name: 'alt',
  title: 'Alternative Text',
  type: 'string',
  description: 'Describes this for screen readers',
})

/** Selected in a story's Content field. */
export const navigatingSeascapes = defineType({
  name: 'navigatingSeascapes',
  type: 'object',
  fields: [
    defineField({
      name: 'background',
      type: 'image',
      description: 'Fills the screen behind the columns. Shown in black and white',
      options: {hotspot: true},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'sections',
      type: 'array',
      description: 'One column each, from left to right',
      of: [
        defineArrayMember({
          name: 'seascapeSection',
          title: 'Section',
          type: 'object',
          fields: [
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            defineField({
              name: 'cover',
              type: 'image',
              description: 'Fills the column when it is pointed at. Shown in black and white',
              options: {hotspot: true},
            }),
            defineField({
              name: 'text',
              type: 'array',
              description: 'Images added here sit small, in between the text',
              of: [
                defineArrayMember({type: 'block'}),
                defineArrayMember({type: 'image', options: {hotspot: true}, fields: [altField]}),
              ],
            }),
            defineField({
              name: 'media',
              type: 'array',
              description: 'Shown large, next to the text. Portrait images in a row share a line',
              of: [
                defineArrayMember({type: 'image', options: {hotspot: true}, fields: [altField]}),
                defineArrayMember({
                  name: 'video',
                  title: 'Video',
                  type: 'file',
                  options: {accept: 'video/mp4'},
                  fields: [altField],
                }),
              ],
            }),
          ],
          preview: {select: {title: 'title', media: 'cover'}},
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {prepare: () => ({title: 'Navigating Seascapes'})},
})
