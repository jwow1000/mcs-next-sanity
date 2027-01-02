import {defineArrayMember, defineField, defineType} from 'sanity'

/** Selected in a story's Content field. Can be used by any number of stories. */
export const photoWall = defineType({
  name: 'photoWall',
  type: 'object',
  fields: [
    defineField({
      name: 'voices',
      title: 'Photos and Quotes',
      type: 'array',
      description:
        'They fill the wall from top to bottom, column by column. Click one on the page to read its quote',
      of: [
        defineArrayMember({
          name: 'voice',
          title: 'Photo with Quote',
          type: 'object',
          fields: [
            defineField({
              name: 'photo',
              type: 'image',
              description:
                'Black and white on the wall, in color when opened. Without a photo, the wall shows the start of the quote',
              fields: [
                defineField({
                  name: 'alt',
                  title: 'Alternative Text',
                  type: 'string',
                  description: 'Describes the photo for screen readers',
                }),
              ],
            }),
            defineField({
              name: 'quote',
              type: 'text',
              rows: 6,
              description: 'Include the quotation marks. Leave an empty line between paragraphs',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'speaker',
              type: 'string',
              description: 'Name, role and place',
            }),
          ],
          preview: {select: {title: 'quote', subtitle: 'speaker', media: 'photo'}},
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {media: 'voices.0.photo'},
    prepare: ({media}) => ({title: 'Photo Wall', media}),
  },
})
