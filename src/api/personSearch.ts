import { searchWikipediaWithSummaries } from './wikipedia'
import { validateEntitiesBatch, getThumbnailsFromWikidata } from './wikidata'
import type { PersonResult } from '../types'

const MAX_RESULTS = 3

export async function searchPerson(query: string): Promise<PersonResult[]> {
  const summaries = await searchWikipediaWithSummaries(query)
  const candidates = summaries
    .filter((s): s is NonNullable<typeof s> => !!s?.wikibase_item)
    .map((s) => ({
      title: s.title,
      description: (s.extract ?? s.description ?? '').trim(),
      thumbnail: s.thumbnail?.source,
      wikibaseItem: s.wikibase_item!,
    }))

  if (candidates.length === 0) return []

  const validIds = await validateEntitiesBatch(
    candidates.map((c) => c.wikibaseItem)
  )

  const valid = candidates.filter((c) => validIds.has(c.wikibaseItem))

  // For results without Wikipedia thumbnails (common for fictional characters), fetch from Wikidata P18
  const withoutThumb = valid.filter((c) => !c.thumbnail)
  if (withoutThumb.length > 0) {
    const wikidataThumbs = await getThumbnailsFromWikidata(
      withoutThumb.map((c) => c.wikibaseItem)
    )
    for (const c of valid) {
      if (!c.thumbnail) {
        const thumb = wikidataThumbs.get(c.wikibaseItem)
        if (thumb) c.thumbnail = thumb
      }
    }
  }

  const q = query.trim().toLowerCase()
  const exactIdx = valid.findIndex(
    (c) => c.title.trim().toLowerCase() === q
  )
  if (exactIdx > 0) {
    const [exact] = valid.splice(exactIdx, 1)
    valid.unshift(exact)
  }
  return valid.slice(0, MAX_RESULTS)
}
