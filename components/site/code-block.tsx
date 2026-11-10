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

function Highlighted({ code }: { code: string }): ReactNode {
  const rules = /^\s*(?:npx|npm|pnpm|bunx|bun|yarn)\b/.test(code) ? BASH : TSX
  return tokenise(code, rules).map((t, n) => (
    <Fragment key={n}>
      {t.kind === 'plain' ? t.text : <span className={`tok-${t.kind}`}>{t.text}</span>}
    </Fragment>
  ))
}

export function CodeBlock({ code, label }: { code: string; label?: string }) {
  const [copied, setCopied] = useState(false)

  const copy = () => {
    navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }

  return (
    <div className="code-block overflow-hidden rounded-[14px] border border-border">
      <div className="flex items-center justify-between gap-3 border-b border-border/70 py-1.5 pr-1.5 pl-3.5">
        <span className="truncate text-[12px] text-foreground/45">{label ?? 'code'}</span>
        <button
          onClick={copy}
          aria-label={copied ? 'Copied' : 'Copy to clipboard'}
          className="nav-control grid size-7 shrink-0 place-items-center rounded-[8px] text-foreground/45"
        >
          {copied ? <Check className="size-3.5 text-brand" /> : <Copy className="size-3.5" />}
        </button>
      </div>
      <pre className="no-scrollbar overflow-x-auto px-3.5 py-3.5 text-[13px] leading-[1.75]">
        <code>
          <Highlighted code={code} />
        </code>
      </pre>
    </div>
  )
}
