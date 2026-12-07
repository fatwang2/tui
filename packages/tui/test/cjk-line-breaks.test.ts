import assert from "node:assert/strict"
import { test } from "node:test"
import {
  createMarkdown,
  createStyles,
  createTestApp,
  type Frame,
  Textarea,
  wrap,
} from "../src/index.ts"

function laid(source: string, columns: number) {
  const markdown = createMarkdown(createStyles())
  return markdown.lines(source, columns).map((line) => line.map((span) => span.text).join(""))
}

const mixed = "讨论 Costco 估值：分析师和 PM 这次不再追问估值问题，而是更关注基本面分析。"

test("wrap fills each line with Chinese instead of breaking at the last space", () => {
  assert.deepEqual(wrap(mixed, 20), [
    "讨论 Costco 估值：分",
    "析师和 PM 这次不再追",
    "问估值问题，而是更关",
    "注基本面分析。",
  ])
})

test("wrap never starts a line with closing punctuation or ends one with an opening bracket", () => {
  assert.deepEqual(wrap("一二三，四五", 6), ["一二", "三，四", "五"])
  assert.deepEqual(wrap("一二「三四」", 6), ["一二", "「三", "四」"])
  assert.deepEqual(wrap("ab「三四」", 5), ["ab", "「三", "四」"])
})

test("wrap breaks between Japanese characters but keeps small kana and the long mark with theirs", () => {
  assert.deepEqual(wrap("ちょっとコーヒー", 6), ["ちょっ", "とコー", "ヒー"])
})

test("wrap keeps half-width small kana, the long vowel and sound marks with the character before", () => {
  assert.deepEqual(wrap("ﾃｽﾄｯｰ", 3), ["ﾃｽ", "ﾄｯｰ"])
  assert.deepEqual(wrap("ｱｲｳｴｫｶｰﾞ", 4), ["ｱｲｳ", "ｴｫ", "ｶｰﾞ"])
})

test("a no-break space or word joiner keeps Chinese text together", () => {
  assert.deepEqual(wrap("一二三\u00a0四五", 6), ["一二", "三\u00a0四", "五"])
  assert.deepEqual(wrap("一二三\u2060四五", 6), ["一二", "三\u2060四五"])
  assert.deepEqual(laid("一二三\u00a0四五", 6), ["一二", "三\u00a0四", "五"])
  assert.deepEqual(laid("一二三\u2060四五", 6), ["一二", "三\u2060四五"])
})

test("wrap keeps Latin words and Korean words whole", () => {
  assert.deepEqual(wrap("hello world", 8), ["hello", "world"])
  assert.deepEqual(wrap("안녕하세요 여러분", 10), ["안녕하세요", "여러분"])
})

test("markdown fills each row with Chinese, across styles too", () => {
  assert.deepEqual(laid(mixed, 20), [
    "讨论 Costco 估值：分",
    "析师和 PM 这次不再追",
    "问估值问题，而是更关",
    "注基本面分析。",
  ])
  assert.deepEqual(laid("- 估值**较高**。讨论认为", 12), ["• 估值较高。", "  讨论认为"])
})

test("markdown keeps closing punctuation off the start of a row", () => {
  assert.deepEqual(laid("一二三，四五", 6), ["一二", "三，四", "五"])
})

test("textarea wraps Chinese between characters", () => {
  const app = createTestApp({
    columns: 10,
    rows: 3,
    view: (frame: Frame) =>
      Textarea.Root(frame, { defaultValue: "讨论 Costco 估值较高" }, (root) =>
        Textarea.Field(root, frame.rect),
      ),
  })
  assert.deepEqual(
    app.screen().map((row) => row.trimEnd()),
    ["讨论", "Costco 估", "值较高"],
  )
})
