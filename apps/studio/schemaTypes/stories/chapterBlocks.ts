import {defineArrayMember, defineField} from 'sanity'

const altField = defineField({
  name: 'alt',
  title: 'Alternative Text',
  type: 'string',
  description: 'Describes the image for screen readers',
})

const sideField = (description: string) =>
  defineField({
    name: 'side',
    type: 'string',
    description,
    options: {
      list: [
        {title: 'Left', value: 'left'},
        {title: 'Center', value: 'center'},
        {title: 'Right', value: 'right'},
      ],
      layout: 'radio',
      direction: 'horizontal',
    },
    initialValue: 'center',
  })

const textField = defineField({
  name: 'text',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      styles: [
        {title: 'Normal', value: 'normal'},
        {title: 'Heading', value: 'h3'},
      ],
      marks: {
        annotations: [
          defineArrayMember({
            name: 'link',
            type: 'object',
            fields: [
              defineField({
                name: 'href',
                title: 'Link',
                type: 'url',
                description:
                  'For a page on this site, leave out the domain: /stories/accreting-mahim',
                validation: (rule) =>
                  rule.required().uri({
                    allowRelative: true,
                    scheme: ['http', 'https', 'mailto', 'tel'],
                  }),
              }),
            ],
          }),
        ],
      },
    }),
  ],
  validation: (rule) => rule.required(),
})

/** The pieces that stories in chapters are made of. */
export const chapterBlocks = [
  defineArrayMember({
    name: 'chapter',
    type: 'object',
    fields: [
      defineField({
        name: 'title',
        type: 'string',
        description: 'A large heading, also listed in the navigation at the side',
        validation: (rule) => rule.required(),
      }),
    ],
    preview: {select: {title: 'title'}, prepare: ({title}) => ({title, subtitle: 'Chapter'})},
  }),
  defineArrayMember({
    name: 'passage',
    title: 'Text',
    type: 'object',
    fields: [textField, sideField('Where the text sits on wide screens')],
    preview: {
      select: {text: 'text'},
      prepare: ({text}) => ({
        title: text?.[0]?.children?.map((span: {text?: string}) => span.text).join(''),
        subtitle: 'Text',
      }),
    },
  }),
  defineArrayMember({
    name: 'figure',
    title: 'Image',
    type: 'object',
    fields: [
      defineField({
        name: 'image',
        type: 'image',
        options: {hotspot: true},
        fields: [altField],
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: 'source',
        type: 'string',
        description: 'Shown below the image, after "Source:"',
      }),
      defineField({name: 'sourceUrl', title: 'Source Link', type: 'url'}),
      sideField('Where the image sits on wide screens'),
    ],
    preview: {
      select: {title: 'image.alt', media: 'image'},
      prepare: ({title, media}) => ({title, subtitle: 'Image', media}),
    },
  }),
  defineArrayMember({
    name: 'fullImage',
    title: 'Full-width Image',
    type: 'object',
    fields: [
      defineField({
        name: 'image',
        type: 'image',
        description:
          'Holds still for a moment while the page scrolls. Phones show a part of it: pick which with the hotspot',
        options: {hotspot: true},
        fields: [altField],
        validation: (rule) => rule.required(),
      }),
    ],
    preview: {
      select: {title: 'image.alt', media: 'image'},
      prepare: ({title, media}) => ({title, subtitle: 'Full-width image', media}),
    },
  }),
  defineArrayMember({
    name: 'beforeAfter',
    title: 'Before and After',
    type: 'object',
    description: 'The first image fades into the second while the page scrolls',
    fields: [
      defineField({
        name: 'before',
        type: 'image',
        description:
          'Phones show all of it, or zoom in on the hotspot if you set one. This counts for both images',
        options: {hotspot: true},
        fields: [altField],
        validation: (rule) => rule.required(),
      }),
      defineField({
        name: 'after',
        type: 'image',
        description: 'Use the same size and shape as the first image, so that they line up',
        fields: [altField],
        validation: (rule) => rule.required(),
      }),
    ],
    preview: {
      select: {title: 'before.alt', media: 'before'},
      prepare: ({title, media}) => ({title, subtitle: 'Before and after', media}),
    },
  }),
]

/** More pieces, for essays in chapters. */
export const mediaBlocks = [
  defineArrayMember({
    name: 'clip',
    title: 'Video',
    type: 'object',
    fields: [
      defineField({
        name: 'video',
        type: 'file',
        description: 'Plays silently in a loop',
        options: {accept: 'video/mp4'},
        validation: (rule) => rule.required().assetRequired(),
      }),
      defineField({
        name: 'poster',
        title: 'Still Image',
        type: 'image',
        description: 'Shown until the video plays',
      }),
      altField,
      defineField({
        name: 'isLarge',
        title: 'Full Width',
        type: 'boolean',
        initialValue: false,
      }),
      defineField({
        ...sideField('Where the video sits on wide screens'),
        hidden: ({parent}) => parent?.isLarge === true,
      }),
    ],
    preview: {
      select: {title: 'alt', media: 'poster'},
      prepare: ({title, media}) => ({title, subtitle: 'Video', media}),
    },
  }),
  defineArrayMember({
    name: 'tabs',
    title: 'Tabs',
    type: 'object',
    fields: [
      defineField({
        name: 'tabs',
        type: 'array',
        description: 'Numbered I, II, III on the page. One shows at a time',
        of: [
          defineArrayMember({
            name: 'tab',
            type: 'object',
            fields: [
              defineField({
                name: 'title',
                type: 'string',
                validation: (rule) => rule.required(),
              }),
              defineField({name: 'image', type: 'image', fields: [altField]}),
              textField,
            ],
            preview: {select: {title: 'title', media: 'image'}},
          }),
        ],
        validation: (rule) => rule.required().min(2).max(4),
      }),
    ],
    preview: {
      select: {first: 'tabs.0.title', second: 'tabs.1.title', third: 'tabs.2.title'},
      prepare: ({first, second, third}) => ({
        title: [first, second, third].filter(Boolean).join(' / '),
        subtitle: 'Tabs',
      }),
    },
  }),
]
