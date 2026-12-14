export function registerEscapeHandler(outsideContainer: HTMLElement | null, cb: () => void) {
  if (!outsideContainer) return
  function click(this: HTMLElement, e: HTMLElementEventMap["click"]) {
    if (e.target !== this) return
    e.preventDefault()
    e.stopPropagation()
    cb()
  }

  function esc(e: HTMLElementEventMap["keydown"]) {
    if (!e.key.startsWith("Esc")) return
    e.preventDefault()
    cb()
  }

  outsideContainer?.addEventListener("click", click)
  window.addCleanup(() => outsideContainer?.removeEventListener("click", click))
  document.addEventListener("keydown", esc)
  window.addCleanup(() => document.removeEventListener("keydown", esc))
}

export function removeAllChildren(node: HTMLElement) {
  while (node.firstChild) {
    node.removeChild(node.firstChild)
  }
}

// AliasRedirect emits HTML redirects which also have the link[rel="canonical"]
// containing the URL it's redirecting to.
// Extracting it here with regex is _probably_ faster than parsing the entire HTML
// with a DOMParser effectively twice (here and later in the SPA code), even if
// way less robust - we only care about our own generated redirects after all.
const canonicalRegex = /<link rel="canonical" href="([^"]*)">/

// Folder indexes and `/index.html` are the same page as the directory URL.
function canonicalPathname(pathname: string): string {
  let path = pathname
  if (path.endsWith("/index.html")) path = path.slice(0, -"/index.html".length)
  else if (path.endsWith("/index")) path = path.slice(0, -"/index".length)
  if (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1)
  return path === "" ? "/" : path
}

export async function fetchCanonical(url: URL): Promise<Response> {
  const res = await fetch(`${url}`)
  if (!res.headers.get("content-type")?.startsWith("text/html")) {
    return res
  }

  // reading the body can only be done once, so we need to clone the response
  // to allow the caller to read it if it's was not a redirect
  const text = await res.clone().text()
  const [_, redirect] = text.match(canonicalRegex) ?? []
  if (!redirect) return res
  const target = new URL(redirect, url)
  // Pages emit a self-referencing canonical. Follow only a canonical that names
  // a different path, which is how alias and case redirects point at the real page.
  if (canonicalPathname(target.pathname) === canonicalPathname(url.pathname)) return res
  return fetch(`${target}`)
}
