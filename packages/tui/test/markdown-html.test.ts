import assert from "node:assert/strict"
import { test } from "node:test"
import { createMarkdown, createStyles } from "../src/index.ts"

function laid(source: string, columns = 40) {
  const markdown = createMarkdown(createStyles())
  return markdown.lines(source, columns).map((line) => line.map((span) => span.text).join(""))
}

test("an HTML block shows its text without the tags", () => {
  assert.deepEqual(laid('<p align="center">Centered</p>'), ["Centered"])
  assert.deepEqual(laid("<div>\nline one\nline two\n</div>"), ["line one line two"])
  assert.deepEqual(laid("<section><h2>Title</h2><p>Body</p></section>"), ["TitleBody"])
})

test("inline HTML drops its tags and keeps the text around it", () => {
  assert.deepEqual(laid("Hello <b>world</b>"), ["Hello world"])
  assert.deepEqual(laid('A <a href="https://example.com">link</a> here'), ["A link here"])
  assert.deepEqual(laid("a<span>b</span>c"), ["abc"])
})

test("a <br> starts a new line", () => {
  assert.deepEqual(laid("one<br>two"), ["one", "two"])
  assert.deepEqual(laid("one<br/>two<br />three"), ["one", "two", "three"])
  assert.deepEqual(laid("one <br> two"), ["one", "two"])
})

test("an HTML block that holds no text takes no rows", () => {
  assert.deepEqual(laid("<!-- a note -->"), [])
  assert.deepEqual(laid("<hr>"), [])
})

test("a complete tag on its own line does not interrupt a paragraph", () => {
  assert.deepEqual(laid("text\n<span>\nmore"), ["text more"])
  assert.deepEqual(laid("text\n<div>x</div>"), ["text", "", "x"])
})

test("quoted angle brackets stay inside the tag and literal comparisons stay visible", () => {
  assert.deepEqual(laid('<a title="a>b">link</a>'), ["link"])
  assert.deepEqual(laid("<div>a < b > c</div>"), ["a < b > c"])
  assert.deepEqual(laid("x < y > z"), ["x < y > z"])
})

test("an HTML block keeps its Markdown characters literally", () => {
  assert.deepEqual(laid("<div>Use *this* and [a](https://x)</div>"), [
    "Use *this* and [a](https://x)",
  ])
})

test("adversarial tags and huge HTML blocks parse in linear time", () => {
  const markdown = createMarkdown(createStyles())
  const tagStart = performance.now()
  markdown.lines(`<custom ${" ".repeat(50_000)}x`, 40)
  const tag = performance.now() - tagStart
  assert.ok(tag < 2000, `malformed tag took ${Math.round(tag)}ms`)

  const blockStart = performance.now()
  markdown.lines(`<pre>\n${"\n".repeat(100_000)}</pre>`, 40)
  const block = performance.now() - blockStart
  assert.ok(block < 2000, `100k-line block took ${Math.round(block)}ms`)
})
