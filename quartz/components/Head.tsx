import { i18n } from "../i18n"
import { FullSlug, getFileExtension, joinSegments, pathToRoot, simplifySlug } from "../util/path"
import { CSSResourceToStyleElement, JSResourceToScriptElement } from "../util/resources"
import { treeHasKatex } from "../util/katex"
import { googleFontHref, googleFontSubsetHref } from "../util/theme"
import { QuartzComponent, QuartzComponentConstructor, QuartzComponentProps } from "./types"
import { unescapeHTML } from "../util/escape"
import { CustomOgImagesEmitterName } from "../../.quartz/plugins"
// @ts-ignore
import a11yScript from "./scripts/a11y.inline.ts"

export default (() => {
  const Head: QuartzComponent = ({
    cfg,
    fileData,
    externalResources,
    ctx,
    tree,
  }: QuartzComponentProps) => {
    const titleSuffix = cfg.pageTitleSuffix ?? ""
    const title =
      (fileData.frontmatter?.title ?? i18n(cfg.locale).propertyDefaults.title) + titleSuffix
    const description =
      fileData.frontmatter?.socialDescription ??
      fileData.frontmatter?.description ??
      unescapeHTML(fileData.description?.trim() ?? i18n(cfg.locale).propertyDefaults.description)

    const { css, js, additionalHead } = externalResources

    const url = new URL(`https://${cfg.baseUrl ?? "example.com"}`)
    const path = url.pathname as FullSlug
    const baseDir = fileData.slug === "404" ? path : pathToRoot(fileData.slug!)
    const iconPath = joinSegments(baseDir, "static/icon.png")

    // Pretty URL: "index" -> https://host/ , folder indexes keep a trailing slash.
    const canonicalHref =
      cfg.baseUrl && fileData.slug
        ? joinSegments(`https://${cfg.baseUrl}`, simplifySlug(fileData.slug))
        : undefined
    const personJsonLd = cfg.baseUrl
      ? JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Pelayo Arbués",
          url: joinSegments(`https://${cfg.baseUrl}`, "/"),
          description: "Leads AI and Data Science at idealista",
          worksFor: {
            "@type": "Organization",
            name: "idealista",
          },
          alumniOf: {
            "@type": "CollegeOrUniversity",
            name: "University of Oviedo",
          },
          sameAs: [
            "https://www.linkedin.com/in/pelayoarbues",
            "https://twitter.com/pelayoarbues",
            "https://github.com/pelayoarbues",
            "https://bsky.app/profile/pelayoarbues.com",
          ],
        }).replace(/</g, "\\u003c")
      : undefined

    const usesCustomOgImage = ctx.cfg.plugins.emitters.some(
      (e) => e.name === CustomOgImagesEmitterName,
    )
    const ogImageDefaultPath = `https://${cfg.baseUrl}/static/og-image.png`

    const coreStylesheet = css[0]?.content
    const coreScript = js.find(
      (r) => r.loadTime === "beforeDOMReady" && r.contentType === "external",
    )

    return (
      <head>
        <title>{title}</title>
        <meta charSet="utf-8" />
        {coreStylesheet && <link rel="preload" href={coreStylesheet} as="style" />}
        {coreScript && coreScript.contentType === "external" && (
          <link rel="preload" href={coreScript.src} as="script" />
        )}
        {cfg.theme.cdnCaching && cfg.theme.fontOrigin === "googleFonts" && (
          <>
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
            <link rel="preload" href={googleFontHref(cfg.theme)} as="style" />
            <link
              rel="stylesheet"
              href={googleFontHref(cfg.theme)}
              media="print"
              {...{ onload: "this.media='all'" }}
            />
            <noscript>
              <link rel="stylesheet" href={googleFontHref(cfg.theme)} />
            </noscript>
            {cfg.theme.typography.title && (
              <>
                <link
                  rel="preload"
                  href={googleFontSubsetHref(cfg.theme, cfg.pageTitle)}
                  as="style"
                />
                <link
                  rel="stylesheet"
                  href={googleFontSubsetHref(cfg.theme, cfg.pageTitle)}
                  media="print"
                  {...{ onload: "this.media='all'" }}
                />
                <noscript>
                  <link rel="stylesheet" href={googleFontSubsetHref(cfg.theme, cfg.pageTitle)} />
                </noscript>
              </>
            )}
          </>
        )}
        {treeHasKatex(tree) && (
          <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="anonymous" />
        )}
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />

        <meta name="og:site_name" content={cfg.pageTitle}></meta>
        <meta property="og:title" content={title} />
        <meta property="og:type" content="website" />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        <meta property="og:description" content={description} />
        <meta property="og:image:alt" content={description} />

        {!usesCustomOgImage && (
          <>
            <meta property="og:image" content={ogImageDefaultPath} />
            <meta property="og:image:url" content={ogImageDefaultPath} />
            <meta name="twitter:image" content={ogImageDefaultPath} />
            <meta
              property="og:image:type"
              content={`image/${getFileExtension(ogImageDefaultPath) ?? "png"}`}
            />
          </>
        )}

        {canonicalHref && (
          <>
            {fileData.slug !== "404" && <link rel="canonical" href={canonicalHref} />}
            <meta property="twitter:domain" content={cfg.baseUrl}></meta>
            <meta property="og:url" content={canonicalHref}></meta>
            <meta property="twitter:url" content={canonicalHref}></meta>
            {personJsonLd && (
              <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: personJsonLd }}
              />
            )}
          </>
        )}

        <link rel="icon" href={iconPath} />
        <meta name="description" content={description} />
        <meta name="generator" content="Quartz" />
        <script
          defer
          src="https://unpkg.com/@tinybirdco/flock.js"
          data-host="https://api.tinybird.co"
          data-token="p.eyJ1IjogIjFhYTEyN2VjLWI0MTEtNDdjNS1iNWQzLTA5OGE2NDZjMWZhYSIsICJpZCI6ICI5YzFhNzE4Zi0xNjA1LTRmMTUtOGQ3Yy05NzliMDBjNWVmNTcifQ.-aCZYTIrTPiQCDYC_zS0dH0IVOXqI9ThnK39DMDgY7c"
        />

        {css.map((resource) => CSSResourceToStyleElement(resource, resource.spaPreserve !== false))}
        {js
          .filter((resource) => resource.loadTime === "beforeDOMReady")
          .map((res) => JSResourceToScriptElement(res, true))}
        {additionalHead.map((resource) => {
          if (typeof resource === "function") {
            return resource(fileData)
          } else {
            return resource
          }
        })}
      </head>
    )
  }

  Head.afterDOMLoaded = a11yScript
  return Head
}) satisfies QuartzComponentConstructor
