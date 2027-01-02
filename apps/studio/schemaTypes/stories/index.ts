import type {SchemaTypeDefinition} from 'sanity'
import {accretingMahim} from './accretingMahim'
import {bridgesThatDisconnect} from './bridgesThatDisconnect'
import {cassettes} from './cassettes'
import {chapteredEssay} from './chapteredEssay'
import {compensationGame} from './compensationGame'
import {ganpatPatilLifeCycle} from './ganpatPatilLifeCycle'
import {illustratedEssay} from './illustratedEssay'
import {marketplace} from './marketplace'
import {naturesClock} from './naturesClock'
import {navigatingSeascapes} from './navigatingSeascapes'
import {photoEssay} from './photoEssay'
import {photoWall} from './photoWall'
import {seasonMap} from './seasonMap'
import {videoEssay} from './videoEssay'
import {videoWithText} from './videoWithText'
import {walkInTheForest} from './walkInTheForest'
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
  compensationGame,
  naturesClock,
  videoEssay,
  photoEssay,
  marketplace,
  cassettes,
  illustratedEssay,
  chapteredEssay,
  videoWithText,
  photoWall,
  seasonMap,
]
