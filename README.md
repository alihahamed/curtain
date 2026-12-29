# curtain

Characterful page transitions for the Next.js App Router, installed with the shadcn CLI.

Not fades and slides. Strokes that draw themselves across the screen, swap the route
behind their own ink, and retract away.

## Install

```bash
npx shadcn@latest add https://curtain.hiali.dev/r/crayon.json
```

Then one line in your layout:

```tsx
// app/layout.tsx
import { CrayonTransition } from '@/components/crayon'

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <CrayonTransition>{children}</CrayonTransition>
      </body>
    </html>
  )
}
```

That's the whole integration. Your existing `<Link>`s are intercepted automatically —
nothing else to change.

Recolour with `--crayon-1`, `--crayon-2`, `--crayon-3` in `components/transitions.css`.

## Writing a transition

Every transition is the same two things: markup that covers the screen, and two phases
that move it. `transition-core` handles the rest.

```tsx
export const MyTransition = createTransition({
  overlay: <svg>…</svg>,

  // Runs once after mount — measure things, set the starting state.
  setup: (overlay) => { … },

  // Plays before the route changes.
  leave: ({ overlay, done }) => {
    const tl = gsap.timeline({ onComplete: done })
    …
    return () => tl.kill()
  },

  // Plays after the route changes.
  enter: ({ overlay, done }) => { … },
})
```

The core is **engine-agnostic**. It hands you the overlay element and waits for `done()`.
Crayon uses GSAP; another transition could use Motion. One engine per transition, never
both in the same one.

Every transition gets these for free:

- **Link interception** via `next-transition-router`
- **Timeout failsafe** — if a phase never calls `done()`, the navigation continues anyway,
  so a broken animation can never trap someone behind an opaque overlay
- **`prefers-reduced-motion`** — skips the animation and navigates instantly

## Registry

| item | dependencies |
| --- | --- |
| `bands` | none |
| `cutout` | none |
| `burst` | `gsap`, `next-transition-router` |
| `tear` | `gsap`, `next-transition-router`, `three` |
| `spaces` | none |
| `dither` | `gsap`, `next-transition-router` |
| `concertina` | `gsap`, `next-transition-router` |
| `riser` | none |
| `crayon` | `gsap`, `next-transition-router` |
| `folder` | none |
| `light` | `gsap`, `next-transition-router` |
| `steps` | none |
| `swing` | none |
| `corner` | none |
| `block` | none |
| `bang` | `gsap`, `next-transition-router` |

## Known limits

- **Browser back/forward is not animated.** The page changes straight away.
- **Overlay transitions cost real time.** The route does not start loading until the leave
  phase finishes — crayon is ~1.75s. Right for a portfolio, wrong for an app.
- **`router.push()` skips the animation.** With an overlay transition, `useTransitionRouter`
  plays it. Native ones play on links only.
- **Native transitions need** Chrome or Edge 111, Safari 18 or Firefox 144. Older browsers
  change the page with no animation.

The rest is in [the docs](https://curtain.hiali.dev/docs).

## Development

```bash
npm run dev                  # demo site, doubles as the registry host
npm run check                # types, lint and tests. Run it before a commit
npx shadcn@latest build      # regenerate public/r/*.json from registry.json
```

`registry/transitions/` is the source and `components/` is a copy the site plays, so an
edit to one goes to both. `transitions.css` is inside every item, so after changing it, build
them all. The tests fail if either is forgotten.
