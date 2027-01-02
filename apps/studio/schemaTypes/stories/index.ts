import type {SchemaTypeDefinition} from 'sanity'
import {accretingMahim} from './accretingMahim'
import {bridgesThatDisconnect} from './bridgesThatDisconnect'
import {ganpatPatilLifeCycle, lifeCycleStructure} from './ganpatPatilLifeCycle'
import {navigatingSeascapes} from './navigatingSeascapes'
import {forestPiece, walkInTheForest} from './walkInTheForest'
import {worliNewspaperArchive} from './worliNewspaperArchive'

/**
 * One custom object type per story. Add a file in this folder for each story
 * and list its type here: it becomes selectable in the story's Content field.
 */
export const storyContentTypes: SchemaTypeDefinition[] = [
  walkInTheForest,
  worliNewspaperArchive,
  ganpatPatilLifeCycle,
  accretingMahim,
  navigatingSeascapes,
  bridgesThatDisconnect,
]

/** Extra document types that belong to a single story. */
export const storyDocumentTypes: SchemaTypeDefinition[] = [forestPiece, lifeCycleStructure]
