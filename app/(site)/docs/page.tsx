import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { CodeBlock } from '@/components/site/code-block'
import { DocsIndex, type DocsGroup } from '@/components/site/docs-index'
import { InstallCommand } from '@/components/site/install-command'
import { thumbs } from '@/lib/thumbs'
import { SITE, transitions } from '@/lib/transitions'
import { weights } from '@/lib/weights'

export const metadata: Metadata = {
  title: 'Docs',
  description:
    'Install a page transition in a Next.js app, change how it looks, and know what it does to your links, slow pages, screen readers and bundle size.',
}

const REPO = 'https://github.com/alihahamed/curtain'

const groups: DocsGroup[] = [
  { title: 'Start', links: [['introduction', 'Introduction'], ['install', 'Install'], ['use', 'Use it']] },
  { title: 'Make it yours', links: [['pick', 'Pick one'], ['colours', 'Colours'], ['write', 'Write your own']] },
  { title: 'How it behaves', links: [['links', 'Links'], ['code', 'From code'], ['slow', 'Slow pages'], ['accessibility', 'Accessibility'], ['browsers', 'Browsers']] },
  { title: 'Help', links: [['trouble', 'Troubleshooting'], ['license', 'License']] },
]

function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-36 border-b border-border py-14 last:border-0 [h1+&]:pt-0 lg:scroll-mt-28">
      <h2 className="font-heading text-[30px] leading-none font-semibold tracking-[-0.02em] text-foreground">{title}</h2>
      <div className="mt-6 space-y-5 text-[16px] leading-[1.65] text-foreground/70">{children}</div>
    </section>
  )
}

const H3 = ({ children }: { children: ReactNode }) => (
  <h3 className="pt-4 font-heading text-[19px] leading-snug font-semibold tracking-[-0.01em] text-foreground text-balance">{children}</h3>
)
const C = ({ children }: { children: ReactNode }) => (
  <code className="rounded-[6px] bg-foreground/[0.08] px-1.5 py-0.5 text-[0.92em] text-foreground [overflow-wrap:anywhere]">{children}</code>
)
const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <Link href={href} className="text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground">
    {children}
  </Link>
)
const List = ({ children }: { children: ReactNode }) => <ul className="list-disc space-y-2 pl-5 marker:text-foreground/35">{children}</ul>

/** Every shipped transition, in the gallery's order. */
const shipped = Object.keys(thumbs).map((slug) => transitions.find((t) => t.slug === slug)!)
const isNative = (t: (typeof shipped)[number]) => t.dependencies.length === 0

