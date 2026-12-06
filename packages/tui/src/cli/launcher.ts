import { type Frame, type Key, Listbox, matchesShortcut, runApp, text } from "../index.ts"
import type { ExampleInfo } from "./examples.ts"
import { runExample } from "./run.ts"

/** A launcher's state after a frame: undefined while it runs, null when it quits, or a name. @internal */
interface Launcher {
  view: (frame: Frame) => void
  keys: (key: Key, frame: Frame) => boolean
  result: () => string | null | undefined
}

/**
 * The example picker: a list with a line about each, drawn with tui itself. Enter picks one,
 * Escape, `q` or Ctrl+C quits.
 * @internal
 */
function createLauncher(
  examples: readonly ExampleInfo[],
  onDone?: (name: string | null) => void,
): Launcher {
  const items = examples.map((example) => ({
    value: example.name,
    label: example.description ? `${example.title}  ${example.description}` : example.title,
  }))
  let result: string | null | undefined
  function finish(name: string | null) {
    if (result !== undefined) {
      return
    }
    result = name
    onDone?.(name)
  }
  return {
    view(frame) {
      const { columns, rows } = frame.rect
      text(frame, 1, 0, "tui", frame.theme.primary)
      text(frame, 1, 1, "Choose an example. Enter runs it, q quits.", frame.theme.muted)
      if (rows < 5) {
        return
      }
      Listbox.Root(
        frame,
        {
          id: "examples",
          label: "Examples",
          items,
          activation: "manual",
          onValueChange: (value) => finish(value),
        },
        (root) => Listbox.Content(root, { x: 0, y: 3, columns, rows: rows - 4 }),
      )
    },
    keys(key) {
      if (
        matchesShortcut(key, "q") ||
        matchesShortcut(key, "escape") ||
        matchesShortcut(key, "ctrl+c")
      ) {
        finish(null)
        return true
      }
      return false
    },
    result: () => result,
  }
}

/** Runs the launcher until an example is picked or it quits. @internal */
function startLauncher(examples: readonly ExampleInfo[]) {
  return new Promise<string | null>((resolve) => {
    let app: ReturnType<typeof runApp> | null = null
    const launcher = createLauncher(examples, (name) => {
      resolve(name)
      app?.stop()
    })
    app = runApp({ view: launcher.view, keys: launcher.keys })
  })
}

/**
 * Shows the launcher, runs what it picked, and shows it again when the example quits. Returns
 * when the launcher quits.
 * @internal
 */
async function runLauncher(
  examples: readonly ExampleInfo[],
  mount: (examples: readonly ExampleInfo[]) => Promise<string | null> = startLauncher,
  run: (name: string) => Promise<unknown> = runExample,
) {
  for (;;) {
    // One example at a time: the next launcher waits for the one before it to quit.
    // oxlint-disable-next-line no-await-in-loop
    const name = await mount(examples)
    if (name === null) {
      return
    }
    // oxlint-disable-next-line no-await-in-loop
    await run(name)
  }
}

export { createLauncher, type Launcher, runLauncher, startLauncher }
