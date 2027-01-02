import {defineType} from 'sanity'
import {placeholderField} from './placeholderField'

/** Selected in a story's Content field. The articles come from pad.ma, not from Sanity. */
export const worliNewspaperArchive = defineType({
  name: 'worliNewspaperArchive',
  type: 'object',
  fields: [placeholderField],
  preview: {prepare: () => ({title: 'Worli Newspaper Archive'})},
})
