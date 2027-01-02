import {defineArrayMember, defineField, defineType} from 'sanity'

/** The graph's rows. The same list, in display order, is in the Next app's life cycle graph. */
const PHASES = [
  ...['Sub-tenant', 'Tenant', 'Owner', 'Occupancy'],
  ...['Redevelopment', 'Extension', 'Retrofit', 'Upgradation', 'Repair'],
  ...['Pucca house', 'Kuccha house', 'Building'],
  ...['Public spaces', 'Electricity', 'Solid waste', 'Storm waste', 'Water pipelines', 'Water'],
  ...['Sewerage', 'Toilet', 'Infrastructure'],
  ...['Demolition', 'Court cases', 'Plan modification', 'Plan approval', 'Plan making'],
  ...['Land purchase', 'Survey verification', 'Survey', 'NA/NF conversion', 'Planning'],
]

const phaseOptions = PHASES.map((title) => ({title, value: title.toUpperCase()}))

const EVENT_KINDS = [
  {title: 'Major event', value: 'major'},
  {title: 'Relative event', value: 'relative'},
  {title: 'Notable event', value: 'notable'},
  {title: 'Court case', value: 'courtCase'},
]

const altField = defineField({
  name: 'alt',
  title: 'Alternative Text',
  type: 'string',
  description: 'Describes the image for screen readers',
})

const yearField = defineField({
  name: 'year',
  type: 'number',
  validation: (rule) => rule.required().integer().min(1950).max(2100),
})

const seasonField = defineField({
  name: 'season',
  type: 'number',
  description: 'Which quarter of the year, from 1 to 4',
  options: {list: [1, 2, 3, 4], layout: 'radio', direction: 'horizontal'},
  initialValue: 1,
  validation: (rule) => rule.required(),
})

const lifeCycleStructure = defineArrayMember({
  name: 'lifeCycleStructure',
  title: 'Structure',
  type: 'object',
  fields: [
    defineField({
      name: 'name',
      type: 'string',
      description: 'Shown in the list of structures, once there is more than one',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'displayImage',
      type: 'image',
      description: 'Opens when one of the life cycle lines or the blueprint is clicked',
      fields: [altField],
    }),
    defineField({
      name: 'blueprintImage',
      type: 'image',
      description: 'Drawing of the whole structure, placed anywhere on the graph',
      fields: [
        defineField({
          name: 'x',
          type: 'number',
          description: 'From 0 (left) to 100 (right)',
          validation: (rule) => rule.min(0).max(100),
        }),
        defineField({
          name: 'y',
          type: 'number',
          description: 'From 0 (top) to 100 (bottom)',
          validation: (rule) => rule.min(0).max(100),
        }),
      ],
    }),
    defineField({
      name: 'lifeCycles',
      type: 'array',
      description: 'Each life cycle is one line on the graph',
      of: [
        defineArrayMember({
          name: 'lifeCycle',
          type: 'object',
          fields: [
            defineField({name: 'label', type: 'string'}),
            defineField({
              name: 'dataPoints',
              type: 'array',
              description: 'Joined by the line in this order',
              of: [
                defineArrayMember({
                  name: 'dataPoint',
                  type: 'object',
                  fields: [
                    yearField,
                    seasonField,
                    defineField({
                      name: 'phase',
                      type: 'string',
                      options: {list: phaseOptions},
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: 'previewImage',
                      type: 'image',
                      description: 'Small drawing shown near the point',
                      fields: [
                        defineField({
                          name: 'x',
                          type: 'number',
                          description: 'Pixels to the right of the point',
                        }),
                        defineField({
                          name: 'y',
                          type: 'number',
                          description: 'Pixels below the point',
                        }),
                      ],
                    }),
                    defineField({
                      name: 'contentImage',
                      type: 'image',
                      description: 'Opens when the point is clicked',
                      fields: [altField],
                    }),
                  ],
                  preview: {
                    select: {phase: 'phase', year: 'year', season: 'season', media: 'previewImage'},
                    prepare: ({phase, year, season, media}) => ({
                      title: phase,
                      subtitle: `${year}, season ${season}`,
                      media,
                    }),
                  },
                }),
              ],
            }),
          ],
          preview: {select: {title: 'label'}},
        }),
      ],
    }),
    defineField({
      name: 'events',
      type: 'array',
      of: [
        defineArrayMember({
          name: 'structureEvent',
          title: 'Event',
          type: 'object',
          fields: [
            defineField({name: 'title', type: 'string', validation: (rule) => rule.required()}),
            defineField({
              name: 'kind',
              type: 'string',
              description:
                'Major events are a line down the whole graph. The others are a point on their phase',
              options: {list: EVENT_KINDS, layout: 'radio'},
              initialValue: 'major',
              validation: (rule) => rule.required(),
            }),
            yearField,
            seasonField,
            defineField({
              name: 'phase',
              type: 'string',
              options: {list: phaseOptions},
              hidden: ({parent}) => parent?.kind === 'major',
              validation: (rule) =>
                rule.custom((phase, {parent}) => {
                  const kind = (parent as {kind?: string} | undefined)?.kind
                  return phase || kind === 'major' ? true : 'Pick the phase this event sits on'
                }),
            }),
            defineField({
              name: 'content',
              type: 'array',
              description: 'Images or PDFs that open when the event is clicked',
              of: [
                defineArrayMember({type: 'image', fields: [altField]}),
                defineArrayMember({type: 'file', options: {accept: 'application/pdf'}}),
              ],
            }),
          ],
          preview: {
            select: {title: 'title', year: 'year', kind: 'kind'},
            prepare: ({title, year, kind}) => ({
              title,
              subtitle: [EVENT_KINDS.find(({value}) => value === kind)?.title, year]
                .filter(Boolean)
                .join(', '),
            }),
          },
        }),
      ],
    }),
  ],
  preview: {select: {title: 'name'}},
})

/** Selected in a story's Content field. The graph shows one structure at a time. */
export const ganpatPatilLifeCycle = defineType({
  name: 'ganpatPatilLifeCycle',
  type: 'object',
  fields: [
    defineField({
      name: 'structures',
      type: 'array',
      description: 'Visitors can switch between them, once there is more than one',
      of: [lifeCycleStructure],
      validation: (rule) => rule.required().min(1),
    }),
  ],
  preview: {prepare: () => ({title: 'Ganpat Patil Life Cycle'})},
})
