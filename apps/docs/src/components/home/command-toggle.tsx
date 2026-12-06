"use client"

import { useState } from "react"
import { CopyIcon } from "./command"

const options = [
  { label: "Install", command: "npm install tui" },
  { label: "Skill", command: "npx skills add vercel-labs/tui" },
] as const

type Label = (typeof options)[number]["label"]

/** The install and skill commands in one box: switch between them, then copy the shown one. */
export function CommandToggle() {
  const [picked, setPicked] = useState<Label>("Install")
  const active = options.find((option) => option.label === picked) ?? options[0]

  return (
    <div className="flex flex-col items-start gap-2">
      <div
        aria-label="Command type"
        className="flex items-center rounded-full border border-gray-alpha-400 bg-background-100 p-1"
        role="radiogroup"
      >
        {options.map((option) => {
          const checked = picked === option.label
          return (
            <label className="cursor-pointer" key={option.label}>
              <input
                checked={checked}
                className="peer sr-only"
                name="install-command"
                onChange={() => setPicked(option.label)}
                type="radio"
                value={option.label}
              />
              <span
                className={`flex h-8 items-center rounded-full px-3 text-[13px] font-medium transition-colors peer-focus-visible:shadow-[var(--ds-focus-ring)] ${
                  checked
                    ? "bg-gray-1000 text-background-100"
                    : "text-gray-900 hover:bg-gray-alpha-100 hover:text-gray-1000"
                }`}
              >
                {option.label}
              </span>
            </label>
          )
        })}
      </div>
      <div className="flex h-10 max-w-full items-center gap-2 rounded-full border border-gray-alpha-400 bg-background-100 pr-3 pl-4 font-mono text-xs sm:gap-3 sm:pr-4 sm:pl-5 sm:text-sm">
        <span aria-hidden="true" className="text-gray-900">
          $
        </span>
        <span className="grid">
          {options.map((option) => (
            <code
              aria-hidden={picked === option.label ? undefined : true}
              className={`col-start-1 row-start-1 whitespace-nowrap ${
                picked === option.label ? "" : "invisible"
              }`}
              key={option.label}
            >
              {option.command}
            </code>
          ))}
        </span>
        <CopyButton command={active.command} />
      </div>
    </div>
  )
}

function CopyButton({ command }: { command: string }) {
  const [copied, setCopied] = useState<string | null>(null)
  const isCopied = copied === command

  return (
    <button
      aria-label="Copy command"
      className="flex size-8 shrink-0 items-center justify-center rounded-full text-gray-900 transition-colors hover:bg-gray-alpha-200 hover:text-gray-1000 focus-visible:shadow-[var(--ds-focus-ring)]"
      onClick={() => {
        navigator.clipboard
          .writeText(command)
          .then(() => {
            setCopied(command)
            setTimeout(() => setCopied((current) => (current === command ? null : current)), 1500)
          })
          .catch(() => undefined)
      }}
      title={isCopied ? "Copied" : "Copy command"}
      type="button"
    >
      <CopyIcon copied={isCopied} />
      <span aria-live="polite" className="sr-only">
        {isCopied ? "Copied" : ""}
      </span>
    </button>
  )
}
