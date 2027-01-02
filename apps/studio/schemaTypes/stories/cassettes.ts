import {defineArrayMember, defineField, defineType} from 'sanity'

/** Selected in a story's Content field. Can be used by any number of stories. */
export const cassettes = defineType({
  name: 'cassettes',
  type: 'object',
  fields: [
    defineField({
      name: 'cassettes',
      type: 'array',
      description: 'From left to right on the shelf. The first one is open at the start',
      of: [
        defineArrayMember({
          name: 'cassette',
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Song Title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'length',
              type: 'string',
              description: 'Minutes and seconds, such as 4:08',
              validation: (rule) => rule.regex(/^\d+:[0-5]\d$/, {name: 'length, such as 4:08'}),
            }),
            defineField({
              name: 'description',
              type: 'text',
              rows: 5,
              description: 'Shown below the cassette while it is open',
            }),
            defineField({
              name: 'url',
              title: 'Link to Song',
              type: 'url',
              description: 'Opens when the cover is clicked, such as a YouTube video',
            }),
            defineField({
              name: 'cover',
              type: 'image',
              description: 'The front of the cassette, upright. About 1200 by 1900 pixels',
              validation: (rule) => rule.required().assetRequired(),
            }),
            defineField({
              name: 'spine',
              type: 'image',
              description: 'The narrow side, seen on the shelf. About 300 by 1900 pixels',
              validation: (rule) => rule.required().assetRequired(),
            }),
          ],
          preview: {select: {title: 'title', subtitle: 'length', media: 'cover'}},
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {media: 'cassettes.0.cover'},
    prepare: ({media}) => ({title: 'Cassettes', media}),
  },
})
