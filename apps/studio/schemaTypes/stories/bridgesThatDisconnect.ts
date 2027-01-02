import {defineArrayMember, defineField, defineType} from 'sanity'

/** The bridges drawn on the map. Their shapes are in the Next app's bridges.ts. */
const BRIDGES = [
  {title: 'Saket Bridge', value: 'saket'},
  {title: 'Water Pipeline Bridge - 1', value: 'water-1'},
  {title: 'Water Pipeline Bridge - 2', value: 'water-2'},
  {title: 'Kalwa Bridge - 3rd', value: 'kalwa-3'},
  {title: 'Kalwa Bridge - 2nd', value: 'kalwa-2'},
  {title: 'Kalwa Bridge - 1st', value: 'kalwa-1'},
  {title: 'Thane Creek Railway Bridge', value: 'railway'},
  {title: 'Vitava Thane Skywalk', value: 'vitava'},
  {title: 'Airoli Bridge', value: 'airoli'},
  {title: 'Old Vashi Bridge', value: 'old-vashi'},
  {title: 'Vashi Bridge - 2nd', value: 'vashi-2'},
  {title: 'Vashi Bridge - 3rd', value: 'vashi-3'},
  {title: 'Mankhurd - Vashi Railway Bridge', value: 'mankhurd'},
  {title: 'Shri Atal Bihari Vajpayee Trans Harbour Link', value: 'shri-atal'},
]

const altField = defineField({
  name: 'alt',
  title: 'Alternative Text',
  type: 'string',
  description: 'Describes the image for screen readers',
})

const sideField = (description: string) =>
  defineField({
    name: 'side',
    type: 'string',
    description,
    options: {
      list: [
        {title: 'Left', value: 'left'},
        {title: 'Center', value: 'center'},
        {title: 'Right', value: 'right'},
      ],
      layout: 'radio',
      direction: 'horizontal',
    },
    initialValue: 'center',
  })

/** Selected in a story's Content field. */
export const bridgesThatDisconnect = defineType({
  name: 'bridgesThatDisconnect',
  type: 'object',
  fields: [
    defineField({
      name: 'blocks',
      type: 'array',
      description: 'The story from top to bottom',
      of: [
        defineArrayMember({
          name: 'chapter',
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              type: 'string',
              description: 'A large heading, also listed in the navigation at the side',
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {select: {title: 'title'}, prepare: ({title}) => ({title, subtitle: 'Chapter'})},
        }),
        defineArrayMember({
          name: 'passage',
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
                    {title: 'Heading', value: 'h3'},
                  ],
                }),
              ],
              validation: (rule) => rule.required(),
            }),
            sideField('Where the text sits on wide screens'),
          ],
          preview: {
            select: {text: 'text'},
            prepare: ({text}) => ({
              title: text?.[0]?.children?.map((span: {text?: string}) => span.text).join(''),
              subtitle: 'Text',
            }),
          },
        }),
        defineArrayMember({
          name: 'figure',
          title: 'Image',
          type: 'object',
          fields: [
            defineField({
              name: 'image',
              type: 'image',
              options: {hotspot: true},
              fields: [altField],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'source',
              type: 'string',
              description: 'Shown below the image, after "Source:"',
            }),
            defineField({name: 'sourceUrl', title: 'Source Link', type: 'url'}),
            sideField('Where the image sits on wide screens'),
          ],
          preview: {
            select: {title: 'image.alt', media: 'image'},
            prepare: ({title, media}) => ({title, subtitle: 'Image', media}),
          },
        }),
        defineArrayMember({
          name: 'fullImage',
          title: 'Full-width Image',
          type: 'object',
          fields: [
            defineField({
              name: 'image',
              type: 'image',
              description: 'Holds still for a moment while the page scrolls',
              options: {hotspot: true},
              fields: [altField],
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {title: 'image.alt', media: 'image'},
            prepare: ({title, media}) => ({title, subtitle: 'Full-width image', media}),
          },
        }),
        defineArrayMember({
          name: 'beforeAfter',
          title: 'Before and After',
          type: 'object',
          description: 'The first image fades into the second while the page scrolls',
          fields: [
            defineField({
              name: 'before',
              type: 'image',
              fields: [altField],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'after',
              type: 'image',
              description: 'Use the same size and shape as the first image, so that they line up',
              fields: [altField],
              validation: (rule) => rule.required(),
            }),
          ],
          preview: {
            select: {title: 'before.alt', media: 'before'},
            prepare: ({title, media}) => ({title, subtitle: 'Before and after', media}),
          },
        }),
        defineArrayMember({
          name: 'bridgeMap',
          title: 'Map of the Bridges',
          type: 'object',
          fields: [
            defineField({
              name: 'links',
              type: 'array',
              description: 'Where each bridge on the map leads. Without a link it can’t be clicked',
              of: [
                defineArrayMember({
                  name: 'bridgeLink',
                  title: 'Link',
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'bridge',
                      type: 'string',
                      options: {list: BRIDGES},
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: 'url',
                      title: 'Link',
                      type: 'url',
                      validation: (rule) => rule.required(),
                    }),
                  ],
                  preview: {
                    select: {bridge: 'bridge', url: 'url'},
                    prepare: ({bridge, url}) => ({
                      title:
                        BRIDGES.find(({value}) => value === bridge)?.title ?? 'No bridge picked',
                      subtitle: url,
                    }),
                  },
                }),
              ],
            }),
          ],
          preview: {prepare: () => ({title: 'Map of the bridges'})},
        }),
      ],
      validation: (rule) => rule.required(),
    }),
  ],
  preview: {prepare: () => ({title: 'Bridges that Disconnect'})},
})
