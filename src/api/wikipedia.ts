import type { WikipediaPageSummary } from '../types'

const OPENSEARCH_URL = 'https://en.wikipedia.org/w/api.php'
const PAGE_SUMMARY_URL = 'https://en.wikipedia.org/api/rest_v1/page/summary'

function extractPageTitleFromUrl(url: string): string {
  const match = url.match(/\/wiki\/(.+)$/)
  return match ? decodeURIComponent(match[1]) : ''
}

function urlEncodeTitle(title: string): string {
  return encodeURIComponent(title.replace(/ /g, '_'))
}

interface QueryPage {
  pageid?: number
  title?: string
  pageprops?: { wikibase_item?: string }
  thumbnail?: { source: string; width: number; height: number }
  extract?: string
}

/** Fetch summaries for multiple titles in one API call (faster than N separate REST calls). */
export async function getPageSummariesBatch(
  pageTitles: string[]
): Promise<(WikipediaPageSummary | null)[]> {
  if (pageTitles.length === 0) return []

  const titlesParam = pageTitles.map((t) => t.replace(/ /g, '_')).join('|')
  const params = new URLSearchParams({
    action: 'query',
    titles: titlesParam,
    prop: 'pageprops|pageimages|extracts',
    ppprop: 'wikibase_item',
    pithumbsize: '120',
    exintro: '1',
    explaintext: '1',
    format: 'json',
    origin: '*',
  })

  const response = await fetch(`${OPENSEARCH_URL}?${params}`)
  const data = (await response.json()) as {
    query?: { pages?: Record<string, QueryPage> }
  }
  const pages = data.query?.pages ?? {}
  const byTitle = new Map<string, QueryPage>()
  for (const p of Object.values(pages)) {
    if (p.title == null) continue
    byTitle.set(p.title, p)
    byTitle.set(p.title.replace(/ /g, '_'), p)
  }

  return pageTitles.map((title) => {
    const page = byTitle.get(title) ?? byTitle.get(title.replace(/ /g, '_'))
    if (!page?.pageprops?.wikibase_item) return null
    return {
      type: 'standard',
      title: page.title ?? title,
      extract: page.extract ?? undefined,
      thumbnail: page.thumbnail,
      wikibase_item: page.pageprops.wikibase_item,
    } satisfies WikipediaPageSummary
  })
}

/** Single-request search: returns titles and summary data (wikibase_item, thumbnail, extract) in one call. */
export async function searchWikipediaWithSummaries(
  query: string
): Promise<(WikipediaPageSummary | null)[]> {
  if (!query.trim()) return []

  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: query.trim(),
    gsrlimit: '3',
    gsrnamespace: '0',
    prop: 'pageprops|pageimages|extracts',
    ppprop: 'wikibase_item',
    pithumbsize: '120',
    exintro: '1',
    explaintext: '1',
    format: 'json',
    origin: '*',
  })

  const response = await fetch(`${OPENSEARCH_URL}?${params}`)
  const data = (await response.json()) as {
    query?: { pages?: Record<string, QueryPage> }
  }
  const pages = data.query?.pages ?? {}
  return Object.values(pages).map((page) => {
    if (!page?.pageprops?.wikibase_item) return null
    return {
      type: 'standard',
      title: page.title ?? '',
      extract: page.extract ?? undefined,
      thumbnail: page.thumbnail,
      wikibase_item: page.pageprops.wikibase_item,
    } satisfies WikipediaPageSummary
  })
}

export async function getPageSummary(pageTitle: string): Promise<WikipediaPageSummary | null> {
  const encodedTitle = urlEncodeTitle(pageTitle)

  const response = await fetch(`${PAGE_SUMMARY_URL}/${encodedTitle}?origin=*`)

  if (response.status === 404) {
    return null
  }

  if (!response.ok) {
    throw new Error(`Wikipedia API error: ${response.status}`)
  }

  return response.json() as Promise<WikipediaPageSummary>
}
