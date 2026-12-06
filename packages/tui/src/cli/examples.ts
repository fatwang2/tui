import { readdirSync } from "node:fs"
import { join } from "node:path"

/**
 * One line about each example in the repository's `examples` directory, keyed by its file name
 * without `.ts`. A file with no line here is still listed.
 * @internal
 */
const lines: Record<string, string> = {
  "agent-chat": "A coding agent's chat: tools that run, and an answer that streams in as Markdown.",
  agent: "A list app that agents can read and act on through MCP.",
  assistant: "A chat that asks a question and streams a Markdown answer.",
  chat: "A textarea that grows with its text, and a Markdown transcript that follows the newest lines.",
  components: "A Listbox, Tabs, an Input, a Table, and a Dialog on one screen.",
  dashboard: "A live dashboard, every pixel drawn again each frame.",
  deploy: "An inline command: a list, checkboxes, an input, then steps with their timings.",
  desktop: "Four overlapping windows, dragged by their title bars.",
  driven: "A file picker, and an agent using it through snapshot and act.",
  earth: "A lit Earth with clouds, city lights, and requests between cities.",
  ember: "A cave shooter in pixel art: sprites, a tilemap, a camera, collision, and a fixed step.",
  events: "Every key with its modifiers, pastes, clicks, and the wheel.",
  finder: "A palette over 12,480 files and commands, searched on every key.",
  fireworks: "Fireworks over a bay at night, with a skyline and its reflection in the water.",
  fluid: "A fluid simulation that carries colored ink, stirred by the pointer.",
  glide:
    "Springs and transitions: a gliding highlight, a sliding panel, counting numbers, and moving rows.",
  globe: "A globe in braille dots, with requests arcing between cities.",
  graph: "A monorepo's packages as a graph on springs.",
  hello: "A chat with an input at the bottom and a log that stays at its newest line.",
  image: "A Mandelbrot image from a pixel buffer.",
  ink: "A fluid simulation that carries ink over paper.",
  keys: "The terminal and cells without runApp: a box, a line being typed, and every key that arrives.",
  koi: "A pond seen from above. Click to drop food and the fish swim to it.",
  layout: "Every rect on the screen from split, inset, and center, sized as it flows each frame.",
  logs: "A live request log in columns, filtered as you type.",
  markdown: "A message that streams in as Markdown: a heading, lists, a code block, and a table.",
  maze: "A first-person walk through a hall of light, raycast and shaded per pixel.",
  million: "A million-line log that adds lines and filters while you type.",
  motion: "Balls on a canvas, a chart, a meter, a sparkline, and movement while keys are held.",
  picker:
    "An input that filters a list, tabs, a scroll log, a dialog that adds an item, and an agent server.",
  prompt: "Text, select, confirm, and spinner prompts, then their answers.",
  prompts: "Text, select, and confirm prompts, then spinners and progress bars, below the cursor.",
  radar: "A weather radar with a storm, a sweeping beam, lightning, and wind barbs.",
  regions:
    "A deployment reaching six regions as arcs over a lit globe, with each region's latency.",
  rendering: "The whole screen drawn again every frame, with each changed cell lit and counted.",
  ridgeline: "Latency histograms as ridges of braille dots that move back as new ones arrive.",
  rollout: "A rolling deploy across nine nodes, drawn as blocks seen from above.",
  runner: "A run down a server aisle, steered with Left and Right.",
  shader: "A ray marched torus, a tunnel, and a plasma, at a frame rate.",
  shooter:
    "A first-person shooter, raycast per pixel. Walk with W, turn with A and D, fire with Space.",
  table: "A table of runs, with a row picked and a value copied to the clipboard.",
  trace:
    "A request's trace as spans on a timeline. The wheel zooms, a drag pans, and hovering names a span.",
  unicode:
    "Wide characters, emoji sequences, flags, keycaps, and combining marks, one cluster to a cell.",
}

/** An example, as the launcher and `init` list it. @internal */
interface ExampleInfo {
  /** The file's name without `.ts`, and what `npx tui <name>` takes. */
  name: string
  /** The name in a list: `hello` is `Hello`, `agent-chat` is `Agent chat`. */
  title: string
  /** One line about what it shows. */
  description: string
}

/** @internal */
function titleOf(name: string) {
  const words = name.replace(/-/g, " ")
  return words.charAt(0).toUpperCase() + words.slice(1)
}

/** @internal */
function describe(name: string): ExampleInfo {
  return {
    name,
    title: titleOf(name),
    description: lines[name] ?? "",
  }
}

/** The examples in a directory, in name order, with a line about each. @internal */
function listExamples(directory: string) {
  const entries = readdirSync(directory, { withFileTypes: true })
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".ts"))
    .map((entry) => describe(entry.name.slice(0, -3)))
    .toSorted((a, b) => a.name.localeCompare(b.name))
}

/** The example's file in a directory, or null when the name isn't one of its files. @internal */
function exampleFile(directory: string, name: string) {
  const trimmed = name.endsWith(".ts") ? name.slice(0, -3) : name
  return /^[a-z0-9][a-z0-9-]*$/i.test(trimmed) ? join(directory, `${trimmed}.ts`) : null
}

export { describe, exampleFile, type ExampleInfo, listExamples, titleOf }
