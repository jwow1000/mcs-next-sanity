import {defineArrayMember, defineField, defineType} from 'sanity'

type Step = {name?: string}
type Game = {steps?: Step[]}

/** Selected in a story's Content field. */
export const compensationGame = defineType({
  name: 'compensationGame',
  type: 'object',
  fields: [
    defineField({
      name: 'videoUrl',
      title: 'Background Video Link',
      type: 'url',
      description: 'Address of an MP4 file. Plays without sound, in black and white',
    }),
    defineField({
      name: 'background',
      title: 'Background Image',
      type: 'image',
      description: 'Shown until the video plays, or instead of it',
      options: {hotspot: true},
    }),
    defineField({
      name: 'cards',
      title: 'Opening Cards',
      type: 'array',
      description: 'Shown one at a time before the game starts',
      of: [defineArrayMember({type: 'text', rows: 4})],
    }),
    defineField({
      name: 'steps',
      type: 'array',
      description: 'The game starts at the first step. The answers decide where it goes from there',
      of: [
        defineArrayMember({
          name: 'step',
          type: 'object',
          fields: [
            defineField({
              name: 'name',
              type: 'string',
              description: 'Not shown in the game. Answers use it to lead to this step',
              validation: (rule) =>
                rule.required().custom((name, {document}) => {
                  const game = (document?.content as Game[] | undefined)?.[0]
                  const same = game?.steps?.filter((step) => step.name === name) ?? []
                  return same.length > 1 ? 'Another step has the same name' : true
                }),
            }),
            defineField({
              name: 'text',
              title: 'Question or Ending',
              type: 'text',
              rows: 4,
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'documents',
              type: 'array',
              description:
                'Optional. Things to tick off. The first answer only appears once all are ticked',
              of: [defineArrayMember({type: 'string'})],
            }),
            defineField({
              name: 'answers',
              type: 'array',
              description: 'Left empty, the game ends here with a Replay button',
              of: [
                defineArrayMember({
                  name: 'answer',
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'label',
                      type: 'string',
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: 'goTo',
                      title: 'Leads To',
                      type: 'string',
                      description: 'The name of another step, spelled the same',
                      validation: (rule) =>
                        rule.required().custom((goTo, {document}) => {
                          const game = (document?.content as Game[] | undefined)?.[0]
                          const names = game?.steps?.map(({name}) => name) ?? []
                          return !goTo || names.includes(goTo)
                            ? true
                            : `No step has this name. The names are: ${names.join(', ')}`
                        }),
                    }),
                  ],
                  preview: {
                    select: {title: 'label', goTo: 'goTo'},
                    prepare: ({title, goTo}) => ({title, subtitle: `→ ${goTo ?? ''}`}),
                  },
                }),
              ],
            }),
          ],
          preview: {select: {title: 'name', subtitle: 'text'}},
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {prepare: () => ({title: 'Compensation Game'})},
})
