function ensureMainLandmark(html: string): string {
  if (html.includes("<main")) return html

  const openMatch = html.match(/<div class="[^"]*\bcenter\b[^"]*">/)
  if (!openMatch || openMatch.index === undefined) return html

  const openTag = openMatch[0]
  const start = openMatch.index
  const afterOpen = start + openTag.length
  let depth = 1
  const tagRe = /<\/?div\b[^>]*>/g
  tagRe.lastIndex = afterOpen

  let closeIndex = -1
  let closeLength = 0
  for (let match = tagRe.exec(html); match; match = tagRe.exec(html)) {
    if (match[0].startsWith("</")) {
      depth -= 1
      if (depth === 0) {
        closeIndex = match.index
        closeLength = match[0].length
        break
      }
    } else if (!match[0].endsWith("/>")) {
      depth += 1
    }
  }

  if (closeIndex < 0) return html

  return (
    html.slice(0, start) +
    openTag.replace("<div", "<main") +
    html.slice(afterOpen, closeIndex) +
    "</main>" +
    html.slice(closeIndex + closeLength)
  )
}

function promoteHeading(html: string, containerClass: string): string {
  const pattern = new RegExp(
    `(<div class="[^"]*\\b${containerClass}\\b[^"]*">\\s*)<h3>([\\s\\S]*?)<\\/h3>`,
  )
  return html.replace(pattern, "$1<h2>$2</h2>")
}

/**
 * Patch rendered HTML for Lighthouse/axe issues that come from plugin markup:
 * plugin frames without <main>, invalid explorer ARIA, decorative SVG labels,
 * and skipped heading levels in listings/sidebars.
 */
export function applyAccessibilityFixes(html: string): string {
  let next = ensureMainLandmark(html)

  next = next.replace(
    /(<div\b[^>]*\bclass="[^"]*\bexplorer-content\b[^"]*"[^>]*?)\saria-expanded="[^"]*"/g,
    "$1",
  )
  next = next.replace(
    /(<div\b[^>]*\bclass="[^"]*\bexplorer(?:\s|")[^"]*"[^>]*?)\saria-expanded="[^"]*"/g,
    "$1",
  )

  next = next.replace(
    /<button\b([^>]*\bclass="[^"]*\bmobile-explorer\b[^"]*"[^>]*)>/g,
    (full, attrs: string) =>
      /\baria-expanded=/.test(attrs) ? full : `<button${attrs} aria-expanded="false">`,
  )

  next = next.replace(/<svg\b([^>]*?)\saria-label="[^"]*"([^>]*)>/g, '<svg$1 aria-hidden="true"$2>')

  next = promoteHeading(next, "recent-notes")
  next = promoteHeading(next, "graph")
  next = promoteHeading(next, "backlinks")
  next = next.replace(/(<div class="desc">\s*)<h3>/g, "$1<h2>")
  next = next.replace(/(<div class="desc">\s*<h2>[\s\S]*?)<\/h3>/g, "$1</h2>")

  return next
}
