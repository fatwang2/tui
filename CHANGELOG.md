# Changelog

## 0.3.0

<!-- release:start -->

### New Features

- **Command line**: the package ships a `tui` command. `npx tui` lists the examples and runs the one you choose, `npx tui <example>` runs one directly, and `npx tui init [directory]` writes `app.ts` and `package.json` for a new project. `--example <name>` starts the project from one of the examples.
- **Agent skill**: `npx skills add vercel-labs/tui` installs a skill for coding agents that covers the app model, components, input, layout, prompts, the agent server, and builds. The skill's TypeScript examples are type-checked with the rest of the repository.
- **Components**: `Tree` draws nested nodes with controlled expanded and selected state, keyboard, typeahead, and mouse input, and `flattenTree` returns the visible rows. `Button`, `RadioGroup`, `Switch`, `Slider`, and `Select` add controlled and uncontrolled state, disabled handling, keyboard and mouse input, and agent actions; `Select` opens its list below the field inside its own rect.
- **Focus**: `app.focus(id)` and `frame.focus(id)` move the focus to a component or part by id, `app.focused()` returns the focused part, and `autoFocus` asks for the focus when the component is drawn. `tabIndex` sets the Tab order, a negative value keeps a part out of it, and `acceptsTab` lets a part insert a tab instead of moving the focus. `onFocus` and `onBlur` report each change with its reason, and closing a dialog restores the focus it saved. An agent's focus step checks the new part before its callbacks run, so a denied part's `onFocus` never fires.
- **Layout**: `split` takes `{ cells, percent, grow, min, max }` parts alongside plain number arrays, with gaps and limits; `grow` shares and percentages that add up to 100 fill the remaining space. Number-only splits return the same rects as before. `align` returns a rect at the start, center, or end of another and clips sizes larger than its parent.
- **Input**: the wheel scrolls the nearest scrollable part under the pointer, a `ScrollArea`, `Listbox`, `Table`, or `Tree`, and leaves the highlight and selection where they are; at an end, the report bubbles to the scrollable part around it. A report scrolls three rows by default, and `wheelRows` sets another count on the app or a `ScrollArea`. `wheelAsArrows` turns the wheel into the arrow keys for a component, or for every part when set on the app. Home, End, the page keys, and the arrows bring the highlight back into view.
- **Keybindings**: `createKeymap` collects named actions with scopes, `when` conditions, and help entries, and `drawHelp` draws the active bindings as a single line cut to its rect.
- **Docs site**: the homepage toggles between `npm install tui` and `npx skills add vercel-labs/tui` in one command box, and the installation and quick start pages lead with `npx tui init`.

### Improvements

- **Agents**: in a snapshot's screen text, the cells a secret part draws read as `#` and the cells a hidden part draws are blank, so a snapshot never shows their text. A secret component's state values still read `[redacted]`, a hidden component stays unlisted, and the app's own screen is unchanged.
- **Builds**: tui builds with scriptc 0.5.1, and CI builds every example and the `index`, `agent`, and `prompt` entry points with `scriptc build --strict`.

<!-- release:end -->

## 0.2.1

### Fixes

- **Apps**: the app object from `runApp` has `done()`, a promise that settles with the app's exit code when it stops: `0` for `stop()`, the code given to `exit()`, or `130` for an unhandled Ctrl+C. Awaiting it lets an unhandled Ctrl+C stop the app and return control to the caller instead of exiting the process.
- **Input**: a bracketed paste whose end marker is split across reads now ends correctly, so keys typed after the paste are not read as pasted text.
- **Markdown**: quotes and lists nest up to 16 levels. Deeper input is laid out as text instead of exhausting the stack.
- **Testing**: `press("space")` sends the key a terminal sends for Space: `name: "char"`, `text: " "`, and `base: "space"`.
- **Text**: `wrap("")` returns no lines. Text made only of line breaks keeps its empty lines.
- **Textarea**: typing at the start of text that begins with a line break inserts the character before it.

### Contributors

- @gerardbalaoro
- @dev-dami
- @aloki-alok

## 0.2.0

The first release of tui, a TypeScript library for fast terminal apps that compile to native executables with scriptc. tui is experimental, and its API will change before 1.0.

### New Features

- **Apps**: `runApp` runs an app from a `view` function that draws the whole screen from your state. tui handles keys, paste, the mouse, Unicode widths, and screen diffing.
- **Components**: `Listbox`, `CheckboxGroup`, `Tabs`, `Table`, `Input`, `Textarea`, `Dialog`, and `ScrollArea`, drawn every frame from your state. `definePrimitive` builds your own on the same state, focus, and change contract.
- **Native executables**: the same file runs on Node.js 24 or later and compiles with scriptc to one native executable that starts in about 2 ms, up to 80x faster to the first frame than Node.js, in about 20x less memory.
- **Agents and tests**: `tui/agent` is an MCP server that lets an agent read and act on a running app with `snapshot` and `act`. `createTestApp` runs an app with no terminal, so a test presses keys, types, clicks, and reads the screen back.
- **Prompts**: `tui/prompt` asks text, select, multiselect, confirm, spinner, and progress questions below the cursor.
- **Drawing**: Markdown laid out to a width, canvases, braille dots, shaders, charts, images, meters, and sparklines, with `split`, `inset`, and `center` for layout.
- **Motion and long lists**: springs, transitions, and easings over the next frames, and `createFilter` for matching lines in a long list.
- **Text**: `widthOf`, `wrap`, and `truncate` with Unicode 17 widths.
