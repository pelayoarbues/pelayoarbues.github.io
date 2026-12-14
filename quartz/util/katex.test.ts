import test, { describe } from "node:test"
import assert from "node:assert"
import { Element, Root } from "hast"
import { pageResources } from "../components/renderPage"
import { FullSlug } from "./path"
import { BuildCtx } from "./ctx"
import { StaticResources } from "./resources"
import { pageAssetsForMath, treeHasKatex } from "./katex"

describe("treeHasKatex", () => {
  test("detects rendered math and ignores ordinary markup", () => {
    const plain: Root = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "p",
          properties: {},
          children: [{ type: "text", value: "no math" }],
        },
      ],
    }
    assert.equal(treeHasKatex(plain), false)

    const math: Root = {
      type: "root",
      children: [
        {
          type: "element",
          tagName: "p",
          properties: {},
          children: [
            {
              type: "element",
              tagName: "span",
              properties: { className: ["katex"] },
              children: [],
            } satisfies Element,
          ],
        },
      ],
    }
    assert.equal(treeHasKatex(math), true)
  })
})

describe("pageAssetsForMath", () => {
  const resources: StaticResources = {
    css: [
      { content: "./index.css" },
      { content: "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/katex.min.css" },
    ],
    js: [
      {
        loadTime: "afterDOMReady",
        contentType: "external",
        src: "https://cdn.jsdelivr.net/npm/katex@0.16.11/dist/contrib/copy-tex.min.js",
      },
      {
        loadTime: "afterDOMReady",
        contentType: "external",
        src: "./postscript.js",
      },
    ],
    additionalHead: [],
  }

  test("removes KaTeX assets when the page has no math", () => {
    const result = pageAssetsForMath(resources, false)
    assert.deepEqual(
      result.css.map((resource) => resource.content),
      ["./index.css"],
    )
    assert.equal(result.js.length, 1)
    assert.equal(result.js[0].contentType === "external" && result.js[0].src, "./postscript.js")
  })

  test("keeps KaTeX on math pages without marking the stylesheet persistent", () => {
    const result = pageAssetsForMath(resources, true)
    const katex = result.css.find((resource) => resource.content.includes("katex"))
    assert.equal(katex?.spaPreserve, false)
    assert.equal(result.js.length, 2)
  })
})

describe("pageResources bundled CSS", () => {
  test("does not emit a stylesheet for CSS already folded into index.css", () => {
    const inline = "h1{font-family:Inter}"
    const result = pageResources(
      "." as FullSlug,
      {
        css: [{ content: inline, inline: true }, { content: "https://example.com/extra.css" }],
        js: [],
        additionalHead: [],
      },
      { bundledInlineCss: new Set([inline]) } as BuildCtx,
    )
    const hrefs = result.css.map((resource) => resource.content)
    assert.equal(
      hrefs.some((href) => href.includes(inline)),
      false,
    )
    assert.equal(
      hrefs.some((href) => href.includes("example.com/extra.css")),
      true,
    )
    assert.equal(hrefs.length, 2)
  })
})
