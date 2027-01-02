import {defineField, defineType} from 'sanity'
import {chapterBlocks, mediaBlocks} from './chapterBlocks'

/** Selected in a story's Content field. Can be used by any number of stories. */
export const chapteredEssay = defineType({
  name: 'chapteredEssay',
  title: 'Essay in Chapters',
  type: 'object',
  fields: [
    defineField({
      name: 'backgroundVideo',
      type: 'file',
      description: 'Optional. Plays darkened behind the whole essay. Keep it small: about 1 MB',
      options: {accept: 'video/mp4'},
    }),
    defineField({
      name: 'backgroundImage',
      type: 'image',
      description: 'Shown until the background video plays, or instead of it',
    }),
    defineField({
      name: 'blocks',
      type: 'array',
      description:
        'The essay from top to bottom. Each Chapter is also listed in the navigation at the side',
      of: [...chapterBlocks, ...mediaBlocks],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {
    select: {media: 'backgroundImage'},
    prepare: ({media}) => ({title: 'Essay in Chapters', media}),
  },
})
