import {defineArrayMember, defineField, defineType} from 'sanity'
import {storyContentTypes} from './stories'

const altField = defineField({
  name: 'alt',
  title: 'Alternative Text',
  type: 'string',
  description: 'Describes the image for screen readers',
})

export const storyType = defineType({
  name: 'story',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'slug',
      type: 'slug',
      options: {source: 'title'},
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'thumbnail',
      type: 'image',
      description: 'Shown in the stories list',
      options: {hotspot: true},
      fields: [altField],
      validation: (rule) => rule.required().assetRequired(),
    }),
    defineField({
      name: 'hasIntro',
      title: 'Opening screen',
      type: 'boolean',
      description:
        'Shows the title, main image and intro text before the story. Turn off for stories that start with an introduction of their own',
      initialValue: true,
    }),
    defineField({
      name: 'mainImage',
      type: 'image',
      description:
        'Fills one side of the opening screen. Also used in link previews unless the SEO section has its own image',
      options: {hotspot: true},
      fields: [altField],
    }),
    defineField({
      name: 'intro',
      type: 'array',
      description: 'Shown under the title on the opening screen',
      hidden: ({document}) => document?.hasIntro === false,
      of: [
        defineArrayMember({type: 'block'}),
        defineArrayMember({type: 'image', options: {hotspot: true}, fields: [altField]}),
      ],
    }),
    defineField({
      name: 'enterLabel',
      title: 'Enter button text',
      type: 'string',
      description:
        'Leads from the opening screen into the story. Left blank, it says "Enter the story"',
      hidden: ({document}) => document?.hasIntro === false,
    }),
    // Sanity rejects an array with no member types, so this field only appears
    // once the first custom story type is registered.
    ...(storyContentTypes.length > 0
      ? [
          defineField({
            name: 'content',
            type: 'array',
            description: 'Pick the custom layout built for this story',
            of: storyContentTypes.map(({name}) => defineArrayMember({type: name})),
            validation: (rule) => rule.max(1),
          }),
        ]
      : []),
    defineField({name: 'seo', type: 'seo'}),
  ],
  preview: {
    select: {title: 'title', subtitle: 'slug.current', media: 'thumbnail'},
  },
})
