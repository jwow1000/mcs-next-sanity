import {defineField} from 'sanity'

/** For story types with nothing to fill in, as Sanity rejects an object with no fields. */
export const placeholderField = defineField({
  name: 'placeholder',
  type: 'string',
  hidden: true,
})
