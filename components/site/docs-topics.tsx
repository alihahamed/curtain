import { Plus } from 'lucide-react'
import Link from 'next/link'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import type { ReactNode } from 'react'
import { CodeBlock } from '@/components/site/code-block'
import { InstallCommand } from '@/components/site/install-command'
import { Thumb } from '@/components/site/thumb'
import { thumbs } from '@/lib/thumbs'
import { SITE, transitions, type TransitionMeta } from '@/lib/transitions'
import { weights } from '@/lib/weights'

/** The words of the docs, a component for each topic in lib/docs.ts. Every claim here has been run, and every sample works as pasted. */

const REPO = 'https://github.com/alihahamed/curtain'

const Text = ({ children }: { children: ReactNode }) => <div className="space-y-5 text-[17px] leading-[1.65] text-foreground/70 text-pretty">{children}</div>
const H = ({ id, children }: { id?: string; children: ReactNode }) => (
  <h2 id={id} className="scroll-mt-28 pt-9 font-heading text-[27px] leading-tight font-semibold tracking-[-0.02em] text-foreground text-balance">
    {children}
  </h2>
)
const C = ({ children }: { children: ReactNode }) => (
  <code className="rounded-[6px] bg-foreground/[0.08] px-1.5 py-0.5 text-[0.92em] text-foreground [overflow-wrap:anywhere]">{children}</code>
)
const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">
    {children}
  </Link>
)
const B = ({ children }: { children: ReactNode }) => <span className="text-foreground">{children}</span>
const List = ({ children }: { children: ReactNode }) => <ul className="list-disc space-y-2.5 pl-5 marker:text-foreground/35">{children}</ul>

/** Every shipped transition, in the gallery's order. */
const shipped = Object.keys(thumbs).map((slug) => transitions.find((t) => t.slug === slug)!)
const native = shipped.filter((t) => t.dependencies.length === 0)
const overlay = shipped.filter((t) => t.dependencies.length > 0)

/** The props that are settings; children is just the page. */
const own = (t: TransitionMeta) => t.props.filter((p) => p.name !== 'children')
const counts = shipped.map((t) => own(t).length)

/** A transition playing, wider than the words. */
const Film = ({ slug }: { slug: string }) => (
  <div className="relative my-9 aspect-[8/5] overflow-hidden rounded-[16px] border border-border bg-background lg:-mx-14">
    <Thumb slug={slug} wide />
  </div>
)

function Row({ children }: { children: ReactNode }) {
  return <div className="divide-y divide-border border-y border-border">{children}</div>
}

