import {defineArrayMember, defineField, defineType} from 'sanity'

type Span = {text?: string}
type Block = {children?: Span[]}

const firstWords = (text?: Block[]) =>
  text?.[0]?.children?.map((span) => span.text).join('') || undefined

const altField = defineField({
  name: 'alt',
  title: 'Alternative Text',
  type: 'string',
  description: 'Describes the picture for screen readers',
})

const percentField = (name: string, title: string, description: string, initialValue: number) =>
  defineField({
    name,
    title,
    type: 'number',
    description,
    initialValue,
    validation: (rule) => rule.required().min(-20).max(120),
  })

/** Selected in a story's Content field. Can be used by any number of stories. */
export const illustratedEssay = defineType({
  name: 'illustratedEssay',
  type: 'object',
  fields: [
    defineField({
      name: 'background',
      type: 'image',
      description: 'Stays faintly behind the essay. Works best as a PNG without a background',
    }),
    defineField({
      name: 'lastBackground',
      title: 'Background at the End',
      type: 'image',
      description: 'Optional. The background fades into this one at the end of the essay',
    }),
    defineField({
      name: 'blocks',
      type: 'array',
      description: 'The essay from top to bottom. Mix these in any order',
      of: [
        defineArrayMember({
          name: 'essayText',
          title: 'Text',
          type: 'object',
          fields: [
            defineField({
              name: 'text',
              type: 'array',
              of: [
                defineArrayMember({
                  type: 'block',
                  styles: [
                    {title: 'Normal', value: 'normal'},
                    {title: 'Quote', value: 'blockquote'},
                    {title: 'Large', value: 'h3'},
                  ],
                  lists: [],
                }),
              ],
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {text: 'text'},
            prepare: ({text}) => ({title: firstWords(text), subtitle: 'Text'}),
          },
        }),
        defineArrayMember({
          name: 'comic',
          title: 'Comic Picture',
          type: 'object',
          fields: [
            defineField({
              name: 'picture',
              type: 'image',
              description: 'Without the speech bubbles, which are added below',
              fields: [altField],
              validation: (rule) => rule.required().assetRequired(),
            }),
            defineField({
              name: 'bubbles',
              title: 'Speech Bubbles',
              type: 'array',
              description:
                'They pop up in this order. Positions are percentages of the picture: 0 is the left or top edge, 100 the right or bottom. On phones the bubbles are listed below the picture',
              of: [
                defineArrayMember({
                  name: 'bubble',
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'text',
                      type: 'text',
                      rows: 3,
                      validation: (rule) => rule.required(),
                    }),
                    percentField('x', 'Left', 'Where the left side of the bubble is', 10),
                    percentField('y', 'Top', 'Where the top of the bubble is', 5),
                    percentField('width', 'Width', 'How wide the bubble is', 19),
                    percentField(
                      'tipX',
                      'Points To: Left',
                      'The person speaking, from the left',
                      20,
                    ),
                    percentField('tipY', 'Points To: Top', 'The person speaking, from the top', 35),
                  ],
                  preview: {select: {title: 'text'}},
                }),
              ],
            }),
          ],
          preview: {
            select: {alt: 'picture.alt', media: 'picture'},
            prepare: ({alt, media}) => ({title: alt, subtitle: 'Comic picture', media}),
          },
        }),
        defineArrayMember({
          name: 'translatedDocument',
          title: 'Document in Several Languages',
          type: 'object',
          fields: [
            defineField({
              name: 'versions',
              type: 'array',
              description: 'The first one shows at the start',
              of: [
                defineArrayMember({
                  name: 'version',
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'language',
                      type: 'string',
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: 'picture',
                      type: 'image',
                      fields: [altField],
                      validation: (rule) => rule.required().assetRequired(),
                    }),
                  ],
                  preview: {select: {title: 'language', media: 'picture'}},
                }),
              ],
              validation: (rule) => rule.required().min(1),
            }),
            defineField({name: 'caption', type: 'text', rows: 2}),
          ],
          preview: {
            select: {caption: 'caption', media: 'versions.0.picture'},
            prepare: ({caption, media}) => ({title: caption, subtitle: 'Document', media}),
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {media: 'background'},
    prepare: ({media}) => ({title: 'Illustrated Essay', media}),
  },
})