function Compare() {
  return (
    <div className="overflow-hidden rounded-[14px] border border-border">
      <table className="w-full text-left text-[15px] leading-snug">
        <thead className="border-b border-border text-[14px] text-foreground/50">
          <tr>
            <th className="py-3 pr-3 pl-4 font-medium">Name</th>
            <th className="hidden px-3 py-3 font-medium sm:table-cell">What you see</th>
            <th className="px-3 py-3 font-medium">Kind</th>
            <th className="py-3 pr-4 pl-3 text-right font-medium">Adds</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {shipped.map((t) => (
            <tr key={t.slug}>
              <td className="py-3 pr-3 pl-4 align-top">
                <A href={`/transitions/${t.slug}`}>{t.name}</A>
              </td>
              <td className="hidden px-3 py-3 align-top text-pretty sm:table-cell">{t.tagline}</td>
              <td className="px-3 py-3 align-top">{isNative(t) ? 'Native' : 'Overlay'}</td>
              <td className="py-3 pr-4 pl-3 text-right align-top whitespace-nowrap tabular-nums">{weights[t.slug]} KB</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/** One page. The library is small enough to read in one go, and find-in-page works on all of it. */
export default function Docs() {
  return (
    <main className="mx-auto grid w-full max-w-[66rem] grid-cols-[minmax(0,1fr)] px-6 pb-24 lg:grid-cols-[11rem_minmax(0,44rem)] lg:gap-x-20 lg:pt-36">
      <DocsIndex groups={groups} />

      <div className="min-w-0 pt-12 lg:pt-0">
        <h1 className="mb-10 font-heading text-[clamp(2.5rem,1.6rem+3.6vw,4.5rem)] leading-[1.02] tracking-[-0.02em] text-balance">Put one in your app</h1>

        <Section id="introduction" title="Introduction">
          <p>
            Curtain is a set of {shipped.length} page transitions for the Next.js App Router. Each one is a component you add with the
            shadcn CLI and wrap around your layout. After that, clicking a link folds the page up, tears it in half or files it away
            before the next one arrives.
          </p>
          <p>The code is copied into your project, so you can open it and change it. There is no Curtain package to keep up to date.</p>
          <H3>Why I made it</H3>
          <p>
            I&rsquo;m Ali. I like the small stuff in interfaces, like a button that gives a little when you press it, or a menu that
            unrolls when you open it. Page changes are where most sites stop trying. The old page vanishes, the new one pops in, and for
            that moment the site stops feeling like one piece.
          </p>
          <p>
            I wanted those moments to look designed, and I didn&rsquo;t want another set of fades. So I built the transitions I wanted for
            my own projects, and kept going until there were enough to share.
          </p>
        </Section>

        <Section id="install" title="Install">
          <p>
            You need a Next.js app that uses the App Router and has shadcn set up. If there is no <C>components.json</C> in your project
            yet, run this first:
          </p>
          <CodeBlock label="terminal" code="npx shadcn@latest init" />
          <p>Then add a transition. This one is Steps.</p>
          <InstallCommand slug="steps" />
          <p>You get three files in your components folder:</p>
          <List>
            <li>
              <C>steps.tsx</C> is the transition.
            </li>
            <li>
              <C>view-transition-core.tsx</C> catches the clicks and runs it. The transitions that use GSAP come with{' '}
              <C>transition-core.tsx</C>.
            </li>
            <li>
              <C>transitions.css</C> has the styles for every transition, so it is the same file whichever one you add.
            </li>
          </List>
          <H3>Shorter names</H3>
          <p>
            Add Curtain to <C>components.json</C> and you can leave the address out from then on.
          </p>
          <CodeBlock
            label="components.json"
            code={`{
  "registries": {
    "@curtain": "${SITE}/r/{name}.json"
  }
}`}
          />
          <CodeBlock label="terminal" code={`npx shadcn@latest add @curtain/folder\nnpx shadcn@latest search @curtain`} />
          <H3>Without the CLI</H3>
          <p>
            Copy the three files from{' '}
            <A href={`${REPO}/tree/main/registry/transitions`}>the registry folder on GitHub</A> into <C>components</C>. For an overlay
            transition, also install what it runs on. Tear needs <C>three</C> as well.
          </p>
          <CodeBlock label="terminal" code="npm install gsap next-transition-router" />
        </Section>

        <Section id="use" title="Use it">
          <p>Wrap the children of your root layout. The layout can stay a server component.</p>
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
            Clicking a <C>Link</C> or a plain <C>a</C> tag to another page of your site now plays the transition. You don&rsquo;t change
            the links.
          </p>
          <p>Options are props. This makes six wide stairs that rise from the bottom, at one and a half times the speed:</p>
          <CodeBlock label="app/layout.tsx" code={`<StepsTransition steps={6} from="bottom" speed={1.5}>\n  {children}\n</StepsTransition>`} />
          <p>
            Every transition has <C>speed</C>. The rest are different for each one, so they are on{' '}
            <A href="/transitions">its own page</A>, where you can turn them, watch the result and copy the code with your settings in it.
          </p>
          <p>Add as many as you like to the project, but wrap the layout in one at a time.</p>
        </Section>

        <Section id="pick" title="Pick one">
          <p>There are two kinds, and the kind decides how it feels to click around your site.</p>
          <p>
            <span className="text-foreground">Native</span> transitions use the View Transitions API that is built into the browser. The
            next page starts loading on the click, both pages are on screen together, and they need no packages.
          </p>
          <p>
            <span className="text-foreground">Overlay</span> transitions cover the page with something, change it underneath, then uncover
            it. They are drawn with GSAP and can do more. The next page is only asked for once the old one is covered, which takes between
            half a second and 1.6 seconds.
          </p>
          <p>
            For a portfolio or a launch page, pick whichever you like. In an app people click through all day, use a native one and keep it
            short.
          </p>
          <Compare />
          <p>
            Sizes are the JavaScript each one adds, gzipped. The stylesheet is another 3.5 KB. GSAP is 27 KB of every overlay transition, so
            on a site that already uses it they cost 5 to 9 KB, and Tear 140.
          </p>
        </Section>

        <Section id="colours" title="Colours">
          <p>
            Most transitions with a colour have a <C>palette</C> prop with a few sets to choose from. In Tear it is called <C>paper</C>.
          </p>
          <CodeBlock label="app/layout.tsx" code={`<FolderTransition palette="blueprint">{children}</FolderTransition>`} />
          <p>
            For your own colours, set it to <C>custom</C> and give the variables a value in your global stylesheet. Their names are on each
            transition&rsquo;s page. Crayon has no palettes, so there you only need the variables.
          </p>
          <CodeBlock label="app/globals.css" code={`html:root {\n  --folder-desk: #20304a;\n  --folder-next: #ffd9a0;\n}`} />
          <p>
            Write <C>html:root</C> and not just <C>:root</C>, so yours win whichever stylesheet loads first. You can edit{' '}
            <C>transitions.css</C> too, but adding another transition may offer to replace that file, and your changes would go with it.
          </p>
        </Section>

        <Section id="write" title="Write your own">
          <p>
            <C>createTransition</C> gives you an element that covers the screen and calls you twice: once to cover the page, once to
            uncover the next one. Call <C>done</C> when each part ends. This is a complete one, a block of colour that wipes upwards:
          </p>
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
          <p>
            Return a function that stops the animation. It runs when someone clicks another link before you are finished. Links, reduced
            motion and the time limit are taken care of.
          </p>
          <p>
            It doesn&rsquo;t have to be GSAP. Anything that can call <C>done</C> will work. <C>transition-core.tsx</C> comes with every
            overlay transition, and <A href={`${REPO}/blob/main/registry/transitions/crayon.tsx`}>Crayon</A> is the shortest one to read
            next. For a native one, start from <A href={`${REPO}/blob/main/registry/transitions/riser.tsx`}>Riser</A>.
          </p>
        </Section>

        <Section id="links" title="Links">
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
          <p>To leave a link out yourself, mark it:</p>
          <CodeBlock label="any link" code={`<Link href="/login" data-transition-ignore>\n  Log in\n</Link>`} />
          <p>
            Mark it as well if the link relies on <C>replace</C> or <C>scroll={'{false}'}</C>, or if its <C>onClick</C> sometimes calls{' '}
            <C>preventDefault</C>. Curtain picks the click up before <C>next/link</C> does, so those have no effect on a link it plays.
          </p>
          <p>The next page opens at the top, or at the section if the address ends in one.</p>
        </Section>

        <Section id="code" title="From code">
          <p>
            Next&rsquo;s own <C>router.push()</C> changes the page with no animation. With an overlay transition, use this router and it
            plays:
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
        </Section>

        <Section id="slow" title="Slow pages">
          <p>
            If the next page isn&rsquo;t ready, an overlay transition stays closed until it is. A native one holds the old page still for up
            to three and a half seconds, then plays with whatever is there.
          </p>
          <p>
            Give slow routes a <C>loading.tsx</C>. Next can show that immediately, so the transition has something to open on and the real
            content fills in after it.
          </p>
        </Section>

        <Section id="accessibility" title="Accessibility">
          <p>
            If someone has asked their system for less motion, nothing plays and the page changes at once. You don&rsquo;t have to turn this
            on.
          </p>
          <p>
            The layer that covers the page is hidden from screen readers, has nothing in it to focus, and lets clicks through. Next still
            announces the title of the new page, so give every page one.
          </p>
          <p>
            An overlay animation that breaks can&rsquo;t trap anyone. If it hasn&rsquo;t finished after a few seconds, the page changes
            without it.
          </p>
        </Section>

        <Section id="browsers" title="Browsers">
          <p>
            Native transitions play in Chrome and Edge 111, Safari 18 and Firefox 144, and anything newer. In an older browser the page
            changes with no animation.
          </p>
          <p>
            Overlay transitions don&rsquo;t depend on that, so they play in older browsers too. Light and Tear use WebGL, and where it is
            missing the page changes without them.
          </p>
          <p>
            Last checked on 29 December 2026: all {shipped.length} in a new Next.js 16.5 app, in Chrome 149, Firefox 160 and WebKit 27, the
            engine Safari uses.
          </p>
        </Section>

        <Section id="trouble" title="Troubleshooting">
          <H3>Nothing plays</H3>
          <p>
            Check your system settings first. Reduced motion is easy to turn on and forget: it is under Accessibility on a Mac, and called
            Animation effects on Windows. Then check that the link is one of <A href="#links">the kind that plays</A>, and that the
            transition is around <C>children</C> in the root layout.
          </p>
          <H3>It plays, but looks unstyled or wrong</H3>
          <p>
            Your <C>transitions.css</C> is probably older than the transition you just added. Add it again and say yes when shadcn asks to
            overwrite that file. Any <A href="#colours">colours</A> you kept in <C>globals.css</C> stay.
          </p>
          <H3>My header sits on top of the animation</H3>
          <p>
            The covering layer has a <C>z-index</C> of 100. Lower your header&rsquo;s, or raise <C>.transition-overlay</C> in{' '}
            <C>transitions.css</C>.
          </p>
          <H3>Clicking around feels slow</H3>
          <p>
            You are waiting for the page to be covered. Raise <C>speed</C>, or change to a native transition from{' '}
            <A href="#pick">the table</A>.
          </p>
          <H3>Does it work with the Pages Router?</H3>
          <p>No. Curtain uses the App Router&rsquo;s navigation.</p>
          <H3>Something else</H3>
          <p>
            <A href={`${REPO}/issues`}>Open an issue</A> with the transition, your browser and your Next.js version.
          </p>
        </Section>

        <Section id="license" title="License">
          <p>
            Curtain is <A href={`${REPO}/blob/main/LICENSE`}>MIT licensed</A>. Use it in personal and paid work, and change what you want.
            Keep the copyright notice with the code if you pass it on.
          </p>
          <p>
            Some transitions were inspired by other people&rsquo;s sites and rebuilt from scratch. Those are credited, with a link, on their
            own pages and at the top of their files.
          </p>
        </Section>
      </div>
    </main>
  )
}
