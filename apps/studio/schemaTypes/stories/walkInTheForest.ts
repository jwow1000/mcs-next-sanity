import {defineArrayMember, defineField, defineType} from 'sanity'
import {placeholderField} from './placeholderField'

const altField = defineField({
  name: 'alt',
  title: 'Alternative Text',
  type: 'string',
  description: 'Describes the image for screen readers',
})

/** Selected in a story's Content field. The pieces themselves are forestPiece documents. */
export const walkInTheForest = defineType({
  name: 'walkInTheForest',
  title: 'A Walk in the Forest',
  type: 'object',
  fields: [placeholderField],
  preview: {prepare: () => ({title: 'A Walk in the Forest'})},
})

export const forestPiece = defineType({
  name: 'forestPiece',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      description: 'Short name used in the Studio, such as "Crab"',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'name'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'quote',
      type: 'string',
      description: 'The heading visitors see',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'chapter',
      type: 'string',
      description: 'For example 3.1a',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'cutout',
      type: 'image',
      description: 'Transparent PNG shown in the forest and behind the piece page',
      fields: [altField],
      validation: (rule) =>
        rule.custom((value) => (value?.asset ? true : 'This piece has no cutout yet')).warning(),
    }),
    defineField({name: 'body', type: 'array', of: [defineArrayMember({type: 'block'})]}),
    defineField({
      name: 'images',
      type: 'array',
      of: [defineArrayMember({type: 'image', options: {hotspot: true}, fields: [altField]})],
    }),
    defineField({
      name: 'tag',
      type: 'string',
      options: {
        list: [
          {title: 'Garden', value: 'garden'},
          {title: 'Exile', value: 'exile'},
          {title: 'Traverse', value: 'traverse'},
        ],
      },
    }),
    defineField({
      name: 'connections',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'connection',
          type: 'object',
          fields: [
            defineField({
              name: 'piece',
              type: 'reference',
              to: [{type: 'forestPiece'}],
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'strength',
              type: 'string',
              options: {list: ['strong', 'thin'], layout: 'radio'},
              initialValue: 'strong',
            }),
          ],
          preview: {select: {title: 'piece.name', subtitle: 'strength', media: 'piece.cutout'}},
        }),
      ],
    }),
  ],
  orderings: [
    {title: 'Chapter', name: 'chapterAsc', by: [{field: 'chapter', direction: 'asc'}]},
  ],
  preview: {select: {title: 'name', subtitle: 'chapter', media: 'cutout'}},
})
