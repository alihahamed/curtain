'use client'

import { Fragment, useState, type ReactNode } from 'react'
import { Check, Copy } from 'lucide-react'

/*
 * A tokeniser rather than a highlighting library. The whole site shows two
 * shapes of code — one shell command and one layout snippet, both written by
 * us in lib/transitions.ts — so there is no grammar to get wrong and no
 * reason to ship one. Colours are IDE colours, named by role in globals.css
 * so both themes stay in step.
 */

/** Order matters: the first pattern to match a position wins. */
const TSX = [
  ['comment', /\/\/[^\n]*/y],
  ['string', /'[^']*'|"[^"]*"|`[^`]*`/y],
  ['keyword', /\b(?:import|export|default|function|return|from|const|let|new|await|async)\b/y],
  // A tag's name takes the tag colour when it is lowercase, the component
  // colour when it is capitalised — the same distinction JSX itself makes.
  ['tag', /(?<=<\/?)[a-z][\w.-]*/y],
  ['component', /\b[A-Z][\w$]*/y],
  ['attr', /\b[a-z][\w$]*(?=\s*=)/y],
  ['number', /\b\d+(?:\.\d+)?\b/y],
  ['punct', /[{}()[\];,.<>/=:]+/y],
  ['plain', /\s+|[^\s{}()[\];,.<>/=:'"`]+/y],
] as const

const BASH = [
  ['comment', /#[^\n]*/y],
  ['component', /^\s*(?:npx|npm|pnpm|bunx|bun|yarn|dlx)\b/y],
  ['string', /https?:\/\/\S+/y],
  ['keyword', /--?[\w-]+|@[\w.-]+/y],
  // Stop short of an @ so a pinned version colours as its own token.
  ['plain', /\s+|[^\s@]+/y],
] as const

type Rules = typeof TSX | typeof BASH

function tokenise(code: string, rules: Rules) {
  const out: { kind: string; text: string }[] = []
  let i = 0
  while (i < code.length) {
    let matched = false
    for (const [kind, re] of rules) {
      re.lastIndex = i
      const m = re.exec(code)
      if (!m || !m[0]) continue
      out.push({ kind, text: m[0] })
      i += m[0].length
      matched = true
      break
    }
    // Nothing claimed this character; take it as plain so we always advance.
    if (!matched) {
      out.push({ kind: 'plain', text: code[i] })
      i += 1
    }
  }
  return out
}

/**
 * Coloured a line at a time, so a line can be lit when the reader has changed
 * it. A lit line is keyed by the prop, so it flashes when it arrives and then
 * holds still while its value moves.
 */
function Highlighted({ code, lit, own }: { code: string; lit?: number[]; own?: number[] }): ReactNode {
  const rules = /^\s*(?:npx|npm|pnpm|bunx|bun|yarn)\b/.test(code) ? BASH : TSX
  return code.split('\n').map((line, i) => {
    const on = lit?.includes(i)
    return (
      <span key={on ? line.split('=')[0] : i} className={`code-line ${on ? 'code-line-lit' : ''} ${own && !own.includes(i) ? 'code-line-theirs' : ''}`}>
        {line
          ? tokenise(line, rules).map((t, n) => (
              <Fragment key={n}>
                {t.kind === 'plain' ? t.text : <span className={`tok-${t.kind}`}>{t.text}</span>}
              </Fragment>
            ))
          : '\n'}
      </span>
    )
  })
}

/** Copies, then shows a tick for a moment. With children it is a labelled button, without it is the icon. */
export function CopyButton({ text, label, children, className = '' }: { text: string; label: string; children?: ReactNode; className?: string }) {
  const [copied, setCopied] = useState(false)

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      return
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <button
      type="button"
      onClick={copy}
      aria-label={copied ? 'Copied' : label}
      className={`nav-control relative shrink-0 before:absolute before:-inset-1.5 before:content-[''] ${className}`}
    >
      {children}
      <span className="grid size-4 place-items-center [&>svg]:col-start-1 [&>svg]:row-start-1 [&>svg]:size-3.5" aria-hidden="true">
        <Copy className={`icon-swap ${copied ? 'icon-swap-out' : ''}`} />
        <Check className={`icon-swap text-brand ${copied ? '' : 'icon-swap-out'}`} />
      </span>
    </button>
  )
}

/** `lit` marks lines the reader has just changed; `own` the ones to add, with the rest of the file held back. */
export function CodeBlock({ code, label, lit, own }: { code: string; label?: string; lit?: number[]; own?: number[] }) {
  return (
    <div className="code-block overflow-hidden rounded-[14px] border border-border">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 py-1.5 pr-1.5 pl-3.5">
        <span className="truncate text-[12px] text-foreground/55">{label ?? 'code'}</span>
        <CopyButton text={code} label="Copy to clipboard" className="grid size-7 place-items-center rounded-[8px] text-foreground/55" />
      </div>
      <pre className="no-scrollbar overflow-x-auto py-3.5 text-[13px] leading-[1.75]">
        <code className="block w-max min-w-full">
          <Highlighted code={code} lit={lit} own={own} />
        </code>
      </pre>
    </div>
  )
}
