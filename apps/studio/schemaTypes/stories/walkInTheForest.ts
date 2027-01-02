import {defineArrayMember, defineField, defineType, type ValidationContext} from 'sanity'
import {ForestPieceInput} from './forestPieceInput'

const altField = defineField({
  name: 'alt',
  title: 'Alternative Text',
  type: 'string',
  description: 'Describes the image for screen readers',
})

type Piece = {_key: string; slug?: {current?: string}}

/** All pieces of the forest that the validated field is in. */
function piecesAround({document, path}: ValidationContext) {
  const contentKey = (path?.[1] as {_key?: string} | undefined)?._key
  const content = document?.content as {_key: string; pieces?: Piece[]}[] | undefined
  return content?.find(({_key}) => _key === contentKey)?.pieces ?? []
}

const forestPiece = defineArrayMember({
  name: 'forestPiece',
  type: 'object',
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
      description: 'The last part of the address of its page',
      options: {source: (_, {parent}) => (parent as {name?: string}).name ?? ''},
      validation: (rule) =>
        rule.required().custom((slug, context) => {
          const same = piecesAround(context).filter(
            (piece) => piece.slug?.current === slug?.current,
          )
          return same.length > 1 ? 'Another piece already has this slug' : true
        }),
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
              type: 'string',
              components: {input: ForestPieceInput},
              validation: (rule) =>
                rule
                  .required()
                  .custom((slug, context) =>
                    !slug || piecesAround(context).some((piece) => piece.slug?.current === slug)
                      ? true
                      : 'This piece is gone or has another slug now. Pick it again',
                  ),
            }),
            defineField({
              name: 'strength',
              type: 'string',
              options: {list: ['strong', 'thin'], layout: 'radio'},
              initialValue: 'strong',
            }),
          ],
          preview: {select: {title: 'piece', subtitle: 'strength'}},
        }),
      ],
    }),
  ],
  preview: {select: {title: 'name', subtitle: 'chapter', media: 'cutout'}},
})

/** Selected in a story's Content field. */
export const walkInTheForest = defineType({
  name: 'walkInTheForest',
  title: 'A Walk in the Forest',
  type: 'object',
  fields: [
    defineField({
      name: 'pieces',
      type: 'array',
      description: 'Everything that can be found in the forest. Each piece has its own page',
      of: [forestPiece],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {prepare: () => ({title: 'A Walk in the Forest'})},
})
