import { spawn } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join, relative } from "node:path"
import { exampleFile } from "./examples.ts"
import { copyExamples, examplesDirectory } from "./files.ts"

/**
 * Runs one example in a child process, in the terminal it is called from, and resolves with its
 * exit code. The examples are copied outside the package first, so Node.js can run their
 * TypeScript, and their library imports point at the running package.
 * @internal
 */
async function runExample(name: string) {
  const examples = examplesDirectory()
  if (!examples) {
    throw new Error("cannot find the examples")
  }
  const file = exampleFile(examples, name)
  if (!file || !existsSync(file)) {
    throw new Error(`no example named "${name}"`)
  }
  const directory = await mkdtemp(join(tmpdir(), "tui-example-"))
  try {
    await copyExamples(examples, directory)
    const child = spawn(process.execPath, [join(directory, relative(examples, file))], {
      stdio: "inherit",
    })
    return await new Promise<number>((resolve, reject) => {
      child.on("error", reject)
      child.on("exit", (code, signal) => resolve(code ?? (signal ? 1 : 0)))
    })
  } finally {
    await rm(directory, { recursive: true, force: true })
  }
}

export { runExample }
