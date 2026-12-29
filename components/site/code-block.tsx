'use client'

import { Braces, Check, CodeXml, Copy, Hash, SquareTerminal, type LucideIcon } from 'lucide-react'
import { Fragment, useState, type CSSProperties, type ReactNode } from 'react'

/*
 * A tokeniser rather than a highlighting library. The site shows a few short
 * shapes of code, all written by us, so there is no grammar to get wrong and no
 * reason to ship one. Colours are named by role in globals.css.
 */

/** In each, order matters: the first pattern to match a position wins. */
const LANGUAGES = {
  tsx: [
    ['comment', /\/\/[^\n]*/y],
    ['string', /'[^']*'|"[^"]*"|`[^`]*`/y],
    ['keyword', /\b(?:import|export|default|function|return|from|const|let|new|await|async)\b/y],
    // A tag's name is quiet when it is HTML and named when it is a component, as JSX has it.
    ['tag', /(?<=<\/?)[a-z][\w.-]*/y],
    // Elsewhere a capital is a component only where code would use one, or the words in a tag would be too.
    ['component', /(?<=<\/?)[A-Z][\w$]*|\b[A-Z][\w$]*(?=\s*[(){}=,;.])|\b[a-z][\w$]*(?=\()/y],
    ['attr', /\b[a-z][\w$-]*(?=\s*(?:=(?!>)|:))/y],
    ['number', /\b\d+(?:\.\d+)?\b/y],
    ['punct', /[{}()[\];,.<>/=:]+/y],
    ['plain', /\s+|[^\s{}()[\];,.<>/=:'"`]+/y],
  ],
  css: [
    ['comment', /\/\*.*?\*\//y],
    ['attr', /(?<=^\s+)[\w-]+(?=\s*:)/y],
    ['colour', /#[\da-f]{3,8}\b/iy],
    ['number', /\b\d+(?:\.\d+)?\w*/y],
    ['component', /^[^\s{}][^\s{]*/y],
    ['punct', /[{}();:,]+/y],
    ['plain', /\s+|[^\s{}();:,]+/y],
  ],
  json: [
    ['attr', /"[^"]*"(?=\s*:)/y],
    ['string', /"[^"]*"/y],
    ['punct', /[{}[\]:,]+/y],
    ['plain', /\s+|[^\s{}[\]:,"]+/y],
  ],
  terminal: [
    ['keyword', /^\s*(?:npx|npm|pnpm|bunx|bun|yarn|dlx)\b/y],
    ['component', /@[\w-]+\/[\w-]+|(?<=\s)@[\w-]+|https?:\/\/\S+/y],
    ['keyword', /--?[\w-]+/y],
    ['plain', /\s+|\S+/y],
  ],
} satisfies Record<string, [string, RegExp][]>

type Language = keyof typeof LANGUAGES
const ICONS: Record<Language, LucideIcon> = { tsx: CodeXml, css: Hash, json: Braces, terminal: SquareTerminal }

const languageOf = (label: string): Language =>
  label === 'terminal' ? 'terminal' : label.endsWith('.css') ? 'css' : label.endsWith('.json') ? 'json' : 'tsx'

function tokenise(code: string, rules: [string, RegExp][]) {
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
function Highlighted({ code, language, lit, own }: { code: string; language: Language; lit?: number[]; own?: number[] }): ReactNode {
  return code.split('\n').map((line, i) => {
    const on = lit?.includes(i)
    const state = on ? 'code-line-lit' : own ? (own.includes(i) ? 'code-line-own' : 'code-line-theirs') : language === 'terminal' ? 'code-line-prompt' : ''
    return (
      <span key={on ? line.split('=')[0] : i} className={`code-line ${state}`}>
        {line
          ? tokenise(line, LANGUAGES[language]).map((t, n) => (
              <Fragment key={n}>
                {t.kind === 'plain' ? (
                  t.text
                ) : (
                  <span className={`tok-${t.kind}`} style={t.kind === 'colour' ? ({ '--c': t.text } as CSSProperties) : undefined}>
                    {t.text}
                  </span>
                )}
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

/**
 * A file, or a command: what it is on the rim, and the code on the floor.
 * The same box as the install command, so the two sit together.
 * `lit` marks lines the reader has just changed; `own` the ones to add, with the rest of the file held back.
 */
export function CodeBlock({ code, label, lit, own }: { code: string; label: string; lit?: number[]; own?: number[] }) {
  const language = languageOf(label)
  const Icon = ICONS[language]
  const cut = label.lastIndexOf('/') + 1
  return (
    <figure className="code-block rounded-[14px] border border-border bg-background p-1.5">
      <figcaption className="flex h-9 items-center gap-2.5 pl-2.5 text-[13.5px]">
        <Icon className="size-4 shrink-0 text-foreground/45" aria-hidden="true" />
        <span className="truncate text-foreground/50">
          {label.slice(0, cut)}
          <span className="text-foreground/90">{label.slice(cut)}</span>
        </span>
        <CopyButton text={code} label={`Copy ${label}`} className="ml-auto grid size-9 place-items-center rounded-[8px] text-foreground/55 hover:text-foreground" />
      </figcaption>
      <div className="code-floor mt-1.5 overflow-hidden rounded-[8px]">
        <pre className="no-scrollbar overflow-x-auto py-3.5 text-[14px] leading-[1.8]">
          <code className="block w-max min-w-full">
            <Highlighted code={code} language={language} lit={lit} own={own} />
          </code>
        </pre>
      </div>
    </figure>
  )
}