function Gallery({ of }: { of: TransitionMeta[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-3 gap-y-5 pt-2 sm:grid-cols-3 lg:-mx-14">
      {of.map((t) => (
        <li key={t.slug}>
          <Link href={`/transitions/${t.slug}`} className="block">
            <span className="card relative block aspect-[8/5] overflow-hidden rounded-[12px] border border-border bg-background">
              <Thumb slug={t.slug} />
            </span>
            <span className="mt-2 flex items-baseline justify-between gap-2 px-1 text-[15px] text-foreground">
              {t.name}
              <span className="text-[14px] text-foreground/50 tabular-nums">{weights[t.slug]} KB</span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}

function Introduction() {
  return (
    <Text>
      <p>
        Curtain is a set of {shipped.length} page transitions. Each one is a component you add with the shadcn CLI and wrap around your
        layout. After that, clicking a link folds the page up, tears it in half or files it away before the next one arrives.
      </p>
      <Film slug="folder" />
      <p>
        The code is copied into your project, so you can open it and change it. There is no Curtain package to keep up to date.
      </p>
      <p>
        If you only want it working, <A href="/docs/install">Install</A> and <A href="/docs/use">Use it</A> are all you need. It takes one
        command and one line in your layout.
      </p>
      <H>What you get</H>
      <List>
        <li>
          {native.length} transitions that run on the browser&rsquo;s own View Transitions and add 1 to 2.5 KB, and {overlay.length} drawn
          with GSAP. <A href="/docs/pick">Pick one</A> shows them all.
        </li>
        <li>
          Between {Math.min(...counts)} and {Math.max(...counts)} props on each, for timing, shape and colour. You can turn them on the
          transition&rsquo;s page and copy the result.
        </li>
        <li>Reduced motion, keyboard clicks, new tabs and older browsers handled for you.</li>
      </List>
      <H>Why I made it</H>
      <p>
        I&rsquo;m Ali. I like the small stuff in interfaces, like a button that gives a little when you press it, or a menu that unrolls
        when you open it. Page changes are where most sites stop trying. The old page vanishes, the new one pops in, and for that moment
        the site stops feeling like one piece.
      </p>
      <p>
        I wanted those moments to look designed, and I didn&rsquo;t want another set of fades. So I built the transitions I wanted for my
        own projects, and kept going until there were enough to share.
      </p>
      <H>License</H>
      <p>
        Curtain is <A href={`${REPO}/blob/main/LICENSE`}>MIT licensed</A>. Use it in personal and paid work, and change what you want. Keep
        the copyright notice with the code if you pass it on.
      </p>
      <p>
        Some transitions were inspired by other people&rsquo;s sites and rebuilt from scratch. Those are credited, with a link, on their own
        pages and at the top of their files.
      </p>
    </Text>
  )
}

function Install() {
  return (
    <Text>
      <p>
        You need a Next.js app that uses the App Router and has shadcn set up. If there is no <C>components.json</C> in your project yet,
        run this first:
      </p>
      <CodeBlock label="terminal" code="npx shadcn@latest init" />
      <p>Then add a transition. This one is Steps.</p>
      <InstallCommand slug="steps" className="max-w-none" />
      <H>What lands in your project</H>
      <p>Three files, in your components folder:</p>
      <List>
        <li>
          <C>steps.tsx</C> is the transition.
        </li>
        <li>
          <C>view-transition-core.tsx</C> catches the clicks and runs it. The transitions that use GSAP come with <C>transition-core.tsx</C>.
        </li>
        <li>
          <C>transitions.css</C> has the styles for every transition, so it is the same file whichever one you add.
        </li>
      </List>
      <p>
        Those that use GSAP also install <C>gsap</C> and <C>next-transition-router</C>, and Tear installs <C>three</C>. The rest install
        nothing.
      </p>
      <H>Shorter names</H>
      <p>
        Add Curtain to <C>components.json</C> and you can leave the address out from then on.
      </p>
      <CodeBlock label="components.json" code={`{\n  "registries": {\n    "@curtain": "${SITE}/r/{name}.json"\n  }\n}`} />
      <CodeBlock label="terminal" code={`npx shadcn@latest add @curtain/folder\nnpx shadcn@latest search @curtain`} />
      <H>Adding a second one</H>
      <p>
        Run the same command with another name. If you have edited <C>transitions.css</C>, shadcn asks whether to overwrite it. Say yes to
        get the latest styles, and keep your own colours <A href="/docs/colours">somewhere safer</A>.
      </p>
      <H>Without the CLI</H>
      <p>
        Copy the three files from <A href={`${REPO}/tree/main/registry/transitions`}>the registry folder on GitHub</A> into{' '}
        <C>components</C>. For a transition that uses GSAP, install what it runs on:
      </p>
      <CodeBlock label="terminal" code="npm install gsap next-transition-router" />
    </Text>
  )
}

function Use() {
  return (
    <Text>
      <p>Import the transition into your root layout and put it around the children. The layout can stay a server component.</p>
      <CodeBlock
        label="app/layout.tsx"
        own={[0, 6]}
        code={`import { StepsTransition } from '@/components/steps'

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <StepsTransition>{children}</StepsTransition>
      </body>
    </html>
  )
}`}
      />
      <p>
        Clicking a <C>Link</C> or a plain <C>a</C> tag to another page of your site now plays it. You don&rsquo;t change the links.
      </p>
      <Film slug="steps" />
      <H>Change how it plays</H>
      <p>Options are props. This makes six wide stairs that rise from the bottom, at one and a half times the speed:</p>
      <CodeBlock label="app/layout.tsx" code={`<StepsTransition steps={6} from="bottom" speed={1.5}>\n  {children}\n</StepsTransition>`} />
      <p>
        Every transition has <C>speed</C>. The rest are different for each one and are listed under <A href="/docs/options">Options</A>. It
        is quicker to find what you like on <A href="/transitions/steps">the transition&rsquo;s own page</A>, where the props are sliders and
        the code updates as you move them.
      </p>
      <H>One at a time</H>
      <p>Add as many as you like to the project, but wrap the layout in one. To switch, change the import and the tag.</p>
    </Text>
  )
}

function Pick() {
  return (
    <Text>
      <p>
        <B>Native</B> transitions use the View Transitions API that is built into the browser. <B>Overlay</B> transitions draw something over
        the page with GSAP.
      </p>
      <p>
        For a portfolio or a launch page, pick whichever you like the look of. In an app people click through all day, use a native one and
        keep it short.
      </p>
      <H>Native</H>
      <p>
        The next page starts loading on the click, both pages are on screen together, and there are no packages to install. Older browsers
        skip the animation.
      </p>
      <Gallery of={native} />
      <H>Overlay</H>
      <p>
        These cover the page, change it underneath, then uncover it. They can do more and they play in older browsers. The next page is only
        asked for once the old one is covered, which takes between half a second and 1.6 seconds.
      </p>
      <Gallery of={overlay} />
      <p className="pt-2">
        Sizes are the JavaScript each one adds, gzipped. The shared stylesheet is another 3.5 KB. GSAP is 27 KB of every overlay transition,
        so on a site that already uses it they cost 5 to 9 KB, and Tear 140.
      </p>
    </Text>
  )
}

function Options() {
  return (
    <Text>
      <p>
        Pass any of these to the component you wrapped your layout in. All of them are optional. Times are in seconds, and <C>speed</C>{' '}
        divides the whole run, so 2 is twice as fast.
      </p>
      <p>
        To see what one does, open the transition and move its slider. The code there updates with it, ready to copy.
      </p>
      <Row>
        {shipped.map((t) => (
          <details key={t.slug} className="fold">
            <summary className="flex min-h-16 items-center gap-4 text-foreground">
              <span className="font-heading text-[21px] font-semibold tracking-[-0.01em]">{t.name}</span>
              <span className="ml-auto text-[14px] text-foreground/50 tabular-nums">{own(t).length} props</span>
              <Plus aria-hidden="true" className="fold-mark size-4 shrink-0 text-foreground/50" />
            </summary>
            <dl className="space-y-6 pb-8">
              {own(t).map((p) => (
                <div key={p.name}>
                  <dt className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <C>{p.name}</C>
                    <span className="text-[14px] text-foreground/50 [overflow-wrap:anywhere]">
                      {p.type.replaceAll('"', '').replaceAll(' | ', ', ')}
                      {p.def !== '—' && <>. Default {p.def.replaceAll('"', '')}</>}
                    </span>
                  </dt>
                  <dd className="mt-1.5 text-[15.5px] leading-[1.6]">{p.description}</dd>
                </div>
              ))}
              <p>
                <A href={`/transitions/${t.slug}`}>Try them on {t.name}</A>
              </p>
            </dl>
          </details>
        ))}
      </Row>
    </Text>
  )
}

/** The variables a transition takes its colours from, read out of the stylesheet itself. Concertina's start with cc. */
const css = readFileSync(join(process.cwd(), 'registry/transitions/transitions.css'), 'utf8')
const variables = (slug: string) => {
  const prefix = slug === 'concertina' ? 'cc' : slug
  return [...new Set(css.match(new RegExp(`--${prefix}-[a-z0-9-]+(?=\\s*:\\s*(?:#|rgb|oklch|hsl))`, 'g')))]
}

function Colours() {
  const coloured = shipped.filter((t) => t.slug !== 'riser' && variables(t.slug).length > 0)
  return (
    <Text>
      <p>
        Most transitions with a colour have a <C>palette</C> prop with a few sets to choose from. In Tear it is called <C>paper</C>, and in
        Spaces <C>backdrop</C>.
      </p>
      <CodeBlock label="app/layout.tsx" code={`<FolderTransition palette="blueprint">{children}</FolderTransition>`} />
      <Film slug="bands" />
      <H>Your own colours</H>
      <p>
        Set the palette to <C>custom</C>, then give the variables a value in your global stylesheet. Crayon has no palettes, so there you
        only need the variables.
      </p>
      <CodeBlock label="app/layout.tsx" code={`<FolderTransition palette="custom">{children}</FolderTransition>`} />
      <CodeBlock label="app/globals.css" code={`html:root {\n  --folder-desk: #20304a;\n  --folder-next: #ffd9a0;\n}`} />
      <p>
        Write <C>html:root</C> and not just <C>:root</C>, so yours win whichever stylesheet loads first. You can edit <C>transitions.css</C>{' '}
        too, but adding another transition may replace that file, and your changes would go with it.
      </p>
      <H>Every palette and variable</H>
      <Row>
        {coloured.map((t) => (
          <div key={t.slug} className="py-6">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
              <h3 className="w-full font-heading sm:w-28 text-[19px] font-semibold tracking-[-0.01em] text-foreground">{t.name}</h3>
              {t.swatches?.map((s) => (
                <span key={s.name} className="flex items-center gap-2 text-[15px]">
                  <span aria-hidden="true" className="size-5 rounded-full border border-foreground/15" style={{ background: `linear-gradient(90deg, ${s.from} 50%, ${s.to} 50%)` }} />
                  {s.name}
                </span>
              ))}
            </div>
            <p className="mt-4 flex flex-wrap gap-1.5 text-[14px]">
              {variables(t.slug).map((v) => (
                <C key={v}>{v}</C>
              ))}
            </p>
          </div>
        ))}
      </Row>
    </Text>
  )
}

function Write() {
  return (
    <Text>
      <p>
        <C>createTransition</C> gives you an element that covers the screen and calls you twice: once to cover the page, once to uncover the
        next one. Call <C>done</C> when each part ends.
      </p>
      <p>This is a complete one, a block of colour that wipes upwards:</p>
      <CodeBlock
        label="components/wipe.tsx"
        code={`'use client'

import gsap from 'gsap'
import { createTransition } from './transition-core'
import './transitions.css'

export const WipeTransition = createTransition({
  // Your props, and their values when nobody sets them.
  defaults: { color: '#ff0055', speed: 1 },

  // What covers the page. It waits just below the screen.
  overlay: ({ color }) => (
    <div style={{ position: 'absolute', inset: 0, background: color, transform: 'translateY(100%)' }} />
  ),

  // Still on the old page. Cover it.
  leave: ({ overlay, options, done }) => {
    const tween = gsap.fromTo(
      overlay.firstElementChild,
      { y: 0, yPercent: 100 },
      { yPercent: 0, duration: 0.6 / options.speed, ease: 'power3.inOut', onComplete: done },
    )
    return () => tween.kill()
  },

  // The next page is underneath. Uncover it.
  enter: ({ overlay, options, done }) => {
    const tween = gsap.to(overlay.firstElementChild, {
      yPercent: -100, duration: 0.6 / options.speed, ease: 'power3.inOut', onComplete: done,
    })
    return () => tween.kill()
  },
})`}
      />
      <p>Use it like any other:</p>
      <CodeBlock label="app/layout.tsx" code={`<WipeTransition color="#5b2a86" speed={1.2}>{children}</WipeTransition>`} />
      <H>What you are given</H>
      <List>
        <li>
          <C>overlay</C> is the element your markup is in. It covers the screen and lets clicks through.
        </li>
        <li>
          <C>options</C> is whatever was passed as props, with your defaults filled in.
        </li>
        <li>
          <C>done</C> tells the router you are finished. The page doesn&rsquo;t change until you call it in <C>leave</C>.
        </li>
      </List>
      <p>
        Return a function that stops the animation. It runs when someone clicks another link before you are finished. Two more settings are
        there if you need them: <C>setup</C> runs once when the page loads, for measuring, and <C>timeout</C> is how many milliseconds a
        phase may take before the page changes without it. That is 4000 unless you change it.
      </p>
      <p>Which links play, reduced motion and the time limit are taken care of.</p>
      <H>Without GSAP</H>
      <p>
        Anything that can call <C>done</C> will work, including CSS and the Web Animations API. <C>transition-core.tsx</C> comes with every
        overlay transition, and <A href={`${REPO}/blob/main/registry/transitions/crayon.tsx`}>Crayon</A> is the shortest one to read next.
      </p>
      <p>
        For a native one, which has both pages to work with and no overlay, start from{' '}
        <A href={`${REPO}/blob/main/registry/transitions/riser.tsx`}>Riser</A>. The pages you are reading now turn with one.
      </p>
    </Text>
  )
}

function Links() {
  return (
    <Text>
      <p>A normal click, or Enter on a focused link, plays the transition if the link goes to another page of your site. These don&rsquo;t:</p>
      <List>
        <li>Clicks with Ctrl, Cmd, Shift or Alt held, and middle clicks.</li>
        <li>
          Links with <C>target=&quot;_blank&quot;</C> or <C>download</C>, and links to other sites.
        </li>
        <li>
          Links to the page you are on, including <C>#section</C> and <C>?tab=2</C>.
        </li>
        <li>The browser&rsquo;s back and forward buttons. The page changes straight away.</li>
      </List>
      <p>The next page opens at the top, or at the section if the address ends in one.</p>
      <H>Leave a link out</H>
      <CodeBlock label="any link" code={`<Link href="/login" data-transition-ignore>\n  Log in\n</Link>`} />
      <p>
        Do this as well if the link relies on <C>replace</C> or <C>scroll={'{false}'}</C>, or if its <C>onClick</C> sometimes calls{' '}
        <C>preventDefault</C>. Curtain picks the click up before <C>next/link</C> does, so those have no effect on a link it plays.
      </p>
      <H>Change page from code</H>
      <p>
        Next&rsquo;s own <C>router.push()</C> changes the page with no animation. With an overlay transition, use this router and it plays:
      </p>
      <CodeBlock
        label="any client component"
        code={`import { useTransitionRouter } from 'next-transition-router'

const router = useTransitionRouter()
router.push('/work')`}
      />
      <p>
        Native transitions play on links only. Keep <C>useRouter</C> from <C>next/navigation</C> with those, because{' '}
        <C>useTransitionRouter</C> does nothing unless an overlay transition is wrapped around your layout.
      </p>
    </Text>
  )
}

function Loading() {
  return (
    <Text>
      <p>
        Next usually loads a page as soon as a link to it is on screen, so most of the time there is nothing to wait for. When there is, the two kinds wait differently.
      </p>
      <p>
        An <B>overlay</B> transition stays closed until the next page is ready. A <B>native</B> one holds the old page still for up to three
        and a half seconds, then plays with whatever is there.
      </p>
      <H>Give slow pages something to show</H>
      <p>
        Add a <C>loading.tsx</C> to slow routes. Next can show that immediately, so the transition has something to open on and the real
        content fills in after it.
      </p>
      <CodeBlock label="app/work/loading.tsx" code={`export default function Loading() {\n  return <h1>Work</h1>\n}`} />
      <H>What it costs</H>
      <p>
        Native transitions add nothing to the wait: the next page starts loading on the click. Overlay transitions cover the old page first,
        and the time that takes is added to every page change.
      </p>
      <Row>
        {overlay
          .toSorted((a, b) => a.beats.swapAt - b.beats.swapAt)
          .map((t) => (
            <div key={t.slug} className="flex items-baseline justify-between gap-4 py-3.5 text-[16px]">
              <A href={`/transitions/${t.slug}`}>{t.name}</A>
              <span className="tabular-nums">{(t.beats.swapAt / 1000).toFixed(2).replace(/0$/, '')} seconds before the page changes</span>
            </div>
          ))}
      </Row>
      <p>
        That is at the default speed. <C>speed={'{2}'}</C> halves it. The size of each one is under <A href="/docs/pick">Pick one</A>.
      </p>
    </Text>
  )
}

function Accessibility() {
  return (
    <Text>
      <H>Reduced motion</H>
      <p>
        If someone has asked their system for less motion, nothing plays and the page changes at once. You don&rsquo;t have to turn this on.
      </p>
      <H>Screen readers and keyboards</H>
      <p>
        The layer that covers the page is hidden from screen readers, has nothing in it to focus, and lets clicks through. Next still
        announces the title of the new page, so give every page one.
      </p>
      <CodeBlock label="app/work/page.tsx" code={`export const metadata = { title: 'Work' }`} />
      <H>If an animation breaks</H>
      <p>It can&rsquo;t trap anyone. If an overlay animation hasn&rsquo;t finished after a few seconds, the page changes without it.</p>
      <H id="browsers">Browsers</H>
      <Row>
        {[
          ['Native', 'Chrome and Edge 111, Safari 18, Firefox 144, and newer. In an older browser the page changes with no animation.'],
          ['Overlay', 'These don’t depend on the browser’s View Transitions, so they play in older ones too.'],
          ['Light and Tear', 'These use WebGL. Where it is missing the page changes without them.'],
        ].map(([name, text]) => (
          <div key={name} className="gap-6 py-4 text-[16px] sm:grid sm:grid-cols-[9rem_1fr]">
            <h3 className="text-foreground">{name}</h3>
            <p>{text}</p>
          </div>
        ))}
      </Row>
      <p>
        Last checked on 29 December 2026: all {shipped.length} in a new Next.js 16.5 app, in Chrome 149, Firefox 160 and WebKit 27, the engine
        Safari uses.
      </p>
    </Text>
  )
}

function Troubleshooting() {
  return (
    <Text>
      <H>Nothing plays</H>
      <p>
        Check your system settings first. Reduced motion is easy to turn on and forget: it is under Accessibility on a Mac, and called
        Animation effects on Windows. Then check that the link is one of <A href="/docs/links">the kind that plays</A>, and that the
        transition is around <C>children</C> in the root layout.
      </p>
      <H>It plays, but looks unstyled or wrong</H>
      <p>
        Your <C>transitions.css</C> is probably older than the transition you just added. Add it again and say yes when shadcn asks to
        overwrite that file. Any <A href="/docs/colours">colours</A> you kept in <C>globals.css</C> stay.
      </p>
      <H>My header sits on top of the animation</H>
      <p>
        The covering layer has a <C>z-index</C> of 100. Lower your header&rsquo;s, or raise <C>.transition-overlay</C> in{' '}
        <C>transitions.css</C>.
      </p>
      <H>Clicking around feels slow</H>
      <p>
        You are waiting for the page to be covered. Raise <C>speed</C>, or change to a <A href="/docs/pick">native transition</A>.
      </p>
      <H>My button changes the page without it</H>
      <p>
        <C>router.push()</C> doesn&rsquo;t play. There is <A href="/docs/links">another router</A> for overlay transitions. With a native one,
        make the button a <C>Link</C>.
      </p>
      <H>Does it work with the Pages Router?</H>
      <p>No. Curtain uses the App Router&rsquo;s navigation.</p>
      <H>Something else</H>
      <p>
        <A href={`${REPO}/issues`}>Open an issue</A> with the transition, your browser and your Next.js version.
      </p>
    </Text>
  )
}

export const bodies: Record<string, () => ReactNode> = {
  '': Introduction,
  install: Install,
  use: Use,
  pick: Pick,
  options: Options,
  colours: Colours,
  write: Write,
  links: Links,
  loading: Loading,
  accessibility: Accessibility,
  troubleshooting: Troubleshooting,
}
