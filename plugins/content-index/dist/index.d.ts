import type { QuartzEmitterPlugin } from "@quartz-community/types"
import type { FilePath, FullSlug, SimpleSlug } from "@quartz-community/types"

export interface ContentIndexOptions {
  enableSiteMap: boolean
  enableRSS: boolean
  rssLimit?: number
  rssSlug: string
  includeEmptyFiles: boolean
  rssIncludedSections: string[]
  /** Slug prefixes left out of sitemap.xml. Pages are still emitted. */
  sitemapExcludePrefixes?: string[]
  /** Slug prefixes whose full text is omitted from contentIndex.json. */
  omitContentPrefixes?: string[]
}

export type ContentIndexMap = Map<FullSlug, ContentDetails>

export interface ContentDetails {
  slug: FullSlug
  filePath: FilePath
  title: string
  links: SimpleSlug[]
  tags: string[]
  content: string
  date?: Date
  description?: string
}

export declare const ContentIndex: QuartzEmitterPlugin<Partial<ContentIndexOptions>>
export default ContentIndex
