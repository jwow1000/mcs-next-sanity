import type {SchemaTypeDefinition} from 'sanity'
import {homepageType} from './homepageType'
import {seoType} from './seoType'
import {storyContentTypes, storyDocumentTypes} from './stories'
import {storyType} from './storyType'

export const schemaTypes: SchemaTypeDefinition[] = [
  homepageType,
  storyType,
  seoType,
  ...storyContentTypes,
  ...storyDocumentTypes,
]
