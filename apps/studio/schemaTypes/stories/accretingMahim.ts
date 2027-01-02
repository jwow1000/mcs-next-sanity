import {defineArrayMember, defineField, defineType} from 'sanity'

/** The places drawn on the maps. Their drawings are in the Next app's accreting-mahim/maps.ts. */
const PLACES = [
  {title: '1960: Houses', value: '1960-houses'},
  {title: '1960: High tide line', value: '1960-high-tide-line'},
  {title: '1960: Bamboo vana', value: '1960-bamboo-vana'},
  {title: '1960: Clams and crabs', value: '1960-clams-and-crabs'},
  {title: '1960: Net repairing', value: '1960-net-repairing'},
  {title: '1960: Hotel', value: '1960-hotel'},
  {title: '1960: Reti Bunder', value: '1960-reti-bunder'},
  {title: '1960: Khadak', value: '1960-khadak'},
  {title: '1970: Rocks', value: '1970-rocks'},
  {title: '1970: Pipeline', value: '1970-pipeline'},
  {title: '1970: Colony 2', value: '1970-colony2'},
  {title: '1970: Toilets', value: '1970-toilets'},
  {title: '1970: Oyster bed', value: '1970-oyster-bed'},
  {title: '1970: Colony 1', value: '1970-colony1'},
  {title: '1970: Houses', value: '1970-houses'},
  {title: '1980: Creek', value: '1980-creek'},
  {title: '1980: Buildings 4', value: '1980-buildings4'},
  {title: '1980: Rocks and shore', value: '1980-rocks-and-shore'},
  {title: '1980: Buildings 1', value: '1980-buildings1'},
  {title: '1980: Buildings 2', value: '1980-buildings2'},
  {title: '1980: Buildings 3', value: '1980-buildings3'},
  {title: '1980: Bokshi nets', value: '1980-bokshi-nets'},
  {title: '1980: Houses by the causeway', value: '1980-comments'},
]

/** Selected in a story's Content field. */
export const accretingMahim = defineType({
  name: 'accretingMahim',
  type: 'object',
  fields: [
    defineField({
      name: 'quotes',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'placeQuote',
          title: 'Quote',
          type: 'object',
          fields: [
            defineField({
              name: 'place',
              type: 'string',
              description: 'Clicking this place on the map opens the quote. Use each place once',
              options: {list: PLACES},
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'text',
              type: 'array',
              of: [defineArrayMember({type: 'block'})],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'image',
              type: 'image',
              description: 'Shown above the text',
              options: {hotspot: true},
              fields: [
                defineField({
                  name: 'alt',
                  title: 'Alternative Text',
                  type: 'string',
                  description: 'Describes the image for screen readers',
                }),
              ],
            }),
          ],
          preview: {
            select: {place: 'place', text: 'text', media: 'image'},
            prepare: ({place, text, media}) => ({
              title: PLACES.find(({value}) => value === place)?.title ?? 'No place picked',
              subtitle: text?.[0]?.children?.map((span: {text?: string}) => span.text).join(''),
              media,
            }),
          },
        }),
      ],
      validation: (rule) =>
        rule.custom((quotes) => {
          const places = (quotes as {place?: string}[] | undefined)?.map(({place}) => place) ?? []
          const repeated = places.find((place, i) => place && places.indexOf(place) !== i)
          const title = PLACES.find(({value}) => value === repeated)?.title
          return repeated ? `${title ?? repeated} has more than one quote` : true
        }),
    }),
  ],
  preview: {prepare: () => ({title: 'Accreting Mahim'})},
})
