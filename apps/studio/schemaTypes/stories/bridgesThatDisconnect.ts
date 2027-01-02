import {defineArrayMember, defineField, defineType} from 'sanity'
import {chapterBlocks} from './chapterBlocks'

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
        ...chapterBlocks,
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
