export interface WikipediaPageSummary {
  type: string
  title: string
  displaytitle?: string
  extract?: string
  extract_html?: string
  thumbnail?: {
    source: string
    width: number
    height: number
  }
  description?: string
  wikibase_item?: string
}

export interface PersonResult {
  title: string
  description: string
  thumbnail?: string
  wikibaseItem?: string
}

export interface SearchResult {
  text: string
  verified: boolean
  wikibaseItem?: string
}

export interface StudyResult {
  id?: string
  names: SearchResult[]
  durationSeconds: number
  declarationAccepted: boolean
  createdAt: Date
}
