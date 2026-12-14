import { Element, Node } from "hast"
import { CSSResource, JSResource, StaticResources } from "./resources"

/** Pinned to the stylesheet and copy-tex script the Latex plugin emits. */
export const KATEX_CSS_HREF = "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css"
export const KATEX_COPY_TEX_SRC =
  "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/copy-tex.min.js"

const KATEX_CLASS = /^(katex|katex-display|katex-error)$/

function classNames(node: Element): string[] {
  const props = node.properties ?? {}
  const raw = props.className ?? props.class
  if (Array.isArray(raw)) return raw.map(String)
  if (raw == null) return []
  return String(raw).split(/\s+/)
}

/** True when rehype-katex has emitted markup for this page (including transclusions). */
export function treeHasKatex(node: Node | undefined): boolean {
  if (!node) return false
  if (node.type === "element") {
    if (classNames(node as Element).some((name) => KATEX_CLASS.test(name))) return true
  }
  const children = (node as { children?: Node[] }).children
  if (!children) return false
  for (const child of children) {
    if (treeHasKatex(child)) return true
  }
  return false
}

export function isKatexStylesheet(resource: CSSResource): boolean {
  return resource.content.includes("katex.min.css")
}

export function isKatexScript(resource: JSResource): boolean {
  const src = resource.contentType === "external" ? resource.src : resource.script
  return src.includes("copy-tex.min.js") || src.includes("/katex.min.js")
}

/**
 * Drop KaTeX assets on pages with no rendered math. On pages that have math,
 * keep the stylesheet out of the persistent head so client-side navigation can
 * add and remove it with the page.
 */
export function pageAssetsForMath(resources: StaticResources, hasMath: boolean): StaticResources {
  if (!hasMath) {
    return {
      ...resources,
      css: resources.css.filter((resource) => !isKatexStylesheet(resource)),
      js: resources.js.filter((resource) => !isKatexScript(resource)),
    }
  }

  return {
    ...resources,
    css: resources.css.map((resource) =>
      isKatexStylesheet(resource) ? { ...resource, spaPreserve: false } : resource,
    ),
  }
}

/**
 * Loads KaTeX CSS and the copy-tex helper only after math markup is on the page.
 * Covers client-side navigation and link previews, which do not replay head scripts.
 */
export function katexLazyLoader(): string {
  return `(function () {
    var css = ${JSON.stringify(KATEX_CSS_HREF)};
    var js = ${JSON.stringify(KATEX_COPY_TEX_SRC)};
    function ensureKatex() {
      if (!document.querySelector(".katex, .katex-display, .katex-error")) return;
      if (!document.querySelector('link[href*="katex.min.css"]')) {
        var link = document.createElement("link");
        link.rel = "stylesheet";
        link.href = css;
        document.head.appendChild(link);
      }
      if (!document.querySelector('script[src*="copy-tex.min.js"]')) {
        var script = document.createElement("script");
        script.src = js;
        script.defer = true;
        document.body.appendChild(script);
      }
    }
    ensureKatex();
    document.addEventListener("nav", ensureKatex);
    if (!document.body) return;
    var observer = new MutationObserver(function (records) {
      for (var i = 0; i < records.length; i++) {
        var nodes = records[i].addedNodes;
        for (var j = 0; j < nodes.length; j++) {
          var node = nodes[j];
          if (!node || node.nodeType !== 1) continue;
          if (
            node.matches(".katex, .katex-display, .katex-error") ||
            (node.querySelector && node.querySelector(".katex, .katex-display, .katex-error"))
          ) {
            ensureKatex();
            return;
          }
        }
      }
    });
    observer.observe(document.body, { childList: true, subtree: true });
  })();`
}
