import { h } from "preact"
import { loadQuartzConfig, loadQuartzLayout } from "./quartz/plugins/loader/config-loader"
import * as ExternalPlugin from "./.quartz/plugins"
import { RecentNotes as RecentNotesComponent } from "./.quartz/plugins/recent-notes"
import { FullPageLayout } from "./quartz/cfg"
import ConditionalRender from "./quartz/components/ConditionalRender"
import { QuartzComponent, QuartzComponentProps } from "./quartz/components/types"
import { i18n } from "./quartz/i18n"
import { PageTypes } from "./quartz/plugins"
import { QuartzPluginData } from "./quartz/plugins/vfile"
import { classNames } from "./quartz/util/lang"
import { FullSlug, pathToRoot } from "./quartz/util/path"

type ExplorerNode = {
  slugSegment?: string
  slugSegments?: string[]
  displayName?: string
}

type RecentPage = QuartzPluginData & {
  slug?: string
  frontmatter?: {
    noindex?: boolean
  }
  dates?: {
    created?: Date
  }
}

ExternalPlugin.Explorer({
  filterFn: (node: ExplorerNode) => {
    const hiddenSections = new Set([
      "mocs",
      "tags",
      "attachments",
      "literature-notes",
      "conflict-files-obsidian-git",
    ])
    const section = (
      node.slugSegments?.[0] ??
      node.slugSegment ??
      node.displayName ??
      ""
    ).toLowerCase()

    return !hiddenSections.has(section)
  },
  sortFn: (a: ExplorerNode, b: ExplorerNode) => {
    const topLevelOrder: Record<string, number> = {
      notes: 100,
      research: 101,
      appearances: 200,
      photography: 300,
    }
    const sectionA = (a.slugSegments?.[0] ?? a.slugSegment ?? a.displayName ?? "").toLowerCase()
    const sectionB = (b.slugSegments?.[0] ?? b.slugSegment ?? b.displayName ?? "").toLowerCase()
    const orderA = topLevelOrder[sectionA] ?? 999
    const orderB = topLevelOrder[sectionB] ?? 999

    if (orderA !== orderB) return orderA - orderB
    return (a.displayName ?? sectionA).localeCompare(b.displayName ?? sectionB, undefined, {
      numeric: true,
      sensitivity: "base",
    })
  },
  mapFn: (node: ExplorerNode) => {
    if (node.slugSegments?.length !== 1) return node

    if (node.slugSegment === "notes") {
      node.displayName = "Blog"
    } else if (node.slugSegment === "appearances") {
      node.displayName = "Public Appearances"
    } else if (node.slugSegment === "research") {
      node.displayName = "Research"
    } else if (node.slugSegment === "photography") {
      node.displayName = "Photography"
    }

    return node
  },
})

const layoutSlots = [
  "header",
  "beforeBody",
  "afterBody",
  "left",
  "right",
] as const satisfies ReadonlyArray<keyof FullPageLayout>

function componentCss(component: QuartzComponent): string {
  const css = component.css
  if (!css) return ""
  return Array.isArray(css) ? css.join("\n") : css
}

// The site title plugin always emits an h2. Article pages already have an h1,
// so only the homepage (which hides that article title) should promote it.
function isSiteTitle(component: QuartzComponent): boolean {
  const css = componentCss(component)
  return (
    css.includes(".page-title") && css.includes("--titleFont") && !css.includes("flex-component")
  )
}

function promoteHomepageTitle(SiteTitle: QuartzComponent): QuartzComponent {
  const Promoted: QuartzComponent = (props: QuartzComponentProps) => {
    if (props.fileData.slug !== "index") {
      return h(SiteTitle, props)
    }

    const title = props.cfg.pageTitle ?? i18n(props.cfg.locale).propertyDefaults.title
    const baseDir = pathToRoot(props.fileData.slug as FullSlug)
    return h(
      "h1",
      { class: classNames(props.displayClass, "page-title") },
      h("a", { href: baseDir }, title),
    )
  }

  Promoted.css = SiteTitle.css
  Promoted.beforeDOMLoaded = SiteTitle.beforeDOMLoaded
  Promoted.afterDOMLoaded = SiteTitle.afterDOMLoaded
  Promoted.displayName = SiteTitle.displayName
  return Promoted
}

function replaceComponent(
  list: QuartzComponent[] | undefined,
  from: QuartzComponent,
  to: QuartzComponent,
) {
  if (!list) return
  for (let index = 0; index < list.length; index++) {
    if (list[index] === from) list[index] = to
  }
}

const config = await loadQuartzConfig()
const generatedLayout = await loadQuartzLayout()

const siteTitle = [
  ...layoutSlots.flatMap((slot) => generatedLayout.defaults[slot] ?? []),
  ...Object.values(generatedLayout.byPageType).flatMap((pageLayout) =>
    layoutSlots.flatMap((slot) => pageLayout[slot] ?? []),
  ),
].find(isSiteTitle)

if (!siteTitle) {
  throw new Error("Could not find the site title component to promote on the homepage")
}

const homepageTitle = promoteHomepageTitle(siteTitle)
for (const slot of layoutSlots) {
  replaceComponent(generatedLayout.defaults[slot], siteTitle, homepageTitle)
}
for (const pageLayout of Object.values(generatedLayout.byPageType)) {
  for (const slot of layoutSlots) {
    replaceComponent(pageLayout[slot], siteTitle, homepageTitle)
  }
}

const latestPosts = ConditionalRender({
  component: RecentNotesComponent({
    title: "Latest Posts",
    limit: 4,
    showTags: false,
    linkToMore: "notes/",
    filter: (file: RecentPage) =>
      file.slug?.startsWith("notes/") === true &&
      file.slug !== "notes/index" &&
      !file.frontmatter?.noindex,
    sort: (fileA: RecentPage, fileB: RecentPage) =>
      (fileB.dates?.created?.getTime() ?? Number.MAX_SAFE_INTEGER) -
      (fileA.dates?.created?.getTime() ?? Number.MAX_SAFE_INTEGER),
  }),
  condition: (page) => page.fileData.slug === "index",
})

const currentlyReading = ConditionalRender({
  component: RecentNotesComponent({
    title: "Currently Reading",
    limit: 3,
    showTags: false,
    linkToMore: "literature-notes/articles/",
    filter: (file: RecentPage) =>
      file.slug?.startsWith("literature-notes/articles") === true &&
      file.slug !== "literature-notes/articles/index" &&
      !file.frontmatter?.noindex,
    sort: (fileA: RecentPage, fileB: RecentPage) =>
      (fileB.dates?.created?.getTime() ?? Number.MAX_SAFE_INTEGER) -
      (fileA.dates?.created?.getTime() ?? Number.MAX_SAFE_INTEGER),
  }),
  condition: (page) => page.fileData.slug === "mocs/now",
})

const contentLayout = generatedLayout.byPageType.content ?? {}
generatedLayout.byPageType.content = {
  ...contentLayout,
  afterBody: [
    ...(contentLayout.afterBody ?? generatedLayout.defaults.afterBody ?? []),
    latestPosts,
    currentlyReading,
  ],
}

config.plugins.emitters = config.plugins.emitters.filter(
  (plugin) => plugin.name !== "PageTypeDispatcher",
)
config.plugins.emitters.push(
  PageTypes.PageTypeDispatcher({
    defaults: generatedLayout.defaults,
    byPageType: generatedLayout.byPageType,
  }),
)

export default config
export const layout = generatedLayout
