import assert from "node:assert/strict"
import { test } from "node:test"
import { createAgent } from "../src/agent/agent.ts"
import { Button, createTestApp, Dialog, Input, inset } from "../src/index.ts"

test("a dialog sees every key before its parts, and leaves unhandled keys to them", () => {
  const seen: string[] = []
  const typed: string[] = []
  const appKeys: string[] = []
  const app = createTestApp({
    columns: 24,
    rows: 6,
    view: (frame) => {
      Dialog.Root(
        frame,
        {
          id: "dialog",
          title: "Name",
          defaultOpen: true,
          keys: (key) => {
            seen.push(key.name === "char" ? key.text : key.name)
            return key.name === "char" && key.text === "y"
          },
        },
        (root) =>
          Dialog.Content(root, frame.rect, (content) => {
            Input.Root(
              content.frame,
              { id: "name", onValueChange: (value) => typed.push(value) },
              (input) => Input.Field(input, inset(content.rect, [1, 1])),
            )
          }),
      )
    },
    keys: (key) => {
      appKeys.push(key.name === "char" ? key.text : key.name)
      return true
    },
  })
  assert.equal(app.focused(), "name/field")
  app.press("x")
  assert.deepEqual(typed, ["x"], "the input took the key the dialog left")
  app.press("y")
  assert.deepEqual(typed, ["x"], "the dialog took the key before the input")
  assert.deepEqual(seen, ["x", "y"])
  assert.deepEqual(appKeys, [], "nothing reaches the app through an open dialog")
})

test("Escape closes a dialog its keys left alone, and not one they handled", () => {
  const reasons: string[] = []
  let open = true
  let takesEscape = false
  const app = createTestApp({
    columns: 20,
    rows: 5,
    view: (frame) => {
      Dialog.Root(
        frame,
        {
          id: "confirm",
          open,
          onOpenChange: (next, details) => {
            open = next
            reasons.push(details.reason)
          },
          keys: (key) => takesEscape && key.name === "escape",
        },
        (root) => Dialog.Content(root, frame.rect),
      )
    },
  })
  app.press("escape")
  assert.deepEqual(reasons, ["escape-key"])
  open = true
  app.frame.redraw()
  app.settle()
  takesEscape = true
  app.press("escape")
  assert.deepEqual(reasons, ["escape-key"], "the keys handler kept it open")
  takesEscape = false
  app.press("escape")
  assert.deepEqual(reasons, ["escape-key", "escape-key"])
})

test("Tab still moves the focus inside the dialog when its keys leave Tab alone", () => {
  const seen: string[] = []
  const app = createTestApp({
    columns: 20,
    rows: 4,
    view: (frame) => {
      Dialog.Root(
        frame,
        {
          id: "dialog",
          defaultOpen: true,
          keys: (key) => {
            seen.push(key.name)
            return false
          },
        },
        (root) =>
          Dialog.Content(root, frame.rect, (content) => {
            const first = { ...content.rect, rows: 1 }
            const second = { ...first, y: first.y + 1 }
            Button.Root(content.frame, { id: "first" }, (button) => Button.Content(button, first))
            Button.Root(content.frame, { id: "second" }, (button) => Button.Content(button, second))
          }),
      )
    },
  })
  assert.equal(app.focused(), "first/content")
  app.press("tab")
  assert.equal(app.focused(), "second/content")
  assert.deepEqual(seen, ["tab"])
})

test("an agent presses a key into an open dialog the same way, and its actions still run", () => {
  const seen: string[] = []
  const app = createTestApp({
    columns: 20,
    rows: 4,
    view: (frame) =>
      Dialog.Root(
        frame,
        {
          id: "confirm",
          label: "Confirm",
          defaultOpen: true,
          keys: (key) => {
            seen.push(key.name)
            return key.name === "enter"
          },
        },
        (root) => Dialog.Content(root, frame.rect),
      ),
  })
  const agent = createAgent(app)
  const pressed = agent.act({ steps: [{ ref: "", action: "press", args: ["enter"] }] })
  assert.equal(pressed.ok, true, pressed.error)
  assert.deepEqual(seen, ["enter"])
  const closed = agent.act({ steps: [{ ref: "confirm", action: "close", args: [] }] })
  assert.equal(closed.ok, true, closed.error)
  assert.deepEqual(closed.changes, [{ ref: "confirm", key: "open", value: false }])
})
