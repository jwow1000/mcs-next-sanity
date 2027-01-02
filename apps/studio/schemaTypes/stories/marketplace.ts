import {defineArrayMember, defineField, defineType} from 'sanity'

/** What can be clicked in the drawing. The drawings are in the Next app's marketplace/spots.ts. */
const SPOTS = [
  {title: 'Cats', value: 'cats'},
  {title: 'Boat Owners', value: 'boat-owners'},
  {title: 'Retail Vendors', value: 'retail-vendors'},
  {title: 'Inherited Spot Owners', value: 'inherited-spot-vendors'},
  {title: 'Sorters', value: 'sorters'},
  {title: 'Helpers', value: 'helpers'},
  {title: 'Kala Kolim Catchers', value: 'kala-kolim'},
  {title: 'Crab & Nevti Pickers', value: 'crab-and-nevti-pickers'},
  {title: 'Clam and Oyster Pickers', value: 'clam-and-oyster-pickers'},
  {title: 'Door to Door Vendors', value: 'door-to-door'},
  {title: 'Javla Dryers', value: 'javla-dryers'},
  {title: 'BEST Board', value: 'board'},
  {title: 'Crows', value: 'crows'},
  {title: 'Towards Jetty', value: 'towards-jetty'},
  {title: 'Towards Varaa', value: 'towards-varaa'},
  {title: 'Towards Koliwada', value: 'towards-koliwada'},
]

/** Selected in a story's Content field. */
export const marketplace = defineType({
  name: 'marketplace',
  type: 'object',
  fields: [
    defineField({
      name: 'spots',
      type: 'array',
      description: 'What opens when something in the drawing of the market is clicked',
      of: [
        defineArrayMember({
          name: 'marketSpot',
          title: 'Spot',
          type: 'object',
          fields: [
            defineField({
              name: 'spot',
              title: 'In the Drawing',
              type: 'string',
              description: 'Clicking this opens the text and photos. Use each one once',
              options: {list: SPOTS},
              validation: (rule) => rule.required(),
            }),
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            defineField({
              name: 'text',
              type: 'array',
              description: 'Optional',
              of: [
                defineArrayMember({
                  type: 'block',
                  styles: [{title: 'Normal', value: 'normal'}],
                  lists: [],
                }),
              ],
            }),
            defineField({
              name: 'photos',
              type: 'array',
              description: 'With more than one, they take turns as a slideshow',
              of: [
                defineArrayMember({
                  type: 'image',
                  options: {hotspot: true},
                  fields: [
                    defineField({
                      name: 'alt',
                      title: 'Alternative Text',
                      type: 'string',
                      description: 'Describes the photo for screen readers',
                    }),
                  ],
                }),
              ],
            }),
          ],
          preview: {
            select: {title: 'title', spot: 'spot', media: 'photos.0'},
            prepare: ({title, spot, media}) => ({
              title,
              subtitle: SPOTS.find(({value}) => value === spot)?.title ?? 'No spot picked',
              media,
            }),
          },
        }),
      ],
      validation: (rule) =>
        rule.custom((spots) => {
          const ids = (spots as {spot?: string}[] | undefined)?.map(({spot}) => spot) ?? []
          const repeated = ids.find((id, i) => id && ids.indexOf(id) !== i)
          const title = SPOTS.find(({value}) => value === repeated)?.title
          return repeated ? `${title ?? repeated} is used more than once` : true
        }),
    }),
  ],
  preview: {prepare: () => ({title: 'Marketplace'})},
})
