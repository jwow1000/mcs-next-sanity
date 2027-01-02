import {defineConfig} from 'sanity'
import {structureTool} from 'sanity/structure'
import {visionTool} from '@sanity/vision'
import {schemaTypes} from './schemaTypes'

export default defineConfig({
  name: 'default',
  title: 'mcs-studio',

  projectId: '3wvkikkj',
  dataset: 'production',

  plugins: [structureTool(), visionTool()],

  document: {
    // One fixed document: the Studio won't create, duplicate or list others.
    singletons: [{documentId: 'homepage', schemaType: 'homepage'}],
  },

  schema: {
    types: schemaTypes,
  },
})
