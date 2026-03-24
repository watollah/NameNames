const WIKIDATA_API_URL = 'https://www.wikidata.org/w/api.php'

// In-memory cache for validation results (avoids re-fetching same entities)
const validationCache = new Map<string, boolean>()

// Upper categories only - broad types that cover thousands of characters
const VALID_ENTITY_TYPES = new Set([
  'Q5',          // Human
  'Q95074',      // Fictional character
  'Q178885',     // Deity
  'Q4271324',    // Mythical character
  'Q3542731',    // Fictional animal character
  'Q783794',     // Fictional character (alternative)
])

interface WikidataClaim {
  mainsnak?: {
    datavalue?: {
      value?: { id?: string }
    }
  }
}

/** P18 (image) claim: datavalue.value is the Commons filename string */
interface P18Claim {
  mainsnak?: {
    datavalue?: {
      value?: string
    }
  }
}

interface WikidataEntity {
  claims?: {
    P31?: WikidataClaim[]
    P279?: WikidataClaim[]  // subclass of
    P18?: P18Claim[]
  }
}

interface WikidataResponse {
  entities?: Record<string, WikidataEntity>
}

function getClaimIds(claims: WikidataClaim[] | undefined): string[] {
  if (!claims) return []
  return claims
    .map((c) => c.mainsnak?.datavalue?.value?.id)
    .filter((id): id is string => !!id)
}

async function fetchEntities(ids: string[]): Promise<WikidataResponse> {
  if (ids.length === 0) return { entities: {} }
  const params = new URLSearchParams({
    action: 'wbgetentities',
    ids: ids.join('|'),
    format: 'json',
    props: 'claims',
    origin: '*',
  })
  const response = await fetch(`${WIKIDATA_API_URL}?${params}`)
  return response.json() as Promise<WikidataResponse>
}

const THUMB_WIDTH = 200

/** Build a small Commons thumbnail URL via thumb.php (no MD5 needed, good caching). */
function commonsThumbUrl(filename: string): string {
  return `https://commons.wikimedia.org/w/thumb.php?f=${encodeURIComponent(filename)}&w=${THUMB_WIDTH}`
}

/**
 * Fetch P18 (image) from Wikidata for given entities. Returns a map of wikibaseItem -> thumbnail URL.
 * Uses Commons thumb.php for small, fast-loading images.
 */
export async function getThumbnailsFromWikidata(
  wikibaseItems: string[]
): Promise<Map<string, string>> {
  if (wikibaseItems.length === 0) return new Map()
  const data = await fetchEntities(wikibaseItems)
  const result = new Map<string, string>()
  for (const id of wikibaseItems) {
    const claims = data.entities?.[id]?.claims?.P18
    const filename = claims?.[0]?.mainsnak?.datavalue?.value
    if (filename) result.set(id, commonsThumbUrl(filename))
  }
  return result
}

export async function validateEntitiesBatch(
  wikibaseItems: string[]
): Promise<Set<string>> {
  if (wikibaseItems.length === 0) return new Set()

  const uncachedIds = wikibaseItems.filter((id) => !validationCache.has(id))
  const validIds = new Set<string>(
    wikibaseItems.filter((id) => validationCache.get(id) === true)
  )

  if (uncachedIds.length === 0) return validIds

  const data = await fetchEntities(uncachedIds)
  const parentIdsToFetch = new Set<string>()

  for (const itemId of uncachedIds) {
    const entity = data.entities?.[itemId]
    if (!entity?.claims) {
      validationCache.set(itemId, false)
      continue
    }

    const directIds = [
      ...getClaimIds(entity.claims.P31),
      ...getClaimIds(entity.claims.P279),
    ]

    if (directIds.some((id) => VALID_ENTITY_TYPES.has(id))) {
      validIds.add(itemId)
      validationCache.set(itemId, true)
      continue
    }

    for (const id of directIds) {
      if (!VALID_ENTITY_TYPES.has(id)) parentIdsToFetch.add(id)
    }
  }

  if (parentIdsToFetch.size > 0) {
    const parentIdsToFetchUncached = [...parentIdsToFetch].filter(
      (id) => !validationCache.has(id)
    )
    let validParentIds: Set<string>
    if (parentIdsToFetchUncached.length > 0) {
      const parentData = await fetchEntities(parentIdsToFetchUncached)
      validParentIds = new Set<string>()
      for (const parentId of parentIdsToFetchUncached) {
        const parent = parentData.entities?.[parentId]
        if (!parent?.claims) {
          validationCache.set(parentId, false)
          continue
        }
        const parentIds = [
          ...getClaimIds(parent.claims.P31),
          ...getClaimIds(parent.claims.P279),
        ]
        if (parentIds.some((id) => VALID_ENTITY_TYPES.has(id))) {
          validParentIds.add(parentId)
          validationCache.set(parentId, true)
        } else {
          validationCache.set(parentId, false)
        }
      }
      for (const parentId of parentIdsToFetch) {
        if (validationCache.get(parentId) === true) validParentIds.add(parentId)
      }
    } else {
      validParentIds = new Set(
        [...parentIdsToFetch].filter((id) => validationCache.get(id) === true)
      )
    }
    for (const itemId of uncachedIds) {
      if (validIds.has(itemId)) continue
      const entity = data.entities?.[itemId]
      if (!entity?.claims) {
        validationCache.set(itemId, false)
        continue
      }
      const directIds = [
        ...getClaimIds(entity.claims.P31),
        ...getClaimIds(entity.claims.P279),
      ]
      if (directIds.some((id) => validParentIds.has(id))) {
        validIds.add(itemId)
        validationCache.set(itemId, true)
      } else {
        validationCache.set(itemId, false)
      }
    }
  } else {
    for (const itemId of uncachedIds) {
      if (!validIds.has(itemId)) validationCache.set(itemId, false)
    }
  }

  return validIds
}

export async function isValidPersonOrCharacter(wikibaseItem: string): Promise<boolean> {
  const valid = await validateEntitiesBatch([wikibaseItem])
  return valid.has(wikibaseItem)
}
