import {defineArrayMember, defineField, defineType} from 'sanity'

const textField = (name: string, title: string, description?: string) =>
  defineField({
    name,
    title,
    type: 'array',
    description,
    of: [
      defineArrayMember({
        type: 'block',
        styles: [{title: 'Normal', value: 'normal'}],
        lists: [],
      }),
    ],
  })

/** Selected in a story's Content field. Can be used by any number of stories. */
export const videoWithText = defineType({
  name: 'videoWithText',
  title: 'Video with Long Text',
  type: 'object',
  description: 'The video stays in view while the text scrolls',
  fields: [
    defineField({
      name: 'video',
      type: 'file',
      options: {accept: 'video/mp4'},
      validation: (rule) => rule.required().assetRequired(),
    }),
    defineField({
      name: 'poster',
      title: 'Still Image',
      type: 'image',
      description: 'Shown until the video plays',
    }),
    textField('text', 'Text'),
    textField(
      'textMarathi',
      'Text (Marathi)',
      'Optional. The story shows a button to switch language once this is filled in',
    ),
    defineField({
      name: 'link',
      title: 'Link to Another Story',
      type: 'object',
      description: 'Optional. Shown above and below the text',
      fields: [
        defineField({
          name: 'text',
          title: 'Link Text',
          type: 'string',
          validation: (rule) =>
            rule.custom((text, {parent}) =>
              (parent as {story?: unknown} | undefined)?.story && !text
                ? 'Fill in the text of the link'
                : true,
            ),
        }),
        defineField({name: 'story', type: 'reference', to: [{type: 'story'}]}),
      ],
    }),
  ],
  preview: {
    select: {media: 'poster'},
    prepare: ({media}) => ({title: 'Video with Long Text', media}),
  },
})
