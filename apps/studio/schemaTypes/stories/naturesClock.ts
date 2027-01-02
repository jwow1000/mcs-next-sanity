import {defineArrayMember, defineField, defineType} from 'sanity'

/** Selected in a story's Content field. */
export const naturesClock = defineType({
  name: 'naturesClock',
  title: "Nature's Clock",
  type: 'object',
  fields: [
    defineField({
      name: 'scenes',
      type: 'array',
      description: 'Shown from top to bottom, each filling the screen',
      of: [
        defineArrayMember({
          name: 'videoScene',
          title: 'Video with Text',
          type: 'object',
          fields: [
            defineField({
              name: 'video',
              type: 'file',
              options: {accept: 'video/mp4'},
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'poster',
              title: 'Still Image',
              type: 'image',
              description: 'Shown until the video plays, or instead of it',
              options: {hotspot: true},
            }),
            defineField({
              name: 'isBright',
              title: 'Bright Video',
              type: 'boolean',
              description: 'Darkens the video, so that the white text stays readable',
              initialValue: false,
            }),
            defineField({name: 'text', title: 'Text (English)', type: 'text', rows: 8}),
            defineField({
              name: 'textMarathi',
              title: 'Text (Marathi)',
              type: 'text',
              rows: 8,
              description:
                'The story shows a button to switch language once any scene has Marathi text',
            }),
          ],
          preview: {
            select: {title: 'text', media: 'poster'},
            prepare: ({title, media}) => ({title, media, subtitle: 'Video with Text'}),
          },
        }),
        defineArrayMember({
          name: 'clockScene',
          title: 'Clock',
          type: 'object',
          fields: [
            defineField({
              name: 'days',
              type: 'array',
              description: 'One picture per day. Scrolling moves through them in this order',
              options: {layout: 'grid'},
              of: [
                defineArrayMember({
                  type: 'image',
                  fields: [
                    defineField({
                      name: 'alt',
                      title: 'Caption',
                      type: 'string',
                      description:
                        'Shown under the picture on phones, where its own text is too small, and read by screen readers',
                    }),
                  ],
                }),
              ],
              validation: (rule) => rule.required().min(1),
            }),
          ],
          preview: {
            select: {media: 'days.0'},
            prepare: ({media}) => ({title: 'Clock', media}),
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {prepare: () => ({title: "Nature's Clock"})},
})
