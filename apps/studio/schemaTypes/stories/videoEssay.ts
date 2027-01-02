import {defineArrayMember, defineField, defineType} from 'sanity'

type Link = {story?: unknown; url?: string}

/** Selected in a story's Content field. Can be used by any number of stories. */
export const videoEssay = defineType({
  name: 'videoEssay',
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
      description: 'Shown until the video plays',
    }),
    defineField({
      name: 'links',
      title: 'Timed Links',
      type: 'array',
      description: 'Each link appears above the video at its time, and stays until the end',
      of: [
        defineArrayMember({
          name: 'timedLink',
          title: 'Timed Link',
          type: 'object',
          fields: [
            defineField({
              name: 'time',
              type: 'string',
              description: 'Minutes and seconds into the video, such as 1:30',
              validation: (rule) =>
                rule.required().regex(/^(\d+:)?[0-5]?\d:[0-5]\d$/, {name: 'time, such as 1:30'}),
            }),
            defineField({
              name: 'label',
              title: 'Small Text',
              type: 'string',
              description: 'Shown above the link text',
              initialValue: 'Check out the',
            }),
            defineField({
              name: 'text',
              title: 'Link Text',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'story',
              type: 'reference',
              to: [{type: 'story'}],
              description: 'Leads to one of the stories. For any other page, use Web Address',
              hidden: ({parent, value}) => !value && Boolean((parent as Link | undefined)?.url),
            }),
            defineField({
              name: 'url',
              title: 'Web Address',
              type: 'url',
              description: 'Opens in a new tab',
              hidden: ({parent, value}) => !value && Boolean((parent as Link | undefined)?.story),
            }),
          ],
          validation: (rule) =>
            rule.custom((link) => {
              const {story, url} = (link ?? {}) as Link
              if (story && url) return 'Pick a story or a web address, not both'
              return story || url ? true : 'Pick a story or fill in a web address'
            }),
          preview: {
            select: {text: 'text', time: 'time', story: 'story.title', url: 'url'},
            prepare: ({text, time, story, url}) => ({
              title: `${time ?? '?'}  ${text ?? ''}`,
              subtitle: `→ ${story ?? url ?? ''}`,
            }),
          },
        }),
      ],
    }),
  ],
  preview: {select: {media: 'poster'}, prepare: ({media}) => ({title: 'Video Essay', media})},
})
