import {defineArrayMember, defineField, defineType} from 'sanity'

type Span = {text?: string}
type Block = {children?: Span[]}

const firstWords = (text?: Block[]) =>
  text?.[0]?.children?.map((span) => span.text).join('') || undefined

const photoField = defineField({
  name: 'photo',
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
})

const textField = defineField({
  name: 'text',
  type: 'array',
  of: [defineArrayMember({type: 'block', styles: [{title: 'Normal', value: 'normal'}], lists: []})],
})

/** Selected in a story's Content field. Can be used by any number of stories. */
export const photoEssay = defineType({
  name: 'photoEssay',
  type: 'object',
  fields: [
    defineField({
      name: 'blocks',
      type: 'array',
      description: 'The essay from top to bottom. Mix these in any order',
      of: [
        defineArrayMember({
          name: 'photoWithText',
          title: 'Photo or Video with Text',
          type: 'object',
          description: 'Holds still on the left while its text passes on the right',
          fields: [
            {...photoField, description: 'For a video, this is the still shown until it plays'},
            defineField({
              name: 'inColor',
              type: 'boolean',
              description: 'Otherwise the photo or video is shown in black and white',
              initialValue: false,
            }),
            defineField({
              name: 'video',
              type: 'file',
              description: 'Optional. Plays in a loop instead of the photo',
              options: {accept: 'video/mp4'},
            }),
            defineField({
              name: 'hasSound',
              title: 'Video Has Sound',
              type: 'boolean',
              description: 'Adds a button to turn the sound on',
              initialValue: false,
              hidden: ({parent}) => !(parent as {video?: unknown} | undefined)?.video,
            }),
            textField,
            defineField({
              name: 'source',
              type: 'string',
              description: 'Optional. Shown below the photo, after "Source:"',
            }),
            defineField({name: 'sourceUrl', title: 'Source Link', type: 'url'}),
          ],
          validation: (rule) =>
            rule.custom((block) => {
              const {photo, video} = (block ?? {}) as {
                photo?: {asset?: unknown}
                video?: {asset?: unknown}
              }
              return photo?.asset || video?.asset ? true : 'Add a photo or a video'
            }),
          preview: {
            select: {text: 'text', media: 'photo', video: 'video.asset'},
            prepare: ({text, media, video}) => ({
              title: firstWords(text),
              subtitle: video ? 'Video with text' : 'Photo with text',
              media,
            }),
          },
        }),
        defineArrayMember({
          name: 'fullPhoto',
          title: 'Full-screen Photo',
          type: 'object',
          fields: [
            {
              ...photoField,
              description:
                'Grows to fill the screen, then darkens as the text scrolls over it. Set the hotspot to choose what stays visible on phones',
              validation: (rule) => rule.required().assetRequired(),
            },
            textField,
          ],
          preview: {
            select: {text: 'text', media: 'photo'},
            prepare: ({text, media}) => ({
              title: firstWords(text),
              subtitle: 'Full-screen photo',
              media,
            }),
          },
        }),
        defineArrayMember({
          name: 'photoRow',
          title: 'Photos Side by Side',
          type: 'object',
          fields: [
            defineField({
              name: 'photos',
              type: 'array',
              description: 'Two or three smaller photos in color, each with its own text below',
              of: [
                defineArrayMember({
                  name: 'smallPhoto',
                  title: 'Photo',
                  type: 'object',
                  fields: [
                    {...photoField, validation: (rule) => rule.required().assetRequired()},
                    textField,
                  ],
                  preview: {
                    select: {text: 'text', media: 'photo'},
                    prepare: ({text, media}) => ({title: firstWords(text), media}),
                  },
                }),
              ],
              validation: (rule) => rule.required().min(1).max(3),
            }),
          ],
          preview: {
            select: {text: 'photos.0.text', media: 'photos.0.photo'},
            prepare: ({text, media}) => ({
              title: firstWords(text),
              subtitle: 'Photos side by side',
              media,
            }),
          },
        }),
        defineArrayMember({
          name: 'textOnly',
          title: 'Text',
          type: 'object',
          fields: [{...textField, validation: (rule) => rule.required()}],
          preview: {
            select: {text: 'text'},
            prepare: ({text}) => ({title: firstWords(text), subtitle: 'Text'}),
          },
        }),
      ],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {media: 'blocks.0.photo'},
    prepare: ({media}) => ({title: 'Photo Essay', media}),
  },
})
