import {defineArrayMember, defineField, defineType} from 'sanity'

const SEASONS = [1, 2, 3, 4].map((value) => ({title: `Season ${value}`, value}))

const positionField = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'number',
    description: 'In percent of the part of the drawing shown on wide screens (16:9)',
    initialValue: 50,
    validation: (rule) => rule.required().min(0).max(100),
  })

/** Selected in a story's Content field. */
export const seasonMap = defineType({
  name: 'seasonMap',
  title: 'Map through the Seasons',
  type: 'object',
  fields: [
    defineField({
      name: 'seasons',
      type: 'array',
      description: 'The buttons below the map. The topics refer to them by their order here',
      of: [
        defineArrayMember({
          name: 'season',
          type: 'object',
          fields: [
            defineField({name: 'name', type: 'string', validation: (rule) => rule.required()}),
            defineField({
              name: 'drawing',
              type: 'image',
              description: 'All drawings need the same size, so that they line up',
              validation: (rule) => rule.required().assetRequired(),
            }),
          ],
          preview: {select: {title: 'name', media: 'drawing'}},
        }),
      ],
      validation: (rule) => rule.required().min(1).max(4),
    }),
    defineField({
      name: 'topics',
      type: 'array',
      description: 'The labels on the map',
      of: [
        defineArrayMember({
          name: 'topic',
          type: 'object',
          fields: [
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            positionField('x', 'From the Left'),
            positionField('y', 'From the Top'),
            defineField({
              name: 'entries',
              title: 'Texts and Photos',
              type: 'array',
              description:
                'One for each season in which the topic shows, or a single one without a season to always show it',
              of: [
                defineArrayMember({
                  name: 'entry',
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'season',
                      type: 'number',
                      description: 'Leave empty for every season',
                      options: {list: SEASONS},
                    }),
                    defineField({
                      name: 'photo',
                      type: 'image',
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
                      name: 'text',
                      type: 'array',
                      of: [
                        defineArrayMember({
                          type: 'block',
                          styles: [{title: 'Normal', value: 'normal'}],
                          lists: [],
                        }),
                      ],
                      validation: (rule) => rule.required(),
                    }),
                  ],
                  preview: {
                    select: {season: 'season', media: 'photo'},
                    prepare: ({season, media}) => ({
                      title: season ? `Season ${season}` : 'Every season',
                      media,
                    }),
                  },
                }),
              ],
              validation: (rule) => rule.required().min(1),
            }),
          ],
          preview: {
            select: {title: 'title', media: 'entries.0.photo'},
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {media: 'seasons.0.drawing'},
    prepare: ({media}) => ({title: 'Map through the Seasons', media}),
  },
})
